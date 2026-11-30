import crypto from "crypto";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { dbQuery } from "@/lib/db";
import { getLessonBySlug } from "@/data/curriculum";
import { getLearnerProgressSummary, getLearnerReliabilityLogs } from "@/lib/progress";
import {
  computeCertificateMetadata,
  generateCertificateCode,
  gradeCapstone,
  gradeDiagnostic,
  gradeQuiz,
} from "@/lib/progress-core";
import { handleApiError, jsonError, parseJsonBody } from "@/lib/api-response";
import { syncPayloadSchema } from "@/lib/validation";

export const dynamic = "force-dynamic";

/**
 * Authenticated idempotent merge of local browser guest progress into the signed-in user's
 * private PostgreSQL account. Derives user.id strictly from the verified session cookie,
 * re-grades all assessments deterministically on the server, and uses ON CONFLICT DO NOTHING
 * (or upgrade-only on quiz/capstone pass) so repeated sync calls never create duplicates.
 */
export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError("Please sign in before syncing local browser progress.", 401);
    }

    const body = await parseJsonBody(request);
    const parsed = syncPayloadSchema.parse(body);

    const syncedCounts = {
      diagnostic: false,
      lessons: 0,
      quizzes: 0,
      capstones: 0,
      reliabilityLogs: 0,
      certificates: 0,
    };

    // 1. Optional active discipline sync if learner explicitly picked one before signing in
    if (parsed.syncDiscipline && parsed.primaryDiscipline) {
      await dbQuery(
        `UPDATE users
         SET primary_discipline = $1, updated_at = NOW()
         WHERE id = $2`,
        [parsed.primaryDiscipline, user.id]
      );
    }

    // 2. Diagnostic (idempotent: keep existing cloud attempt if user already took one)
    if (parsed.diagnostic) {
      const graded = gradeDiagnostic(parsed.diagnostic.answers);
      if (graded.missingIds.length === 0) {
        const insertDiag = await dbQuery<{ id: string }>(
          `INSERT INTO diagnostic_attempts (id, user_id, answers_json, score, recommended_pathway, client_request_id)
           VALUES ($1, $2, $3::jsonb, $4, $5, $6)
           ON CONFLICT (user_id) DO NOTHING
           RETURNING id`,
          [
            crypto.randomUUID(),
            user.id,
            JSON.stringify(parsed.diagnostic.answers),
            graded.score,
            graded.recommendedPathway,
            parsed.diagnostic.clientRequestId,
          ]
        );
        if (insertDiag.rows.length > 0) {
          syncedCounts.diagnostic = true;
          await dbQuery(
            `UPDATE users
             SET pathway_level = $1, updated_at = NOW()
             WHERE id = $2 AND pathway_level = 'unplaced'`,
            [graded.recommendedPathway, user.id]
          );
        }
      }
    }

    // 3. Completed lessons (idempotent via UNIQUE(user_id, lesson_slug))
    if (parsed.completedLessons && parsed.completedLessons.length > 0) {
      for (const item of parsed.completedLessons) {
        const lesson = getLessonBySlug(item.lessonSlug);
        if (!lesson) continue;
        const discipline = lesson.disciplineSlug ?? item.disciplineSlug ?? user.primaryDiscipline;
        const res = await dbQuery<{ id: string }>(
          `INSERT INTO lesson_progress (id, user_id, lesson_slug, discipline_slug, client_request_id)
           VALUES ($1, $2, $3, $4, $5)
           ON CONFLICT (user_id, lesson_slug) DO NOTHING
           RETURNING id`,
          [crypto.randomUUID(), user.id, lesson.slug, discipline, item.clientRequestId]
        );
        if (res.rows.length > 0) syncedCounts.lessons += 1;
      }
    }

    // 4. Scenario quizzes (server-side deterministic re-grade; preserve existing passed attempts)
    if (parsed.quizzes && parsed.quizzes.length > 0) {
      for (const quiz of parsed.quizzes) {
        const graded = gradeQuiz(quiz.assessmentSlug, quiz.answers);
        if (!graded.found || graded.missingCount > 0) continue;

        const res = await dbQuery<{ id: string }>(
          `INSERT INTO quiz_submissions (id, user_id, assessment_slug, answers_json, score, total_questions, passed, client_request_id)
           VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7, $8)
           ON CONFLICT (user_id, assessment_slug) DO UPDATE
           SET answers_json = EXCLUDED.answers_json,
               score = EXCLUDED.score,
               total_questions = EXCLUDED.total_questions,
               passed = EXCLUDED.passed,
               client_request_id = EXCLUDED.client_request_id,
               updated_at = NOW()
           WHERE quiz_submissions.passed = FALSE AND EXCLUDED.passed = TRUE
           RETURNING id`,
          [
            crypto.randomUUID(),
            user.id,
            quiz.assessmentSlug,
            JSON.stringify(quiz.answers),
            graded.score,
            graded.totalQuestions,
            graded.passed,
            quiz.clientRequestId,
          ]
        );
        if (res.rows.length > 0) syncedCounts.quizzes += 1;
      }
    }

    // 5. Capstone submissions (server-side deterministic re-grade; preserve existing passed attempts)
    if (parsed.capstones && parsed.capstones.length > 0) {
      for (const cap of parsed.capstones) {
        const graded = gradeCapstone(cap.disciplineSlug, cap.selectedTrapIds);
        if (graded.uniqueSelected.length !== 3) continue;

        const res = await dbQuery<{ id: string }>(
          `INSERT INTO capstone_submissions (id, user_id, discipline_slug, selected_trap_ids, correct_count, passed, reflection_summary, client_request_id)
           VALUES ($1, $2, $3, $4::jsonb, $5, $6, $7, $8)
           ON CONFLICT (user_id, discipline_slug) DO UPDATE
           SET selected_trap_ids = EXCLUDED.selected_trap_ids,
               correct_count = EXCLUDED.correct_count,
               passed = EXCLUDED.passed,
               reflection_summary = EXCLUDED.reflection_summary,
               client_request_id = EXCLUDED.client_request_id,
               updated_at = NOW()
           WHERE capstone_submissions.passed = FALSE AND EXCLUDED.passed = TRUE
           RETURNING id`,
          [
            crypto.randomUUID(),
            user.id,
            cap.disciplineSlug,
            JSON.stringify(graded.uniqueSelected),
            graded.correctCount,
            graded.passed,
            cap.reflectionSummary,
            cap.clientRequestId,
          ]
        );
        if (res.rows.length > 0) syncedCounts.capstones += 1;
      }
    }

    // 6. Written Reliability Decision logs (strictly idempotent via UNIQUE(user_id, client_request_id))
    if (parsed.reliabilityLogs && parsed.reliabilityLogs.length > 0) {
      for (const log of parsed.reliabilityLogs) {
        const res = await dbQuery<{ id: string }>(
          `INSERT INTO reliability_logs (
             id, user_id, project_reference, discipline_slug, ai_tool_used,
             task_summary, dip_sample_checks, human_sign_off_notes,
             confidence_rating, client_request_id
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
           ON CONFLICT (user_id, client_request_id) DO NOTHING
           RETURNING id`,
          [
            crypto.randomUUID(),
            user.id,
            log.projectReference,
            log.disciplineSlug,
            log.aiToolUsed,
            log.taskSummary,
            log.dipSampleChecks,
            log.humanSignOffNotes,
            log.confidenceRating,
            log.clientRequestId,
          ]
        );
        if (res.rows.length > 0) syncedCounts.reliabilityLogs += 1;
      }
    }

    // 7. Certificates (server-side eligibility re-verification + ON CONFLICT DO NOTHING)
    if (parsed.certificates && parsed.certificates.length > 0) {
      for (const cert of parsed.certificates) {
        const refreshed = await getLearnerProgressSummary(user, cert.disciplineSlug);
        const eligible =
          cert.badgeTier === "practitioner"
            ? refreshed.eligibility.practitionerEligible
            : refreshed.eligibility.practiceChampionEligible;
        if (!eligible) continue;

        const { discipline, cpdHours, pathwayLabel } = computeCertificateMetadata({
          badgeTier: cert.badgeTier,
          disciplineSlug: cert.disciplineSlug,
          diagnostic: refreshed.diagnostic,
        });
        const code = generateCertificateCode(
          discipline.code,
          cert.badgeTier,
          crypto.randomBytes(3).toString("hex").toUpperCase()
        );

        const res = await dbQuery<{ id: string }>(
          `INSERT INTO certificates (
             id, certificate_code, user_id, learner_name, discipline_slug,
             discipline_label, badge_tier, cpd_hours, pathway_label
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
           ON CONFLICT (user_id, badge_tier, discipline_slug) DO NOTHING
           RETURNING id`,
          [
            crypto.randomUUID(),
            code,
            user.id,
            user.fullName,
            cert.disciplineSlug,
            discipline.name,
            cert.badgeTier,
            cpdHours,
            pathwayLabel,
          ]
        );
        if (res.rows.length > 0) syncedCounts.certificates += 1;
      }
    }

    const updatedUser = (await getCurrentUser()) ?? user;
    const [summary, logs] = await Promise.all([
      getLearnerProgressSummary(updatedUser),
      getLearnerReliabilityLogs(updatedUser.id),
    ]);

    return NextResponse.json({
      ok: true,
      synced: syncedCounts,
      summary,
      logs,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
