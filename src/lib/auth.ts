import crypto from "crypto";
import { cookies } from "next/headers";
import { dbQuery } from "@/lib/db";
import type { DisciplineSlug, PathwayLevel, SessionUser } from "@/data/types";

const SESSION_COOKIE_NAME = "paa_session";
const SESSION_DURATION_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

function getAuthSecret(): string {
  const configured = process.env.AUTH_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("AUTH_SECRET environment variable must be set (minimum 16 characters).");
  }
  // Local non-production fallback derived from process working dir only for dev/test when .env.local lacks AUTH_SECRET
  return crypto.createHash("sha256").update(`property-ai-academy-dev-${process.cwd()}`).digest("hex");
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `scrypt:${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 3 || parts[0] !== "scrypt") {
    return false;
  }
  const [, salt, originalHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const original = Buffer.from(originalHex, "hex");
  if (derived.length !== original.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, original);
}

function hashSessionToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function signToken(token: string): string {
  const secret = getAuthSecret();
  const signature = crypto.createHmac("sha256", secret).update(token).digest("base64url");
  return `${token}.${signature}`;
}

function verifySignedToken(signedValue: string): string | null {
  const dotIndex = signedValue.lastIndexOf(".");
  if (dotIndex <= 0) {
    return null;
  }
  const token = signedValue.slice(0, dotIndex);
  const signature = signedValue.slice(dotIndex + 1);
  if (!token || !signature) {
    return null;
  }

  let expected: string;
  try {
    expected = crypto.createHmac("sha256", getAuthSecret()).update(token).digest("base64url");
  } catch {
    return null;
  }

  const sigBuf = Buffer.from(signature);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length) {
    return null;
  }
  if (!crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  return token;
}

export async function createSessionForUser(userId: string): Promise<void> {
  const rawToken = crypto.randomBytes(32).toString("base64url");
  const tokenHash = hashSessionToken(rawToken);
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_DURATION_MS);

  await dbQuery(
    `INSERT INTO sessions (id, user_id, token_hash, expires_at)
     VALUES ($1, $2, $3, $4)`,
    [sessionId, userId, tokenHash, expiresAt.toISOString()]
  );

  // Clean up expired sessions quietly in the background for this user
  await dbQuery(
    `DELETE FROM sessions WHERE user_id = $1 AND expires_at < NOW()`,
    [userId]
  );

  const isProd = process.env.NODE_ENV === "production";
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, signToken(rawToken), {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
    ...(isProd ? { partitioned: true } : {}),
    path: "/",
    expires: expiresAt,
  });
}

export async function clearCurrentSession(): Promise<void> {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (rawCookie) {
    const token = verifySignedToken(rawCookie);
    if (token) {
      const tokenHash = hashSessionToken(token);
      try {
        await dbQuery(`DELETE FROM sessions WHERE token_hash = $1`, [tokenHash]);
      } catch {
        // Always still clear the browser cookie even if DB delete fails
      }
    }
  }

  const isProd = process.env.NODE_ENV === "production";
  cookieStore.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: isProd ? "none" : "lax",
    secure: isProd,
    ...(isProd ? { partitioned: true } : {}),
    path: "/",
    maxAge: 0,
  });
}

interface UserSessionRow {
  id: string;
  full_name: string;
  email: string;
  primary_discipline: string;
  pathway_level: string;
  created_at: string;
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!rawCookie) {
    return null;
  }

  const token = verifySignedToken(rawCookie);
  if (!token) {
    return null;
  }

  const tokenHash = hashSessionToken(token);
  const result = await dbQuery<UserSessionRow>(
    `SELECT u.id, u.full_name, u.email, u.primary_discipline, u.pathway_level, u.created_at
     FROM sessions s
     INNER JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW()
     LIMIT 1`,
    [tokenHash]
  );

  const row = result.rows[0];
  if (!row) {
    return null;
  }

  return {
    id: row.id,
    fullName: row.full_name,
    email: row.email,
    primaryDiscipline: row.primary_discipline as DisciplineSlug,
    pathwayLevel: row.pathway_level as PathwayLevel,
    createdAt: new Date(row.created_at).toISOString(),
  };
}
