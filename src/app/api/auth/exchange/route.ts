import crypto from "crypto";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { createSessionForUser, hashPassword } from "@/lib/auth";
import {
  DatabaseUnavailableError,
  dbQuery,
  dbQueryRaw,
  isAuthSecretConfigured,
  isDatabaseConfigured,
} from "@/lib/db";
import { parseJsonBody } from "@/lib/api-response";
import { authExchangeSchema, formatZodErrors } from "@/lib/validation";

export const dynamic = "force-dynamic";

const TARGET_APP_ID = "property-ai-academy";
const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

interface ConsumedHandoffRow {
  user_id: string;
  email: string;
}

interface UserLookupRow {
  id: string;
  full_name: string;
  email: string;
  primary_discipline: string;
  pathway_level: string;
}

type HandoffConsumeResult =
  | { status: "consumed"; row: ConsumedHandoffRow }
  | { status: "invalid" }
  | { status: "unconfigured" }
  | { status: "unavailable" };

function jsonNoStore(body: Record<string, unknown>, status: number) {
  return NextResponse.json(body, { status, headers: NO_STORE_HEADERS });
}

function deriveDisplayNameFromEmail(email: string): string {
  const localPart = email.split("@")[0] ?? "";
  const cleaned = localPart
    .replace(/[._+-]+/g, " ")
    .replace(/[^a-zA-Z0-9\s]/g, "")
    .trim()
    .replace(/\s+/g, " ");

  if (cleaned.length < 2) {
    return "Learner";
  }

  const titled = cleaned
    .split(" ")
    .map((word) => (word ? word[0].toUpperCase() + word.slice(1) : ""))
    .join(" ")
    .slice(0, 100);

  return titled.length >= 2 ? titled : "Learner";
}

function getSupabaseRestConfig(): { url: string; serviceRoleKey: string } | null {
  const url = (process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").trim();
  const serviceRoleKey = (process.env.SUPABASE_SERVICE_ROLE_KEY ?? "").trim();
  if (!url || !serviceRoleKey) {
    return null;
  }
  return { url: url.replace(/\/+$/, ""), serviceRoleKey };
}

async function consumeHandoffViaSupabaseRest(codeHash: string): Promise<HandoffConsumeResult> {
  const cfg = getSupabaseRestConfig();
  if (!cfg) {
    return { status: "unconfigured" };
  }

  const nowIso = new Date().toISOString();
  const params = new URLSearchParams({
    code_hash: `eq.${codeHash}`,
    target_app_id: `eq.${TARGET_APP_ID}`,
    consumed_at: "is.null",
    expires_at: `gt.${nowIso}`,
    select: "user_id,email",
  });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);

  try {
    const res = await fetch(`${cfg.url}/rest/v1/da_auth_handoffs?${params.toString()}`, {
      method: "PATCH",
      headers: {
        apikey: cfg.serviceRoleKey,
        Authorization: `Bearer ${cfg.serviceRoleKey}`,
        "Content-Type": "application/json",
        Prefer: "return=representation",
      },
      body: JSON.stringify({ consumed_at: nowIso }),
      cache: "no-store",
      signal: controller.signal,
    });

    if (res.status === 404) {
      return { status: "unconfigured" };
    }
    if (!res.ok) {
      return { status: "unavailable" };
    }

    const rows = (await res.json().catch(() => null)) as unknown;
    if (!Array.isArray(rows) || rows.length === 0) {
      return { status: "invalid" };
    }

    const first = rows[0] as Partial<ConsumedHandoffRow> | null;
    if (!first || typeof first.email !== "string" || typeof first.user_id !== "string") {
      return { status: "invalid" };
    }

    return {
      status: "consumed",
      row: { user_id: first.user_id, email: first.email },
    };
  } catch {
    return { status: "unavailable" };
  } finally {
    clearTimeout(timeout);
  }
}

async function consumeHandoffAtomically(codeHash: string): Promise<HandoffConsumeResult> {
  // Primary path: atomic single-statement UPDATE directly against shared Postgres
  try {
    const pgRes = await dbQueryRaw<ConsumedHandoffRow>(
      `UPDATE public.da_auth_handoffs
       SET consumed_at = NOW()
       WHERE code_hash = $1
         AND target_app_id = $2
         AND consumed_at IS NULL
         AND expires_at > NOW()
       RETURNING user_id, email`,
      [codeHash, TARGET_APP_ID]
    );

    const row = pgRes.rows[0];
    if (!row) {
      return { status: "invalid" };
    }
    return { status: "consumed", row };
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) {
      return { status: "unavailable" };
    }
    // Table missing (42P01), insufficient privilege (42501), or separate Postgres host:
    // fall back to Supabase PostgREST PATCH when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set.
    return consumeHandoffViaSupabaseRest(codeHash);
  }
}

export async function POST(request: Request) {
  try {
    const body = await parseJsonBody(request);
    const parsed = authExchangeSchema.parse(body);

    const hasDb = isDatabaseConfigured();
    const hasAuthSecret = process.env.NODE_ENV !== "production" || isAuthSecretConfigured();
    if (!hasDb || !hasAuthSecret) {
      return jsonNoStore({ error: "Cloud account sync is not configured yet." }, 503);
    }

    const codeHash = crypto.createHash("sha256").update(parsed.handoffCode).digest("hex");
    const consumed = await consumeHandoffAtomically(codeHash);

    if (consumed.status === "unconfigured") {
      return jsonNoStore({ error: "Cloud account sync is not configured yet." }, 503);
    }
    if (consumed.status === "unavailable") {
      return jsonNoStore(
        {
          error:
            "Cloud account sync is temporarily unavailable. Your local workspace remains active—please try again in a moment.",
          retryable: true,
        },
        503
      );
    }
    if (consumed.status === "invalid") {
      return jsonNoStore({ error: "Handoff code expired or already used." }, 401);
    }

    const normalizedEmail = consumed.row.email.trim().toLowerCase();
    if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return jsonNoStore({ error: "Handoff code expired or already used." }, 401);
    }

    // Look up existing learner by verified email, preserving existing profile & discipline
    const existingRes = await dbQuery<UserLookupRow>(
      `SELECT id, full_name, email, primary_discipline, pathway_level
       FROM users
       WHERE LOWER(email) = $1
       LIMIT 1`,
      [normalizedEmail]
    );

    let learner: UserLookupRow | undefined = existingRes.rows[0];

    if (!learner) {
      const newUserId = crypto.randomUUID();
      const defaultName = deriveDisplayNameFromEmail(normalizedEmail);
      // Generate a random unguessable salted password hash for newly provisioned SSO learners
      const unguessablePasswordHash = hashPassword(
        crypto.randomBytes(32).toString("base64url")
      );

      const insertedRes = await dbQuery<UserLookupRow>(
        `INSERT INTO users (id, full_name, email, password_hash, primary_discipline, pathway_level)
         VALUES ($1, $2, $3, $4, 'town-planning', 'unplaced')
         ON CONFLICT (email) DO NOTHING
         RETURNING id, full_name, email, primary_discipline, pathway_level`,
        [newUserId, defaultName, normalizedEmail, unguessablePasswordHash]
      );

      learner = insertedRes.rows[0];
      if (!learner) {
        const racedRes = await dbQuery<UserLookupRow>(
          `SELECT id, full_name, email, primary_discipline, pathway_level
           FROM users
           WHERE LOWER(email) = $1
           LIMIT 1`,
          [normalizedEmail]
        );
        learner = racedRes.rows[0];
      }
    }

    if (!learner) {
      return jsonNoStore(
        {
          error: "Could not complete cloud sign-in right now. Please try again in a moment.",
          retryable: true,
        },
        503
      );
    }

    await createSessionForUser(learner.id);

    return jsonNoStore(
      {
        ok: true,
        user: {
          id: learner.id,
          email: learner.email,
          fullName: learner.full_name,
          discipline: learner.primary_discipline,
        },
      },
      200
    );
  } catch (error) {
    if (error instanceof SyntaxError) {
      return jsonNoStore({ error: error.message }, 400);
    }
    if (error instanceof ZodError) {
      const formatted = formatZodErrors(error);
      return jsonNoStore({ error: formatted.message, fieldErrors: formatted.fieldErrors }, 400);
    }
    if (error instanceof DatabaseUnavailableError) {
      return jsonNoStore(
        {
          error: error.message,
          retryable: true,
        },
        503
      );
    }
    return jsonNoStore(
      {
        error: "Could not complete cloud sign-in right now. Please try again in a moment.",
        retryable: true,
      },
      500
    );
  }
}
