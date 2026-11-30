import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import { handleApiError, jsonError, parseJsonBody } from "@/lib/api-response";
import { profileUpdateSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError("Please sign in before updating your discipline or profile.", 401);
    }

    const body = await parseJsonBody(request);
    const parsed = profileUpdateSchema.parse(body);

    const nextDiscipline = parsed.primaryDiscipline ?? user.primaryDiscipline;
    const nextName = parsed.fullName ?? user.fullName;

    await dbQuery(
      `UPDATE users
       SET primary_discipline = $1, full_name = $2, updated_at = NOW()
       WHERE id = $3`,
      [nextDiscipline, nextName, user.id]
    );

    return NextResponse.json({
      user: {
        ...user,
        primaryDiscipline: nextDiscipline,
        fullName: nextName,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
