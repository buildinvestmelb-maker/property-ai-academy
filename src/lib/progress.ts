import { dbQuery } from "@/lib/db";
import { buildLearnerProgressSummary, evaluateEligibility } from "@/lib/progress-core";
import type {
  CapstoneRecord,
  CertificateRecord,
  DiagnosticRecord,
  DisciplineSlug,
  LearnerProgressSummary,
  QuizRecord,
  ReliabilityLogRecord,
  SessionUser,
} from "@/data/types";

export { evaluateEligibility };

interface DiagnosticRow {
  score: number;
  recommended_pathway: "level_1" | "level_2";
  answers_json: Record<string, string>;
  completed_at: string;
}

interface LessonProgressRow {
  lesson_slug: string;
}

interface QuizRow {
  assessment_slug: string;
  score: number;
  total_questions: number;
  passed: boolean;
  answers_json: Record<string, string>;
  submitted_at: string;
}

interface CapstoneRow {
  discipline_slug: DisciplineSlug;
  selected_trap_ids: string[];
  correct_count: number;
  passed: boolean;
  reflection_summary: string;
  submitted_at: string;
}

interface CertificateRow {
  id: string;
  certificate_code: string;
  learner_name: string;
  discipline_slug: DisciplineSlug;
  discipline_label: string;
  badge_tier: "practitioner" | "practice_champion";
  cpd_hours: string | number;
  pathway_label: string;
  issued_at: string;
}

interface ReliabilityLogRow {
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

export async function getLearnerReliabilityLogs(
  userId: string
): Promise<ReliabilityLogRecord[]> {
  const res = await dbQuery<ReliabilityLogRow>(
    `SELECT id, project_reference, discipline_slug, ai_tool_used, task_summary, dip_sample_checks, human_sign_off_notes, confidence_rating, created_at
     FROM reliability_logs
     WHERE user_id = $1
     ORDER BY created_at DESC`,
    [userId]
  );

  return res.rows.map((row) => ({
    id: row.id,
    projectReference: row.project_reference,
    disciplineSlug: row.discipline_slug,
    aiToolUsed: row.ai_tool_used,
    taskSummary: row.task_summary,
    dipSampleChecks: row.dip_sample_checks,
    humanSignOffNotes: row.human_sign_off_notes,
    confidenceRating: row.confidence_rating,
    createdAt: new Date(row.created_at).toISOString(),
  }));
}

export async function getLearnerProgressSummary(
  user: SessionUser,
  overrideDiscipline?: DisciplineSlug
): Promise<LearnerProgressSummary> {
  const [diagRes, progressRes, quizRes, capstoneRes, logCountRes, certRes] = await Promise.all([
    dbQuery<DiagnosticRow>(
      `SELECT score, recommended_pathway, answers_json, completed_at
       FROM diagnostic_attempts
       WHERE user_id = $1
       LIMIT 1`,
      [user.id]
    ),
    dbQuery<LessonProgressRow>(
      `SELECT lesson_slug
       FROM lesson_progress
       WHERE user_id = $1`,
      [user.id]
    ),
    dbQuery<QuizRow>(
      `SELECT assessment_slug, score, total_questions, passed, answers_json, submitted_at
       FROM quiz_submissions
       WHERE user_id = $1`,
      [user.id]
    ),
    dbQuery<CapstoneRow>(
      `SELECT discipline_slug, selected_trap_ids, correct_count, passed, reflection_summary, submitted_at
       FROM capstone_submissions
       WHERE user_id = $1`,
      [user.id]
    ),
    dbQuery<{ total: string }>(
      `SELECT COUNT(*)::text AS total
       FROM reliability_logs
       WHERE user_id = $1`,
      [user.id]
    ),
    dbQuery<CertificateRow>(
      `SELECT id, certificate_code, learner_name, discipline_slug, discipline_label, badge_tier, cpd_hours, pathway_label, issued_at
       FROM certificates
       WHERE user_id = $1
       ORDER BY issued_at DESC`,
      [user.id]
    ),
  ]);

  const diagRow = diagRes.rows[0];
  const diagnostic: DiagnosticRecord | null = diagRow
    ? {
        score: diagRow.score,
        recommendedPathway: diagRow.recommended_pathway,
        answers: diagRow.answers_json ?? {},
        completedAt: new Date(diagRow.completed_at).toISOString(),
      }
    : null;

  const completedLessonSlugs = progressRes.rows.map((r) => r.lesson_slug);

  const quizzes: Record<string, QuizRecord> = {};
  for (const row of quizRes.rows) {
    quizzes[row.assessment_slug] = {
      assessmentSlug: row.assessment_slug,
      score: row.score,
      totalQuestions: row.total_questions,
      passed: row.passed,
      answers: row.answers_json ?? {},
      submittedAt: new Date(row.submitted_at).toISOString(),
    };
  }

  const capstones: Record<string, CapstoneRecord> = {};
  for (const row of capstoneRes.rows) {
    capstones[row.discipline_slug] = {
      disciplineSlug: row.discipline_slug,
      selectedTrapIds: Array.isArray(row.selected_trap_ids) ? row.selected_trap_ids : [],
      correctCount: row.correct_count,
      passed: row.passed,
      reflectionSummary: row.reflection_summary ?? "",
      submittedAt: new Date(row.submitted_at).toISOString(),
    };
  }

  const reliabilityLogsCount = Number(logCountRes.rows[0]?.total ?? "0");

  const certificates: CertificateRecord[] = certRes.rows.map((row) => ({
    id: row.id,
    certificateCode: row.certificate_code,
    learnerName: row.learner_name,
    disciplineSlug: row.discipline_slug,
    disciplineLabel: row.discipline_label,
    badgeTier: row.badge_tier,
    cpdHours: Number(row.cpd_hours),
    pathwayLabel: row.pathway_label,
    issuedAt: new Date(row.issued_at).toISOString(),
  }));

  return buildLearnerProgressSummary({
    user,
    diagnostic,
    completedLessonSlugs,
    quizzes,
    capstones,
    reliabilityLogsCount,
    certificates,
    overrideDiscipline,
  });
}
