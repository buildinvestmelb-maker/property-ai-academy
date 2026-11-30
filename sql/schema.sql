-- Academy.lab (Development Awareness. Lab) — Managed Cloud PostgreSQL Schema
-- Aligned with strict per-user isolation, single-execution idempotency,
-- and optional cloud sync across all 7 property development disciplines.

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
