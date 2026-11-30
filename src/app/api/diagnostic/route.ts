import crypto from "crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import { handleApiError, jsonError, parseJsonBody } from "@/lib/api-response";
import { gradeDiagnostic } from "@/lib/progress-core";
import { diagnosticSubmitSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError("Please sign in to save your placement diagnostic to cloud sync.", 401);
    }

    const body = await parseJsonBody(request);
    const parsed = diagnosticSubmitSchema.parse(body);

    const graded = gradeDiagnostic(parsed.answers);
    if (graded.missingIds.length > 0) {
      return jsonError(
        `Please answer all 5 placement questions before submitting (${graded.missingIds.length} remaining).`,
        400,
        {
          fieldErrors: {
            answers: `Please complete all 5 questions (${graded.missingIds.length} unanswered).`,
          },
        }
      );
    }

    const existingByReq = await dbQuery<{
      score: number;
      recommended_pathway: "level_1" | "level_2";
    }>(
      `SELECT score, recommended_pathway
       FROM diagnostic_attempts
       WHERE user_id = $1 AND client_request_id = $2
       LIMIT 1`,
      [user.id, parsed.clientRequestId]
    );

    if (existingByReq.rows.length > 0) {
      const prev = existingByReq.rows[0];
      return NextResponse.json({
        score: prev.score,
        totalQuestions: graded.totalQuestions,
        recommendedPathway: prev.recommended_pathway,
        deduplicated: true,
        feedback: graded.feedback,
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
        graded.score,
        graded.recommendedPathway,
        parsed.clientRequestId,
      ]
    );

    await dbQuery(
      `UPDATE users
       SET pathway_level = $1, updated_at = NOW()
       WHERE id = $2`,
      [graded.recommendedPathway, user.id]
    );

    return NextResponse.json({
      score: graded.score,
      totalQuestions: graded.totalQuestions,
      recommendedPathway: graded.recommendedPathway,
      deduplicated: false,
      feedback: graded.feedback,
      nextUrl: graded.nextUrl,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
