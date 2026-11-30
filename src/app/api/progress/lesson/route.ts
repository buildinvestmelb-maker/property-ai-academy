import crypto from "crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import { getLessonBySlug } from "@/data/curriculum";
import { handleApiError, jsonError, parseJsonBody } from "@/lib/api-response";
import { lessonCompleteSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError("Please sign in to save your lesson progress.", 401);
    }

    const body = await parseJsonBody(request);
    const parsed = lessonCompleteSchema.parse(body);

    const lesson = getLessonBySlug(parsed.lessonSlug);
    if (!lesson) {
      return jsonError("We could not find that lesson in the curriculum.", 404);
    }

    const rowId = crypto.randomUUID();
    const discipline = lesson.disciplineSlug ?? parsed.disciplineSlug ?? user.primaryDiscipline;

    const insertRes = await dbQuery<{ id: string; completed_at: string }>(
      `INSERT INTO lesson_progress (id, user_id, lesson_slug, discipline_slug, client_request_id)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (user_id, lesson_slug) DO NOTHING
       RETURNING id, completed_at`,
      [rowId, user.id, lesson.slug, discipline, parsed.clientRequestId]
    );

    const alreadyCompleted = insertRes.rows.length === 0;

    return NextResponse.json({
      lessonSlug: lesson.slug,
      completed: true,
      deduplicated: alreadyCompleted,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
