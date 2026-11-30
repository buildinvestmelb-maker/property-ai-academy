import crypto from "crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import { handleApiError, jsonError, parseJsonBody } from "@/lib/api-response";
import { reliabilityLogSchema } from "@/lib/validation";
import type { DisciplineSlug, ReliabilityLogRecord } from "@/data/types";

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

function mapLogRow(row: LogRow): ReliabilityLogRecord {
  return {
    id: row.id,
    projectReference: row.project_reference,
    disciplineSlug: row.discipline_slug,
    aiToolUsed: row.ai_tool_used,
    taskSummary: row.task_summary,
    dipSampleChecks: row.dip_sample_checks,
    humanSignOffNotes: row.human_sign_off_notes,
    confidenceRating: row.confidence_rating,
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError("Please sign in to view your personal Written Reliability Decision logs.", 401);
    }

    const result = await dbQuery<LogRow>(
      `SELECT id, project_reference, discipline_slug, ai_tool_used, task_summary, dip_sample_checks, human_sign_off_notes, confidence_rating, created_at
       FROM reliability_logs
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [user.id]
    );

    return NextResponse.json({
      logs: result.rows.map(mapLogRow),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError("Please sign in to save a Written Reliability Decision log.", 401);
    }

    const body = await parseJsonBody(request);
    const parsed = reliabilityLogSchema.parse(body);

    const logId = crypto.randomUUID();
    const insertRes = await dbQuery<LogRow>(
      `INSERT INTO reliability_logs (
         id, user_id, project_reference, discipline_slug, ai_tool_used,
         task_summary, dip_sample_checks, human_sign_off_notes,
         confidence_rating, client_request_id
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       ON CONFLICT (user_id, client_request_id) DO NOTHING
       RETURNING id, project_reference, discipline_slug, ai_tool_used, task_summary, dip_sample_checks, human_sign_off_notes, confidence_rating, created_at`,
      [
        logId,
        user.id,
        parsed.projectReference,
        parsed.disciplineSlug,
        parsed.aiToolUsed,
        parsed.taskSummary,
        parsed.dipSampleChecks,
        parsed.humanSignOffNotes,
        parsed.confidenceRating,
        parsed.clientRequestId,
      ]
    );

    if (insertRes.rows.length > 0) {
      return NextResponse.json(
        {
          log: mapLogRow(insertRes.rows[0]),
          deduplicated: false,
        },
        { status: 201 }
      );
    }

    // Request was already processed — return the existing record strictly owned by this user
    const existingRes = await dbQuery<LogRow>(
      `SELECT id, project_reference, discipline_slug, ai_tool_used, task_summary, dip_sample_checks, human_sign_off_notes, confidence_rating, created_at
       FROM reliability_logs
       WHERE user_id = $1 AND client_request_id = $2
       LIMIT 1`,
      [user.id, parsed.clientRequestId]
    );

    return NextResponse.json({
      log: existingRes.rows[0] ? mapLogRow(existingRes.rows[0]) : null,
      deduplicated: true,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
