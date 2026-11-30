export type DisciplineSlug =
  | "town-planning"
  | "architecture-interiors"
  | "engineering-esd"
  | "quantity-surveying"
  | "acquisitions-feasibility"
  | "construction-site"
  | "marketing-leasing-asset";

export type CurriculumPart = "module-0" | "part-1" | "part-2" | "part-3" | "part-4";

export type LabLevel = "Foundational" | "Intermediate" | "Advanced" | "Core" | "Mastery";

export type PathwayLevel = "unplaced" | "level_1" | "level_2" | "level_3";

export type BadgeTier = "practitioner" | "practice_champion";

export interface DisciplineInfo {
  slug: DisciplineSlug;
  name: string;
  shortName: string;
  code: string;
  summary: string;
  audience: string;
  standardsRef: string;
  progressionLine: string;
  capstoneTitle: string;
}

export interface ReadingSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
  callout?: {
    title: string;
    body: string;
    tone: "info" | "warning" | "guardrail";
  };
  table?: {
    headers: string[];
    rows: string[][];
  };
}

export interface SampleArtefact {
  filename: string;
  title: string;
  format: "CSV" | "Markdown";
  description: string;
  redactionNote: string;
  preview: string;
}

export interface PromptComparison {
  id: string;
  title: string;
  disciplineSlug: DisciplineSlug | "shared";
  lessonSlug: string;
  weakPrompt: string;
  weakReason: string;
  structuredPrompt: string;
  whyItWorks: string[];
}

export interface RedFlagItem {
  trapTitle: string;
  aiFailureMode: string;
  humanVerificationStep: string;
}

export interface ScenarioQuestion {
  id: string;
  prompt: string;
  options: {
    id: string;
    label: string;
  }[];
  correctOptionId: string;
  explanation: string;
}

export interface Lesson {
  slug: string;
  part: CurriculumPart;
  disciplineSlug?: DisciplineSlug;
  order: number;
  code: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  level: LabLevel;
  objectives: string[];
  sections: ReadingSection[];
  showHumanSignOffNotice: boolean;
  sampleArtefact?: SampleArtefact;
  secondarySampleArtefact?: SampleArtefact;
  promptComparison?: PromptComparison;
  redFlagAudit?: RedFlagItem[];
  scenarioQuestions: ScenarioQuestion[];
}

export interface DiagnosticQuestion {
  id: string;
  number: number;
  topic: string;
  prompt: string;
  options: {
    id: string;
    label: string;
  }[];
  correctOptionId: string;
  explanation: string;
}

export interface CapstoneStatement {
  id: string;
  clauseRef: string;
  text: string;
  isTrap: boolean;
  explanation: string;
}

export interface CapstoneExam {
  disciplineSlug: DisciplineSlug;
  title: string;
  scenarioContext: string;
  aiDraftHeader: string;
  statements: CapstoneStatement[];
}

export interface SessionUser {
  id: string;
  fullName: string;
  email: string;
  primaryDiscipline: DisciplineSlug;
  pathwayLevel: PathwayLevel;
  createdAt: string;
}

export interface DiagnosticRecord {
  score: number;
  recommendedPathway: "level_1" | "level_2";
  answers: Record<string, string>;
  completedAt: string;
}

export interface QuizRecord {
  assessmentSlug: string;
  score: number;
  totalQuestions: number;
  passed: boolean;
  answers: Record<string, string>;
  submittedAt: string;
}

export interface CapstoneRecord {
  disciplineSlug: DisciplineSlug;
  selectedTrapIds: string[];
  correctCount: number;
  passed: boolean;
  reflectionSummary: string;
  submittedAt: string;
}

export interface ReliabilityLogRecord {
  id: string;
  projectReference: string;
  disciplineSlug: DisciplineSlug;
  aiToolUsed: string;
  taskSummary: string;
  dipSampleChecks: string;
  humanSignOffNotes: string;
  confidenceRating: "low" | "moderate" | "high";
  createdAt: string;
}

export interface CertificateRecord {
  id: string;
  certificateCode: string;
  learnerName: string;
  disciplineSlug: DisciplineSlug;
  disciplineLabel: string;
  badgeTier: BadgeTier;
  cpdHours: number;
  pathwayLabel: string;
  issuedAt: string;
}

export interface CertificateEligibility {
  practitionerEligible: boolean;
  practitionerMissing: string[];
  practiceChampionEligible: boolean;
  practiceChampionMissing: string[];
}

export interface LearnerProgressSummary {
  user: SessionUser;
  diagnostic: DiagnosticRecord | null;
  completedLessonSlugs: string[];
  quizzes: Record<string, QuizRecord>;
  capstones: Record<string, CapstoneRecord>;
  reliabilityLogsCount: number;
  certificates: CertificateRecord[];
  eligibility: CertificateEligibility;
  activePathwayLabel: string;
  activePathwayHours: string;
  completionPercent: number;
  earnedBadges: {
    id: string;
    label: string;
    description: string;
    earned: boolean;
  }[];
  nextRecommendedHref: string;
  nextRecommendedLabel: string;
}
