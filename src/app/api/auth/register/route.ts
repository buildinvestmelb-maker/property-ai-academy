import crypto from "crypto";
import { NextResponse } from "next/server";
import { createSessionForUser, hashPassword } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import { handleApiError, jsonError, parseJsonBody } from "@/lib/api-response";
import { registerSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await parseJsonBody(request);
    const parsed = registerSchema.parse(body);

    const existing = await dbQuery<{ id: string }>(
      `SELECT id FROM users WHERE email = $1 LIMIT 1`,
      [parsed.email]
    );
    if (existing.rows.length > 0) {
      return jsonError(
        "An account with this email address already exists. Please sign in instead.",
        409,
        {
          fieldErrors: {
            email: "An account with this email address already exists.",
          },
        }
      );
    }

    const userId = crypto.randomUUID();
    const passwordHash = hashPassword(parsed.password);

    await dbQuery(
      `INSERT INTO users (id, full_name, email, password_hash, primary_discipline, pathway_level)
       VALUES ($1, $2, $3, $4, $5, 'unplaced')`,
      [userId, parsed.fullName, parsed.email, passwordHash, parsed.primaryDiscipline]
    );

    await createSessionForUser(userId);

    return NextResponse.json(
      {
        user: {
          id: userId,
          fullName: parsed.fullName,
          email: parsed.email,
          primaryDiscipline: parsed.primaryDiscipline,
          pathwayLevel: "unplaced",
        },
        nextUrl: "/diagnostic",
      },
      { status: 201 }
    );
  } catch (error) {
    const pgError = error as { code?: string };
    if (pgError?.code === "23505") {
      return jsonError(
        "An account with this email address already exists. Please sign in instead.",
        409,
        {
          fieldErrors: {
            email: "An account with this email address already exists.",
          },
        }
      );
    }
    return handleApiError(error);
  }
}
