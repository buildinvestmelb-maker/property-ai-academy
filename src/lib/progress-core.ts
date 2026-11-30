import { MODULE_0_LESSONS, PART_1_LESSONS } from "@/data/core-curriculum";
import { DIAGNOSTIC_QUESTIONS } from "@/data/diagnostic";
import { PART_3_HANDOVER_LESSON, PART_4_LESSONS } from "@/data/part3-and-part4";
import { getCapstoneExam, getLabsForDiscipline, getLessonBySlug } from "@/data/curriculum";
import { getDisciplineInfo } from "@/data/disciplines";
import type {
  BadgeTier,
  CapstoneRecord,
  CertificateEligibility,
  CertificateRecord,
  DiagnosticRecord,
  DisciplineInfo,
  DisciplineSlug,
  LearnerProgressSummary,
  QuizRecord,
  SessionUser,
} from "@/data/types";

export interface DiagnosticFeedbackItem {
  id: string;
  selectedOptionId: string;
  correctOptionId: string;
  isCorrect: boolean;
  explanation: string;
}

export interface DiagnosticGradeResult {
  missingIds: string[];
  score: number;
  totalQuestions: number;
  recommendedPathway: "level_1" | "level_2";
  feedback: DiagnosticFeedbackItem[];
  nextUrl: string;
}

export interface QuizFeedbackItem {
  id: string;
  selectedOptionId: string;
  correctOptionId: string;
  isCorrect: boolean;
  explanation: string;
}

export interface QuizGradeResult {
  found: boolean;
  missingCount: number;
  score: number;
  totalQuestions: number;
  passed: boolean;
  feedback: QuizFeedbackItem[];
}

export interface CapstoneFeedbackItem {
  id: string;
  clauseRef: string;
  isTrap: boolean;
  wasSelected: boolean;
  explanation: string;
}

export interface CapstoneGradeResult {
  uniqueSelected: string[];
  correctCount: number;
  passed: boolean;
  feedback: CapstoneFeedbackItem[];
}

export const DEFAULT_GUEST_USER: SessionUser = {
  id: "guest",
  fullName: "Learner",
  email: "",
  primaryDiscipline: "town-planning",
  pathwayLevel: "unplaced",
  createdAt: "1970-01-01T00:00:00.000Z",
};

export function generateRandomHex(byteLength = 3): string {
  if (typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.getRandomValues === "function") {
    const bytes = new Uint8Array(byteLength);
    globalThis.crypto.getRandomValues(bytes);
    return Array.from(bytes)
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();
  }
  let out = "";
  for (let i = 0; i < byteLength * 2; i += 1) {
    out += Math.floor(Math.random() * 16)
      .toString(16)
      .toUpperCase();
  }
  return out;
}

export function generateClientUuid(): string {
  if (typeof globalThis.crypto !== "undefined" && typeof globalThis.crypto.randomUUID === "function") {
    return globalThis.crypto.randomUUID();
  }
  return `acad-${Date.now()}-${generateRandomHex(4).toLowerCase()}`;
}

export function generateCertificateCode(
  disciplineCode: string,
  badgeTier: BadgeTier,
  randomSuffix?: string
): string {
  const tierCode = badgeTier === "practice_champion" ? "CHM" : "PRC";
  const suffix = (randomSuffix ?? generateRandomHex(3)).toUpperCase();
  return `ACAD-${disciplineCode}-${tierCode}-${suffix}`;
}

export function gradeDiagnostic(answers: Record<string, string>): DiagnosticGradeResult {
  const missingIds = DIAGNOSTIC_QUESTIONS.filter((q) => !answers[q.id]).map((q) => q.id);

  let score = 0;
  const feedback: DiagnosticFeedbackItem[] = DIAGNOSTIC_QUESTIONS.map((q) => {
    const selected = answers[q.id] ?? "";
    const isCorrect = selected === q.correctOptionId;
    if (isCorrect) score += 1;
    return {
      id: q.id,
      selectedOptionId: selected,
      correctOptionId: q.correctOptionId,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const recommendedPathway: "level_1" | "level_2" =
    score === DIAGNOSTIC_QUESTIONS.length ? "level_2" : "level_1";

  return {
    missingIds,
    score,
    totalQuestions: DIAGNOSTIC_QUESTIONS.length,
    recommendedPathway,
    feedback,
    nextUrl:
      recommendedPathway === "level_2"
        ? "/learn/p1-l1-property-failure-modes"
        : "/learn/m0-l1-mechanics-context-windows",
  };
}

export function gradeQuiz(
  assessmentSlug: string,
  answers: Record<string, string>
): QuizGradeResult {
  const lesson = getLessonBySlug(assessmentSlug);
  if (!lesson || lesson.scenarioQuestions.length === 0) {
    return {
      found: false,
      missingCount: 0,
      score: 0,
      totalQuestions: 0,
      passed: false,
      feedback: [],
    };
  }

  const missingCount = lesson.scenarioQuestions.filter((q) => !answers[q.id]).length;
  let score = 0;
  const feedback: QuizFeedbackItem[] = lesson.scenarioQuestions.map((q) => {
    const selected = answers[q.id] ?? "";
    const isCorrect = selected === q.correctOptionId;
    if (isCorrect) score += 1;
    return {
      id: q.id,
      selectedOptionId: selected,
      correctOptionId: q.correctOptionId,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const totalQuestions = lesson.scenarioQuestions.length;
  const passThreshold = totalQuestions >= 3 ? 2 : totalQuestions;
  const passed = missingCount === 0 && score >= passThreshold;

  return {
    found: true,
    missingCount,
    score,
    totalQuestions,
    passed,
    feedback,
  };
}

export function gradeCapstone(
  disciplineSlug: DisciplineSlug,
  selectedTrapIds: string[]
): CapstoneGradeResult {
  const exam = getCapstoneExam(disciplineSlug);
  const validIds = new Set(exam.statements.map((s) => s.id));
  const uniqueSelected = Array.from(new Set(selectedTrapIds)).filter((id) => validIds.has(id));
  const selectedSet = new Set(uniqueSelected);
  const trueTrapIds = exam.statements.filter((s) => s.isTrap).map((s) => s.id);
  const correctCount = trueTrapIds.filter((id) => selectedSet.has(id)).length;
  const passed = uniqueSelected.length === 3 && correctCount === 3;

  const feedback: CapstoneFeedbackItem[] = exam.statements.map((s) => ({
    id: s.id,
    clauseRef: s.clauseRef,
    isTrap: s.isTrap,
    wasSelected: selectedSet.has(s.id),
    explanation: s.explanation,
  }));

  return {
    uniqueSelected,
    correctCount,
    passed,
    feedback,
  };
}

export function computeCertificateMetadata(params: {
  badgeTier: BadgeTier;
  disciplineSlug: DisciplineSlug;
  diagnostic: DiagnosticRecord | null;
}): {
  discipline: DisciplineInfo;
  cpdHours: number;
  pathwayLabel: string;
  tierCode: "PRC" | "CHM";
} {
  const discipline = getDisciplineInfo(params.disciplineSlug);
  const fastTracked = params.diagnostic?.recommendedPathway === "level_2";
  const cpdHours =
    params.badgeTier === "practice_champion"
      ? fastTracked
        ? 5.5
        : 6.0
      : fastTracked
        ? 4.0
        : 4.5;

  const pathwayLabel =
    params.badgeTier === "practice_champion"
      ? "Level 3 Practice Champion"
      : fastTracked
        ? "Level 2 Fast-Track Practitioner"
        : "Level 1 Foundations & Practitioner";

  const tierCode = params.badgeTier === "practice_champion" ? "CHM" : "PRC";

  return {
    discipline,
    cpdHours,
    pathwayLabel,
    tierCode,
  };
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
    practitionerMissing.push("Complete the 5-question placement diagnostic");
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

export function buildLearnerProgressSummary(params: {
  user: SessionUser;
  diagnostic: DiagnosticRecord | null;
  completedLessonSlugs: string[];
  quizzes: Record<string, QuizRecord>;
  capstones: Record<string, CapstoneRecord>;
  reliabilityLogsCount: number;
  certificates: CertificateRecord[];
  overrideDiscipline?: DisciplineSlug;
}): LearnerProgressSummary {
  const {
    user,
    diagnostic,
    completedLessonSlugs,
    quizzes,
    capstones,
    reliabilityLogsCount,
    certificates,
    overrideDiscipline,
  } = params;

  const activeDiscipline = overrideDiscipline ?? user.primaryDiscipline;
  const completedSet = new Set(completedLessonSlugs);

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
  let activePathwayLabel = "Placement diagnostic pending";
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

  // Compute completion percentage along learner's active pathway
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
          ? "Passed all 5 placement diagnostic questions."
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
  let nextRecommendedLabel = "Take 5-question placement diagnostic";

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
      label: "Complete Part 3 Capstone & Reliability Decision",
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
      nextRecommendedLabel = "Open AI toolkit and CPD certificates";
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

export function buildDefaultGuestSummary(): LearnerProgressSummary {
  return buildLearnerProgressSummary({
    user: DEFAULT_GUEST_USER,
    diagnostic: null,
    completedLessonSlugs: [],
    quizzes: {},
    capstones: {},
    reliabilityLogsCount: 0,
    certificates: [],
  });
}
