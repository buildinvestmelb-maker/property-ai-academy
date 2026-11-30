import { NextResponse } from "next/server";
import { createSessionForUser, verifyPassword } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import { handleApiError, jsonError, parseJsonBody } from "@/lib/api-response";
import { loginSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

interface UserAuthRow {
  id: string;
  full_name: string;
  email: string;
  password_hash: string;
  primary_discipline: string;
  pathway_level: string;
}

export async function POST(request: Request) {
  try {
    const body = await parseJsonBody(request);
    const parsed = loginSchema.parse(body);

    const result = await dbQuery<UserAuthRow>(
      `SELECT id, full_name, email, password_hash, primary_discipline, pathway_level
       FROM users
       WHERE email = $1
       LIMIT 1`,
      [parsed.email]
    );

    const user = result.rows[0];
    if (!user || !verifyPassword(parsed.password, user.password_hash)) {
      return jsonError(
        "We could not match that email and password. Please double-check your details and try again.",
        401,
        {
          fieldErrors: {
            password: "Email or password did not match our records.",
          },
        }
      );
    }

    await createSessionForUser(user.id);

    const nextUrl = user.pathway_level === "unplaced" ? "/diagnostic" : "/dashboard";

    return NextResponse.json({
      user: {
        id: user.id,
        fullName: user.full_name,
        email: user.email,
        primaryDiscipline: user.primary_discipline,
        pathwayLevel: user.pathway_level,
      },
      nextUrl,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
