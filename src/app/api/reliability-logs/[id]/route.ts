import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import { handleApiError, jsonError } from "@/lib/api-response";
import type { DisciplineSlug } from "@/data/types";

export const dynamic = "force-dynamic";

interface LogRow {
  id: string;
  project_reference: string;
  discipline_slug: DisciplineSlug;
  ai_tool_used: string;
  task_summary: string;
  dip_sample_checks: string;
  human_sign_off_notes: string;
  confidence_rating: "low" | "moderate" | "high";
  created_at: string;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError("Please sign in to access your reliability logs.", 401);
    }

    const { id } = await context.params;
    const result = await dbQuery<LogRow>(
      `SELECT id, project_reference, discipline_slug, ai_tool_used, task_summary, dip_sample_checks, human_sign_off_notes, confidence_rating, created_at
       FROM reliability_logs
       WHERE id = $1 AND user_id = $2
       LIMIT 1`,
      [id, user.id]
    );

    const row = result.rows[0];
    if (!row) {
      return jsonError("We could not find that reliability log in your account.", 404);
    }

    return NextResponse.json({
      log: {
        id: row.id,
        projectReference: row.project_reference,
        disciplineSlug: row.discipline_slug,
        aiToolUsed: row.ai_tool_used,
        taskSummary: row.task_summary,
        dipSampleChecks: row.dip_sample_checks,
        humanSignOffNotes: row.human_sign_off_notes,
        confidenceRating: row.confidence_rating,
        createdAt: new Date(row.created_at).toISOString(),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError("Please sign in to manage your reliability logs.", 401);
    }

    const { id } = await context.params;
    const deleted = await dbQuery<{ id: string }>(
      `DELETE FROM reliability_logs
       WHERE id = $1 AND user_id = $2
       RETURNING id`,
      [id, user.id]
    );

    if (deleted.rows.length === 0) {
      return jsonError("We could not find that reliability log in your account.", 404);
    }

    return NextResponse.json({ deletedId: id });
  } catch (error) {
    return handleApiError(error);
  }
}
