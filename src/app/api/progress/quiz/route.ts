import crypto from "crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import { handleApiError, jsonError, parseJsonBody } from "@/lib/api-response";
import { gradeQuiz } from "@/lib/progress-core";
import { quizSubmitSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError("Please sign in to submit scenario checks to cloud sync.", 401);
    }

    const body = await parseJsonBody(request);
    const parsed = quizSubmitSchema.parse(body);

    const graded = gradeQuiz(parsed.assessmentSlug, parsed.answers);
    if (!graded.found) {
      return jsonError("We could not find a scenario check for this lesson.", 404);
    }

    if (graded.missingCount > 0) {
      return jsonError(
        `Please select an answer for every question before submitting (${graded.missingCount} remaining).`,
        400,
        {
          fieldErrors: {
            answers: `Please answer all ${graded.totalQuestions} questions.`,
          },
        }
      );
    }

    const existingByReq = await dbQuery<{ id: string; score: number; passed: boolean }>(
      `SELECT id, score, passed
       FROM quiz_submissions
       WHERE user_id = $1 AND assessment_slug = $2 AND client_request_id = $3
       LIMIT 1`,
      [user.id, parsed.assessmentSlug, parsed.clientRequestId]
    );

    if (existingByReq.rows.length > 0) {
      return NextResponse.json({
        assessmentSlug: parsed.assessmentSlug,
        score: existingByReq.rows[0].score,
        totalQuestions: graded.totalQuestions,
        passed: existingByReq.rows[0].passed,
        deduplicated: true,
        feedback: graded.feedback,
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
        parsed.assessmentSlug,
        JSON.stringify(parsed.answers),
        graded.score,
        graded.totalQuestions,
        graded.passed,
        parsed.clientRequestId,
      ]
    );

    return NextResponse.json({
      assessmentSlug: parsed.assessmentSlug,
      score: graded.score,
      totalQuestions: graded.totalQuestions,
      passed: graded.passed,
      deduplicated: false,
      feedback: graded.feedback,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
