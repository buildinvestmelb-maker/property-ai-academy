import crypto from "crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import { DIAGNOSTIC_QUESTIONS } from "@/data/diagnostic";
import { handleApiError, jsonError, parseJsonBody } from "@/lib/api-response";
import { diagnosticSubmitSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError("Please sign in to save your placement diagnostic.", 401);
    }

    const body = await parseJsonBody(request);
    const parsed = diagnosticSubmitSchema.parse(body);

    // Ensure all 5 questions were answered
    const missingIds = DIAGNOSTIC_QUESTIONS.filter(
      (q) => !parsed.answers[q.id]
    ).map((q) => q.id);

    if (missingIds.length > 0) {
      return jsonError(
        `Please answer all 5 placement questions before submitting (${missingIds.length} remaining).`,
        400,
        {
          fieldErrors: {
            answers: `Please complete all 5 questions (${missingIds.length} unanswered).`,
          },
        }
      );
    }

    // Check idempotency if the exact same request was already processed
    const existingByReq = await dbQuery<{
      score: number;
      recommended_pathway: "level_1" | "level_2";
      answers_json: Record<string, string>;
      completed_at: string;
    }>(
      `SELECT score, recommended_pathway, answers_json, completed_at
       FROM diagnostic_attempts
       WHERE user_id = $1 AND client_request_id = $2
       LIMIT 1`,
      [user.id, parsed.clientRequestId]
    );

    let score = 0;
    const questionFeedback = DIAGNOSTIC_QUESTIONS.map((q) => {
      const selected = parsed.answers[q.id];
      const correct = selected === q.correctOptionId;
      if (correct) score += 1;
      return {
        id: q.id,
        selectedOptionId: selected,
        correctOptionId: q.correctOptionId,
        isCorrect: correct,
        explanation: q.explanation,
      };
    });

    const recommendedPathway: "level_1" | "level_2" =
      score === DIAGNOSTIC_QUESTIONS.length ? "level_2" : "level_1";

    if (existingByReq.rows.length > 0) {
      const prev = existingByReq.rows[0];
      return NextResponse.json({
        score: prev.score,
        totalQuestions: DIAGNOSTIC_QUESTIONS.length,
        recommendedPathway: prev.recommended_pathway,
        deduplicated: true,
        feedback: questionFeedback,
        nextUrl:
          prev.recommended_pathway === "level_2"
            ? "/learn/p1-l1-property-failure-modes"
            : "/learn/m0-l1-mechanics-context-windows",
      });
    }

    const attemptId = crypto.randomUUID();
    await dbQuery(
      `INSERT INTO diagnostic_attempts (id, user_id, answers_json, score, recommended_pathway, client_request_id)
       VALUES ($1, $2, $3::jsonb, $4, $5, $6)
       ON CONFLICT (user_id) DO UPDATE
       SET answers_json = EXCLUDED.answers_json,
           score = EXCLUDED.score,
           recommended_pathway = EXCLUDED.recommended_pathway,
           client_request_id = EXCLUDED.client_request_id,
           updated_at = NOW()`,
      [
        attemptId,
        user.id,
        JSON.stringify(parsed.answers),
        score,
        recommendedPathway,
        parsed.clientRequestId,
      ]
    );

    await dbQuery(
      `UPDATE users
       SET pathway_level = $1, updated_at = NOW()
       WHERE id = $2`,
      [recommendedPathway, user.id]
    );

    return NextResponse.json({
      score,
      totalQuestions: DIAGNOSTIC_QUESTIONS.length,
      recommendedPathway,
      deduplicated: false,
      feedback: questionFeedback,
      nextUrl:
        recommendedPathway === "level_2"
          ? "/learn/p1-l1-property-failure-modes"
          : "/learn/m0-l1-mechanics-context-windows",
    });
  } catch (error) {
    return handleApiError(error);
  }
}
