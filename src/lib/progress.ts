import { dbQuery } from "@/lib/db";
import { MODULE_0_LESSONS, PART_1_LESSONS } from "@/data/core-curriculum";
import { PART_3_HANDOVER_LESSON, PART_4_LESSONS } from "@/data/part3-and-part4";
import { getLabsForDiscipline } from "@/data/curriculum";
import { getDisciplineInfo } from "@/data/disciplines";
import type {
  CapstoneRecord,
  CertificateEligibility,
  CertificateRecord,
  DiagnosticRecord,
  DisciplineSlug,
  LearnerProgressSummary,
  QuizRecord,
  SessionUser,
} from "@/data/types";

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

export function evaluateEligibility(params: {
  disciplineSlug: DisciplineSlug;
  diagnostic: DiagnosticRecord | null;
  completedLessonSlugs: Set<string>;
  quizzes: Record<string, QuizRecord>;
  capstones: Record<string, CapstoneRecord>;
  reliabilityLogsCount: number;
}): CertificateEligibility {
  const {
    disciplineSlug,
    diagnostic,
    completedLessonSlugs,
    quizzes,
    capstones,
    reliabilityLogsCount,
  } = params;

  const disciplineInfo = getDisciplineInfo(disciplineSlug);
  const practitionerMissing: string[] = [];

  // 1. Placement diagnostic OR Module 0 foundations
  const fastTracked = diagnostic?.recommendedPathway === "level_2";
  const m0Complete = MODULE_0_LESSONS.every((l) => completedLessonSlugs.has(l.slug));
  if (!diagnostic) {
    practitionerMissing.push("Complete the 5-Question Welcome Placement Diagnostic");
  } else if (!fastTracked && !m0Complete) {
    const remainingM0 = MODULE_0_LESSONS.filter((l) => !completedLessonSlugs.has(l.slug)).length;
    practitionerMissing.push(
      `Complete Module 0: AI Basics From Zero (${remainingM0} lesson${remainingM0 === 1 ? "" : "s"} remaining)`
    );
  }

  // 2. Part 1 Shared Core (all 4 lessons completed)
  const p1Missing = PART_1_LESSONS.filter((l) => !completedLessonSlugs.has(l.slug));
  if (p1Missing.length > 0) {
    practitionerMissing.push(
      `Complete all 4 lessons in Part 1: Shared Industry Core (${p1Missing.length} remaining)`
    );
  }

  // 3. Part 2 Specialist Track (all 3 progressive labs completed & scenario checks passed)
  const trackLabs = getLabsForDiscipline(disciplineSlug);
  const incompleteLabs = trackLabs.filter((l) => !completedLessonSlugs.has(l.slug));
  const unpassedLabQuizzes = trackLabs.filter((l) => !quizzes[l.slug]?.passed);
  if (incompleteLabs.length > 0 || unpassedLabQuizzes.length > 0) {
    practitionerMissing.push(
      `Complete all 3 progressive labs and pass their scenario checks in ${disciplineInfo.name}`
    );
  }

  // 4. Part 3 Cross-Discipline Handover + Capstone Exam
  if (!completedLessonSlugs.has(PART_3_HANDOVER_LESSON.slug)) {
    practitionerMissing.push("Complete Part 3: Cross-Discipline Handover lesson");
  }

  if (!capstones[disciplineSlug]?.passed) {
    practitionerMissing.push(
      `Pass the "Spot 3 Planted Traps" Capstone Exam for ${disciplineInfo.name}`
    );
  }

  // 5. Written Reliability Decision log saved
  if (reliabilityLogsCount < 1) {
    practitionerMissing.push(
      "Record at least 1 Written Reliability Decision log (aligned with RICS governance)"
    );
  }

  const practitionerEligible = practitionerMissing.length === 0;

  // Practice Champion eligibility
  const practiceChampionMissing: string[] = [];
  if (!practitionerEligible) {
    practiceChampionMissing.push(
      "Satisfy all CPD Practitioner requirements for your active specialist track"
    );
  }

  const p4Missing = PART_4_LESSONS.filter(
    (l) => !completedLessonSlugs.has(l.slug) || !quizzes[l.slug]?.passed
  );
  if (p4Missing.length > 0) {
    practiceChampionMissing.push(
      `Complete all 3 modules and pass scenario checks in Part 4: Practice Champion Mastery (${p4Missing.length} remaining)`
    );
  }

  return {
    practitionerEligible,
    practitionerMissing,
    practiceChampionEligible: practiceChampionMissing.length === 0,
    practiceChampionMissing,
  };
}

export async function getLearnerProgressSummary(
  user: SessionUser,
  overrideDiscipline?: DisciplineSlug
): Promise<LearnerProgressSummary> {
  const activeDiscipline = overrideDiscipline ?? user.primaryDiscipline;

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
  const completedSet = new Set(completedLessonSlugs);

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

  const eligibility = evaluateEligibility({
    disciplineSlug: activeDiscipline,
    diagnostic,
    completedLessonSlugs: completedSet,
    quizzes,
    capstones,
    reliabilityLogsCount,
  });

  // Compute active pathway label & hours
  const anyPart4Done = PART_4_LESSONS.some((l) => completedSet.has(l.slug));
  const allPart4Done = PART_4_LESSONS.every((l) => completedSet.has(l.slug));
  let activePathwayLabel = "Placement Diagnostic Pending";
  let activePathwayHours = "4.0–4.5 hrs";

  if (allPart4Done || (anyPart4Done && eligibility.practitionerEligible)) {
    activePathwayLabel = "Level 3 Practice Champion";
    activePathwayHours = diagnostic?.recommendedPathway === "level_2" ? "5.5 hrs" : "6.0 hrs";
  } else if (diagnostic?.recommendedPathway === "level_2") {
    activePathwayLabel = "Level 2 Fast-Track";
    activePathwayHours = "4.0 hrs";
  } else if (diagnostic?.recommendedPathway === "level_1") {
    activePathwayLabel = "Level 1 Beginner";
    activePathwayHours = "4.5 hrs";
  }

  // Compute completion percentage along learner's active pathway (Parts 0/1/2/3 + Capstone + Reliability Log)
  const trackLabs = getLabsForDiscipline(activeDiscipline);
  const coreMilestones: boolean[] = [];

  if (diagnostic?.recommendedPathway !== "level_2") {
    for (const l of MODULE_0_LESSONS) {
      coreMilestones.push(completedSet.has(l.slug));
    }
  }
  for (const l of PART_1_LESSONS) {
    coreMilestones.push(completedSet.has(l.slug));
  }
  for (const l of trackLabs) {
    coreMilestones.push(completedSet.has(l.slug));
  }
  coreMilestones.push(completedSet.has(PART_3_HANDOVER_LESSON.slug));
  coreMilestones.push(Boolean(capstones[activeDiscipline]?.passed));
  coreMilestones.push(reliabilityLogsCount > 0);

  if (anyPart4Done) {
    for (const l of PART_4_LESSONS) {
      coreMilestones.push(completedSet.has(l.slug));
    }
  }

  const doneCount = coreMilestones.filter(Boolean).length;
  const completionPercent =
    coreMilestones.length > 0 ? Math.round((doneCount / coreMilestones.length) * 100) : 0;

  const foundationsEarned =
    diagnostic?.recommendedPathway === "level_2" ||
    MODULE_0_LESSONS.every((l) => completedSet.has(l.slug));
  const coreGovernanceEarned = PART_1_LESSONS.every((l) => completedSet.has(l.slug));
  const specialistEarned = trackLabs.every(
    (l) => completedSet.has(l.slug) && quizzes[l.slug]?.passed
  );
  const practitionerEarned =
    eligibility.practitionerEligible ||
    certificates.some(
      (c) => c.badgeTier === "practitioner" && c.disciplineSlug === activeDiscipline
    );
  const championEarned =
    eligibility.practiceChampionEligible ||
    certificates.some((c) => c.badgeTier === "practice_champion");

  const earnedBadges = [
    {
      id: "foundations",
      label: diagnostic?.recommendedPathway === "level_2" ? "Fast-Track Placed" : "AI Foundations",
      description:
        diagnostic?.recommendedPathway === "level_2"
          ? "Passed all 5 Welcome Placement Diagnostic questions."
          : "Completed Module 0: AI Basics From Zero.",
      earned: foundationsEarned,
    },
    {
      id: "core-governance",
      label: "RICS Core Governance",
      description: "Completed all 4 Part 1 Shared Industry Core & Governance lessons.",
      earned: coreGovernanceEarned,
    },
    {
      id: "specialist",
      label: `${getDisciplineInfo(activeDiscipline).shortName} Labs`,
      description: "Completed all 3 progressive specialist labs and scenario checks.",
      earned: specialistEarned,
    },
    {
      id: "practitioner",
      label: "CPD Practitioner",
      description: "Passed discipline Capstone Exam & recorded Written Reliability Decision.",
      earned: practitionerEarned,
    },
    {
      id: "practice-champion",
      label: "Practice Champion",
      description: "Completed Part 4 team skills, deterministic scripts, and 20-case golden evals.",
      earned: championEarned,
    },
  ];

  // Determine next recommended action link
  let nextRecommendedHref = "/diagnostic";
  let nextRecommendedLabel = "Take 5-Question Placement Diagnostic";

  if (diagnostic) {
    const orderedSequence: { href: string; label: string; done: boolean }[] = [];
    if (diagnostic.recommendedPathway === "level_1") {
      for (const l of MODULE_0_LESSONS) {
        orderedSequence.push({
          href: `/learn/${l.slug}`,
          label: `Continue ${l.code}: ${l.title}`,
          done: completedSet.has(l.slug),
        });
      }
    }
    for (const l of PART_1_LESSONS) {
      orderedSequence.push({
        href: `/learn/${l.slug}`,
        label: `Continue ${l.code}: ${l.title}`,
        done: completedSet.has(l.slug),
      });
    }
    for (const l of trackLabs) {
      orderedSequence.push({
        href: `/learn/${l.slug}`,
        label: `Continue ${l.code}: ${l.title}`,
        done: completedSet.has(l.slug) && Boolean(quizzes[l.slug]?.passed),
      });
    }
    orderedSequence.push({
      href: `/learn/${PART_3_HANDOVER_LESSON.slug}`,
      label: `Continue ${PART_3_HANDOVER_LESSON.code}: Cross-Discipline Handover`,
      done: completedSet.has(PART_3_HANDOVER_LESSON.slug),
    });
    orderedSequence.push({
      href: "/capstone",
      label: `Complete Part 3 Capstone & Reliability Decision`,
      done: Boolean(capstones[activeDiscipline]?.passed) && reliabilityLogsCount > 0,
    });
    for (const l of PART_4_LESSONS) {
      orderedSequence.push({
        href: `/learn/${l.slug}`,
        label: `Advance to ${l.code}: ${l.title}`,
        done: completedSet.has(l.slug) && Boolean(quizzes[l.slug]?.passed),
      });
    }

    const firstPending = orderedSequence.find((step) => !step.done);
    if (firstPending) {
      nextRecommendedHref = firstPending.href;
      nextRecommendedLabel = firstPending.label;
    } else {
      nextRecommendedHref = "/toolkit";
      nextRecommendedLabel = "View Your AI Toolkit & CPD Certificates";
    }
  }

  return {
    user,
    diagnostic,
    completedLessonSlugs,
    quizzes,
    capstones,
    reliabilityLogsCount,
    certificates,
    eligibility,
    activePathwayLabel,
    activePathwayHours,
    completionPercent,
    earnedBadges,
    nextRecommendedHref,
    nextRecommendedLabel,
  };
}
