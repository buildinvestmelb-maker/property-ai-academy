import crypto from "crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import { handleApiError, jsonError, parseJsonBody } from "@/lib/api-response";
import { gradeCapstone } from "@/lib/progress-core";
import { capstoneSubmitSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError("Please sign in to submit your Capstone Exam to cloud sync.", 401);
    }

    const body = await parseJsonBody(request);
    const parsed = capstoneSubmitSchema.parse(body);

    const graded = gradeCapstone(parsed.disciplineSlug, parsed.selectedTrapIds);

    if (graded.uniqueSelected.length !== 3) {
      return jsonError(
        "Please select exactly 3 distinct statements that contain planted traps.",
        400,
        {
          fieldErrors: {
            selectedTrapIds: "Please select exactly 3 distinct statements.",
          },
        }
      );
    }

    const existingByReq = await dbQuery<{ correct_count: number; passed: boolean }>(
      `SELECT correct_count, passed
       FROM capstone_submissions
       WHERE user_id = $1 AND discipline_slug = $2 AND client_request_id = $3
       LIMIT 1`,
      [user.id, parsed.disciplineSlug, parsed.clientRequestId]
    );

    if (existingByReq.rows.length > 0) {
      return NextResponse.json({
        disciplineSlug: parsed.disciplineSlug,
        correctCount: existingByReq.rows[0].correct_count,
        passed: existingByReq.rows[0].passed,
        deduplicated: true,
        feedback: graded.feedback,
      });
    }

    const rowId = crypto.randomUUID();
    await dbQuery(
      `INSERT INTO capstone_submissions (id, user_id, discipline_slug, selected_trap_ids, correct_count, passed, reflection_summary, client_request_id)
       VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7, $8)
       ON CONFLICT (user_id, discipline_slug) DO UPDATE
       SET selected_trap_ids = EXCLUDED.selected_trap_ids,
           correct_count = EXCLUDED.correct_count,
           passed = EXCLUDED.passed,
           reflection_summary = EXCLUDED.reflection_summary,
           client_request_id = EXCLUDED.client_request_id,
           updated_at = NOW()`,
      [
        rowId,
        user.id,
        parsed.disciplineSlug,
        JSON.stringify(graded.uniqueSelected),
        graded.correctCount,
        graded.passed,
        parsed.reflectionSummary,
        parsed.clientRequestId,
      ]
    );

    return NextResponse.json({
      disciplineSlug: parsed.disciplineSlug,
      correctCount: graded.correctCount,
      passed: graded.passed,
      deduplicated: false,
      feedback: graded.feedback,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
