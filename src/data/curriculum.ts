import { MODULE_0_LESSONS, PART_1_LESSONS } from "@/data/core-curriculum";
import { SPECIALIST_TRACKS_PART_1 } from "@/data/specialist-tracks-part1";
import { SPECIALIST_TRACKS_PART_2 } from "@/data/specialist-tracks-part2";
import {
  CAPSTONE_EXAMS,
  PART_3_HANDOVER_LESSON,
  PART_4_LESSONS,
} from "@/data/part3-and-part4";
import type {
  CapstoneExam,
  DisciplineSlug,
  Lesson,
  PromptComparison,
} from "@/data/types";

export const ALL_SPECIALIST_LABS: Lesson[] = [
  ...SPECIALIST_TRACKS_PART_1,
  ...SPECIALIST_TRACKS_PART_2,
];

export const ALL_LESSONS: Lesson[] = [
  ...MODULE_0_LESSONS,
  ...PART_1_LESSONS,
  ...ALL_SPECIALIST_LABS,
  PART_3_HANDOVER_LESSON,
  ...PART_4_LESSONS,
];

const LESSON_BY_SLUG: Record<string, Lesson> = ALL_LESSONS.reduce(
  (acc, lesson) => {
    acc[lesson.slug] = lesson;
    return acc;
  },
  {} as Record<string, Lesson>
);

export function getLessonBySlug(slug: string): Lesson | null {
  return LESSON_BY_SLUG[slug] ?? null;
}

export function getLabsForDiscipline(disciplineSlug: DisciplineSlug): Lesson[] {
  return ALL_SPECIALIST_LABS.filter((l) => l.disciplineSlug === disciplineSlug).sort(
    (a, b) => a.order - b.order
  );
}

export function getOrderedCurriculumForDiscipline(disciplineSlug: DisciplineSlug): Lesson[] {
  return [
    ...MODULE_0_LESSONS,
    ...PART_1_LESSONS,
    ...getLabsForDiscipline(disciplineSlug),
    PART_3_HANDOVER_LESSON,
    ...PART_4_LESSONS,
  ];
}

export function getAdjacentLessons(
  currentSlug: string,
  disciplineSlug: DisciplineSlug
): { prev: Lesson | null; next: Lesson | null } {
  const ordered = getOrderedCurriculumForDiscipline(disciplineSlug);
  const idx = ordered.findIndex((item) => item.slug === currentSlug);
  if (idx === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: idx > 0 ? ordered[idx - 1] : null,
    next: idx < ordered.length - 1 ? ordered[idx + 1] : null,
  };
}

export function getCapstoneExam(disciplineSlug: DisciplineSlug): CapstoneExam {
  return CAPSTONE_EXAMS[disciplineSlug];
}

export function getAllPromptCards(): (PromptComparison & {
  lessonTitle: string;
  lessonCode: string;
  part: Lesson["part"];
})[] {
  return ALL_LESSONS.filter((l) => l.promptComparison).map((l) => ({
    ...l.promptComparison!,
    lessonTitle: l.title,
    lessonCode: l.code,
    part: l.part,
  }));
}

export function getAllSampleFilenames(): string[] {
  const names: string[] = [];
  for (const lesson of ALL_LESSONS) {
    if (lesson.sampleArtefact) names.push(lesson.sampleArtefact.filename);
    if (lesson.secondarySampleArtefact) names.push(lesson.secondarySampleArtefact.filename);
  }
  return names;
}
