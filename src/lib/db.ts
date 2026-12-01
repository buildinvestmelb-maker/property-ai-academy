import { Pool, type QueryResult, type QueryResultRow } from "pg";

export class DatabaseUnavailableError extends Error {
  public readonly retryable = true;
  constructor(message = "Our cloud database is temporarily unavailable. Your work is still on screen—please try again in a moment.") {
    super(message);
    this.name = "DatabaseUnavailableError";
  }
}

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  primary_discipline TEXT NOT NULL DEFAULT 'town-planning',
  pathway_level TEXT NOT NULL DEFAULT 'unplaced',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_sessions_user_id ON sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires_at ON sessions(expires_at);

CREATE TABLE IF NOT EXISTS diagnostic_attempts (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  answers_json JSONB NOT NULL,
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 5),
  recommended_pathway TEXT NOT NULL CHECK (recommended_pathway IN ('level_1', 'level_2')),
  client_request_id TEXT NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, client_request_id)
);

CREATE TABLE IF NOT EXISTS lesson_progress (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  lesson_slug TEXT NOT NULL,
  discipline_slug TEXT,
  client_request_id TEXT,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, lesson_slug)
);

CREATE INDEX IF NOT EXISTS idx_lesson_progress_user ON lesson_progress(user_id);

CREATE TABLE IF NOT EXISTS quiz_submissions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assessment_slug TEXT NOT NULL,
  answers_json JSONB NOT NULL,
  score INTEGER NOT NULL CHECK (score >= 0),
  total_questions INTEGER NOT NULL CHECK (total_questions > 0),
  passed BOOLEAN NOT NULL DEFAULT FALSE,
  client_request_id TEXT NOT NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, assessment_slug)
);

CREATE INDEX IF NOT EXISTS idx_quiz_submissions_user ON quiz_submissions(user_id);

CREATE TABLE IF NOT EXISTS capstone_submissions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  discipline_slug TEXT NOT NULL,
  selected_trap_ids JSONB NOT NULL,
  correct_count INTEGER NOT NULL CHECK (correct_count >= 0 AND correct_count <= 3),
  passed BOOLEAN NOT NULL DEFAULT FALSE,
  reflection_summary TEXT NOT NULL DEFAULT '',
  client_request_id TEXT NOT NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, discipline_slug)
);

CREATE INDEX IF NOT EXISTS idx_capstone_submissions_user ON capstone_submissions(user_id);

CREATE TABLE IF NOT EXISTS reliability_logs (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  project_reference TEXT NOT NULL,
  discipline_slug TEXT NOT NULL,
  ai_tool_used TEXT NOT NULL,
  task_summary TEXT NOT NULL,
  dip_sample_checks TEXT NOT NULL,
  human_sign_off_notes TEXT NOT NULL,
  confidence_rating TEXT NOT NULL CHECK (confidence_rating IN ('low', 'moderate', 'high')),
  client_request_id TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, client_request_id)
);

CREATE INDEX IF NOT EXISTS idx_reliability_logs_user ON reliability_logs(user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS certificates (
  id TEXT PRIMARY KEY,
  certificate_code TEXT NOT NULL UNIQUE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  learner_name TEXT NOT NULL,
  discipline_slug TEXT NOT NULL,
  discipline_label TEXT NOT NULL,
  badge_tier TEXT NOT NULL CHECK (badge_tier IN ('practitioner', 'practice_champion')),
  cpd_hours NUMERIC(4, 1) NOT NULL CHECK (cpd_hours > 0),
  pathway_label TEXT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, badge_tier, discipline_slug)
);

CREATE INDEX IF NOT EXISTS idx_certificates_user ON certificates(user_id, issued_at DESC);
`;

declare global {
  var __propertyAiAcademyPool: Pool | undefined;
  var __propertyAiAcademySchemaReady: Promise<void> | undefined;
}

function resolveConnectionString(): string | null {
  const candidates = [
    process.env.DATABASE_URL,
    process.env.POSTGRES_URL,
    process.env.POSTGRES_PRISMA_URL,
    process.env.POSTGRES_URL_NON_POOLING,
    process.env.DATABASE_URL_UNPOOLED,
    process.env.STORAGE_DATABASE_URL,
    process.env.STORAGE_POSTGRES_URL,
    process.env.NEON_DATABASE_URL,
    process.env.SUPABASE_DB_URL,
  ];
  for (const candidate of candidates) {
    if (candidate && candidate.trim().length > 0) {
      return candidate.trim();
    }
  }
  return null;
}

export function isDatabaseConfigured(): boolean {
  return resolveConnectionString() !== null;
}

export function isAuthSecretConfigured(): boolean {
  const secret = process.env.AUTH_SECRET?.trim();
  return Boolean(secret && secret.length >= 16);
}

function shouldUseSsl(connectionString: string): boolean | { rejectUnauthorized: boolean } {
  const lower = connectionString.toLowerCase();
  if (lower.includes("sslmode=disable")) {
    return false;
  }
  if (
    lower.includes("sslmode=require") ||
    lower.includes("sslmode=verify") ||
    lower.includes("neon.tech") ||
    lower.includes("supabase.co") ||
    lower.includes("supabase.com") ||
    lower.includes("vercel-storage.com") ||
    process.env.NODE_ENV === "production"
  ) {
    return { rejectUnauthorized: false };
  }
  return false;
}

function databaseTransport(connectionString: string) {
  const ca = process.env.DATABASE_CA_CERT;
  if (!ca) return { connectionString, ssl: shouldUseSsl(connectionString) };

  const url = new URL(connectionString);
  // URI TLS parameters otherwise override the CA passed to the pg Pool.
  for (const key of ["ssl", "sslmode", "sslrootcert", "sslcert", "sslkey"]) {
    url.searchParams.delete(key);
  }
  return { connectionString: url.toString(), ssl: { ca, rejectUnauthorized: true } };
}

function getPool(): Pool {
  const connectionString = resolveConnectionString();
  if (!connectionString) {
    throw new DatabaseUnavailableError(
      "Cloud storage is not yet configured for this deployment. Please add DATABASE_URL in Vercel Environment Variables and try again."
    );
  }

  if (!globalThis.__propertyAiAcademyPool) {
    globalThis.__propertyAiAcademyPool = new Pool({
      ...databaseTransport(connectionString),
      max: 8,
      idleTimeoutMillis: 20_000,
      connectionTimeoutMillis: 8_000,
    });
  }

  return globalThis.__propertyAiAcademyPool;
}

export async function ensureSchema(): Promise<void> {
  if (process.env.DATABASE_SCHEMA_MANAGED === "true") return;
  const pool = getPool();
  if (!globalThis.__propertyAiAcademySchemaReady) {
    globalThis.__propertyAiAcademySchemaReady = pool
      .query(SCHEMA_SQL)
      .then(() => undefined)
      .catch((error: unknown) => {
        globalThis.__propertyAiAcademySchemaReady = undefined;
        throw error;
      });
  }

  try {
    await globalThis.__propertyAiAcademySchemaReady;
  } catch {
    throw new DatabaseUnavailableError();
  }
}

export async function dbQuery<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<QueryResult<T>> {
  try {
    await ensureSchema();
    const pool = getPool();
    return await pool.query<T>(text, params);
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) {
      throw error;
    }
    const pgError = error as { code?: string };
    // Preserve constraint violation codes (e.g. unique email 23505) for callers to handle gracefully
    if (pgError?.code && (pgError.code.startsWith("22") || pgError.code.startsWith("23"))) {
      throw error;
    }
    throw new DatabaseUnavailableError();
  }
}

/**
 * Runs a parameterized query after verifying Academy's own Postgres connection and schema.
 * Unlike dbQuery, Postgres SQL error codes (such as 42P01 undefined_table on shared ecosystem tables)
 * are preserved so callers can selectively fall back (for example, to Supabase PostgREST).
 */
export async function dbQueryRaw<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<QueryResult<T>> {
  await ensureSchema();
  const pool = getPool();
  return pool.query<T>(text, params);
}
