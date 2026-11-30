import crypto from "crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import { getLessonBySlug } from "@/data/curriculum";
import { handleApiError, jsonError, parseJsonBody } from "@/lib/api-response";
import { quizSubmitSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError("Please sign in to submit scenario checks.", 401);
    }

    const body = await parseJsonBody(request);
    const parsed = quizSubmitSchema.parse(body);

    const lesson = getLessonBySlug(parsed.assessmentSlug);
    if (!lesson || lesson.scenarioQuestions.length === 0) {
      return jsonError("We could not find a scenario check for this lesson.", 404);
    }

    const missingCount = lesson.scenarioQuestions.filter(
      (q) => !parsed.answers[q.id]
    ).length;

    if (missingCount > 0) {
      return jsonError(
        `Please select an answer for every question before submitting (${missingCount} remaining).`,
        400,
        {
          fieldErrors: {
            answers: `Please answer all ${lesson.scenarioQuestions.length} questions.`,
          },
        }
      );
    }

    let score = 0;
    const feedback = lesson.scenarioQuestions.map((q) => {
      const selected = parsed.answers[q.id];
      const isCorrect = selected === q.correctOptionId;
      if (isCorrect) score += 1;
      return {
        id: q.id,
        selectedOptionId: selected,
        correctOptionId: q.correctOptionId,
        isCorrect,
        explanation: q.explanation,
      };
    });

    const totalQuestions = lesson.scenarioQuestions.length;
    const passThreshold = totalQuestions >= 3 ? 2 : totalQuestions;
    const passed = score >= passThreshold;

    // Deduplicate rapid double-clicks with same client_request_id
    const existingByReq = await dbQuery<{ id: string; score: number; passed: boolean }>(
      `SELECT id, score, passed
       FROM quiz_submissions
       WHERE user_id = $1 AND assessment_slug = $2 AND client_request_id = $3
       LIMIT 1`,
      [user.id, lesson.slug, parsed.clientRequestId]
    );

    if (existingByReq.rows.length > 0) {
      return NextResponse.json({
        assessmentSlug: lesson.slug,
        score: existingByReq.rows[0].score,
        totalQuestions,
        passed: existingByReq.rows[0].passed,
        deduplicated: true,
        feedback,
      });
    }

    const subId = crypto.randomUUID();
    await dbQuery(
      `INSERT INTO quiz_submissions (id, user_id, assessment_slug, answers_json, score, total_questions, passed, client_request_id)
       VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7, $8)
       ON CONFLICT (user_id, assessment_slug) DO UPDATE
       SET answers_json = EXCLUDED.answers_json,
           score = EXCLUDED.score,
           total_questions = EXCLUDED.total_questions,
           passed = EXCLUDED.passed,
           client_request_id = EXCLUDED.client_request_id,
           updated_at = NOW()`,
      [
        subId,
        user.id,
        lesson.slug,
        JSON.stringify(parsed.answers),
        score,
        totalQuestions,
        passed,
        parsed.clientRequestId,
      ]
    );

    return NextResponse.json({
      assessmentSlug: lesson.slug,
      score,
      totalQuestions,
      passed,
      deduplicated: false,
      feedback,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
