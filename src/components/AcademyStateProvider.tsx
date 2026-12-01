"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import { getLessonBySlug } from "@/data/curriculum";
import { emitActivity } from "@/lib/activity";
import {
  buildLearnerProgressSummary,
  computeCertificateMetadata,
  DEFAULT_GUEST_USER,
  evaluateEligibility,
  generateCertificateCode,
  generateClientUuid,
  gradeCapstone,
  gradeDiagnostic,
  gradeQuiz,
  type CapstoneFeedbackItem,
  type DiagnosticFeedbackItem,
  type QuizFeedbackItem,
} from "@/lib/progress-core";
import {
  capstoneSubmitSchema,
  formatZodErrors,
  profileUpdateSchema,
  reliabilityLogSchema,
  VALID_DISCIPLINE_SLUGS,
} from "@/lib/validation";
import type { OptionalPageState } from "@/lib/page-auth";
import type {
  BadgeTier,
  CapstoneRecord,
  CertificateRecord,
  DiagnosticRecord,
  DisciplineSlug,
  LearnerProgressSummary,
  QuizRecord,
  ReliabilityLogRecord,
  SessionUser,
} from "@/data/types";

export const GUEST_STORAGE_KEY = "academy_lab_state_v1";

interface GuestCompletedLesson {
  lessonSlug: string;
  disciplineSlug: DisciplineSlug;
  clientRequestId: string;
  completedAt: string;
}

interface GuestDiagnosticRecord extends DiagnosticRecord {
  clientRequestId: string;
}

interface GuestQuizRecord extends QuizRecord {
  clientRequestId: string;
}

interface GuestCapstoneRecord extends CapstoneRecord {
  clientRequestId: string;
}

interface GuestReliabilityLog extends ReliabilityLogRecord {
  clientRequestId: string;
}

interface GuestCertificateRecord extends CertificateRecord {
  clientRequestId: string;
}

interface GuestAcademyState {
  version: 1;
  learnerName: string;
  primaryDiscipline: DisciplineSlug;
  disciplineChosen: boolean;
  diagnostic: GuestDiagnosticRecord | null;
  completedLessons: Record<string, GuestCompletedLesson>;
  quizzes: Record<string, GuestQuizRecord>;
  capstones: Record<string, GuestCapstoneRecord>;
  reliabilityLogs: GuestReliabilityLog[];
  certificates: GuestCertificateRecord[];
  processedRequestIds: string[];
}

function createEmptyGuestState(): GuestAcademyState {
  return {
    version: 1,
    learnerName: "Learner",
    primaryDiscipline: "town-planning",
    disciplineChosen: false,
    diagnostic: null,
    completedLessons: {},
    quizzes: {},
    capstones: {},
    reliabilityLogs: [],
    certificates: [],
    processedRequestIds: [],
  };
}

const SERVER_GUEST_SNAPSHOT: GuestAcademyState = createEmptyGuestState();

function isValidDiscipline(value: unknown): value is DisciplineSlug {
  return typeof value === "string" && (VALID_DISCIPLINE_SLUGS as readonly string[]).includes(value);
}

function parseStoredGuestState(raw: string | null): GuestAcademyState {
  if (!raw) return createEmptyGuestState();
  try {
    const parsed = JSON.parse(raw) as Partial<GuestAcademyState>;
    if (!parsed || typeof parsed !== "object") return createEmptyGuestState();

    const base = createEmptyGuestState();
    return {
      version: 1,
      learnerName:
        typeof parsed.learnerName === "string" && parsed.learnerName.trim().length >= 2
          ? parsed.learnerName.trim().slice(0, 100)
          : base.learnerName,
      primaryDiscipline: isValidDiscipline(parsed.primaryDiscipline)
        ? parsed.primaryDiscipline
        : base.primaryDiscipline,
      disciplineChosen: Boolean(parsed.disciplineChosen),
      diagnostic:
        parsed.diagnostic && typeof parsed.diagnostic === "object"
          ? (parsed.diagnostic as GuestDiagnosticRecord)
          : null,
      completedLessons:
        parsed.completedLessons && typeof parsed.completedLessons === "object"
          ? (parsed.completedLessons as Record<string, GuestCompletedLesson>)
          : {},
      quizzes:
        parsed.quizzes && typeof parsed.quizzes === "object"
          ? (parsed.quizzes as Record<string, GuestQuizRecord>)
          : {},
      capstones:
        parsed.capstones && typeof parsed.capstones === "object"
          ? (parsed.capstones as Record<string, GuestCapstoneRecord>)
          : {},
      reliabilityLogs: Array.isArray(parsed.reliabilityLogs)
        ? (parsed.reliabilityLogs as GuestReliabilityLog[])
        : [],
      certificates: Array.isArray(parsed.certificates)
        ? (parsed.certificates as GuestCertificateRecord[])
        : [],
      processedRequestIds: Array.isArray(parsed.processedRequestIds)
        ? parsed.processedRequestIds.filter((id): id is string => typeof id === "string").slice(-200)
        : [],
    };
  } catch {
    return createEmptyGuestState();
  }
}

// External browser localStorage store (React 19 useSyncExternalStore — zero effects, zero hydration mismatch)
let cachedClientRaw: string | null | undefined = undefined;
let cachedClientSnapshot: GuestAcademyState = SERVER_GUEST_SNAPSHOT;
const storeListeners = new Set<() => void>();

function notifyGuestListeners(): void {
  for (const listener of storeListeners) {
    listener();
  }
}

function getClientGuestSnapshot(): GuestAcademyState {
  if (typeof window === "undefined") return SERVER_GUEST_SNAPSHOT;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
  } catch {
    return cachedClientSnapshot;
  }
  if (raw !== cachedClientRaw) {
    cachedClientRaw = raw;
    cachedClientSnapshot = parseStoredGuestState(raw);
  }
  return cachedClientSnapshot;
}

function getServerGuestSnapshot(): GuestAcademyState {
  return SERVER_GUEST_SNAPSHOT;
}

function subscribeGuestStore(listener: () => void): () => void {
  storeListeners.add(listener);
  if (typeof window === "undefined") {
    return () => {
      storeListeners.delete(listener);
    };
  }
  const onStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === GUEST_STORAGE_KEY) {
      cachedClientRaw = undefined;
      listener();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    storeListeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function mutateGuestStore(updater: (prev: GuestAcademyState) => GuestAcademyState): GuestAcademyState {
  const prev = getClientGuestSnapshot();
  const next = updater(prev);
  const serialized = JSON.stringify(next);
  cachedClientRaw = serialized;
  cachedClientSnapshot = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(GUEST_STORAGE_KEY, serialized);
    } catch {
      // Ignore quota or private-browsing restrictions
    }
  }
  notifyGuestListeners();
  return next;
}

function clearGuestStore(): void {
  const empty = createEmptyGuestState();
  cachedClientRaw = null;
  cachedClientSnapshot = empty;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(GUEST_STORAGE_KEY);
    } catch {
      // Ignore restricted storage
    }
  }
  notifyGuestListeners();
}

const emptySubscribe = () => () => {};
function useIsHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function hasAnyGuestProgress(state: GuestAcademyState): boolean {
  return Boolean(
    state.diagnostic ||
      Object.keys(state.completedLessons).length > 0 ||
      Object.keys(state.quizzes).length > 0 ||
      Object.keys(state.capstones).length > 0 ||
      state.reliabilityLogs.length > 0 ||
      state.certificates.length > 0 ||
      state.disciplineChosen
  );
}

function buildGuestSummaryFromState(state: GuestAcademyState): LearnerProgressSummary {
  const user: SessionUser = {
    ...DEFAULT_GUEST_USER,
    fullName: state.learnerName,
    primaryDiscipline: state.primaryDiscipline,
    pathwayLevel: state.diagnostic ? state.diagnostic.recommendedPathway : "unplaced",
  };

  return buildLearnerProgressSummary({
    user,
    diagnostic: state.diagnostic,
    completedLessonSlugs: Object.keys(state.completedLessons),
    quizzes: state.quizzes,
    capstones: state.capstones,
    reliabilityLogsCount: state.reliabilityLogs.length,
    certificates: state.certificates,
  });
}

export interface SaveReliabilityLogInput {
  projectReference: string;
  disciplineSlug: DisciplineSlug;
  aiToolUsed: string;
  taskSummary: string;
  dipSampleChecks: string;
  humanSignOffNotes: string;
  confidenceRating: "low" | "moderate" | "high";
  clientRequestId: string;
}

export interface AcademyStateContextValue {
  mode: "guest" | "authenticated";
  hydrated: boolean;
  cloudConfigured: boolean;
  cloudNotice: string | null;
  summary: LearnerProgressSummary;
  logs: ReliabilityLogRecord[];
  hasLocalGuestData: boolean;
  authModalOpen: boolean;
  authModalInitialMode: "login" | "register";
  openAuthModal: (initialMode?: "login" | "register") => void;
  closeAuthModal: () => void;
  setDiscipline: (slug: DisciplineSlug) => Promise<{ ok: boolean; error?: string }>;
  updateLearnerName: (fullName: string) => Promise<{ ok: boolean; error?: string }>;
  submitDiagnostic: (
    answers: Record<string, string>,
    clientRequestId: string
  ) => Promise<
    | {
        ok: true;
        score: number;
        totalQuestions: number;
        recommendedPathway: "level_1" | "level_2";
        feedback: DiagnosticFeedbackItem[];
        nextUrl: string;
        deduplicated: boolean;
      }
    | { ok: false; error: string; retryable?: boolean; fieldErrors?: Record<string, string> }
  >;
  markLessonComplete: (
    lessonSlug: string,
    disciplineSlug: DisciplineSlug,
    clientRequestId: string
  ) => Promise<
    { ok: true; deduplicated: boolean } | { ok: false; error: string; retryable?: boolean }
  >;
  submitQuiz: (
    assessmentSlug: string,
    answers: Record<string, string>,
    clientRequestId: string
  ) => Promise<
    | {
        ok: true;
        score: number;
        totalQuestions: number;
        passed: boolean;
        feedback: QuizFeedbackItem[];
        deduplicated: boolean;
      }
    | { ok: false; error: string; retryable?: boolean; fieldErrors?: Record<string, string> }
  >;
  submitCapstone: (
    disciplineSlug: DisciplineSlug,
    selectedTrapIds: string[],
    reflectionSummary: string,
    clientRequestId: string
  ) => Promise<
    | {
        ok: true;
        correctCount: number;
        passed: boolean;
        feedback: CapstoneFeedbackItem[];
        deduplicated: boolean;
      }
    | { ok: false; error: string; retryable?: boolean; fieldErrors?: Record<string, string> }
  >;
  saveReliabilityLog: (
    payload: SaveReliabilityLogInput
  ) => Promise<
    | { ok: true; log: ReliabilityLogRecord; deduplicated: boolean }
    | { ok: false; error: string; retryable?: boolean; fieldErrors?: Record<string, string> }
  >;
  deleteReliabilityLog: (
    id: string
  ) => Promise<{ ok: true } | { ok: false; error: string; retryable?: boolean }>;
  issueCertificate: (
    badgeTier: BadgeTier,
    disciplineSlug: DisciplineSlug,
    clientRequestId: string
  ) => Promise<
    | { ok: true; certificate: CertificateRecord; deduplicated: boolean }
    | { ok: false; error: string; retryable?: boolean; missingRequirements?: string[] }
  >;
  syncGuestProgressToCloud: () => Promise<{ ok: boolean; error?: string; syncedAny?: boolean }>;
  signOut: () => Promise<void>;
  getLocalCertificateById: (id: string) => CertificateRecord | null;
}

interface RootUiModalValue {
  authModalOpen: boolean;
  authModalInitialMode: "login" | "register";
  openAuthModal: (initialMode?: "login" | "register") => void;
  closeAuthModal: () => void;
}

const RootUiModalContext = createContext<RootUiModalValue | null>(null);
const AcademyStateContext = createContext<AcademyStateContextValue | null>(null);

/**
 * Mounted once in RootLayout to keep Cloud Sync modal UI state across client route changes.
 */
export function AcademyStateProvider({ children }: { children: ReactNode }) {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalInitialMode, setAuthModalInitialMode] = useState<"login" | "register">("register");

  const openAuthModal = useCallback((initialMode: "login" | "register" = "register") => {
    setAuthModalInitialMode(initialMode);
    setAuthModalOpen(true);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalOpen(false);
  }, []);

  const value = useMemo<RootUiModalValue>(
    () => ({
      authModalOpen,
      authModalInitialMode,
      openAuthModal,
      closeAuthModal,
    }),
    [authModalOpen, authModalInitialMode, openAuthModal, closeAuthModal]
  );

  return <RootUiModalContext.Provider value={value}>{children}</RootUiModalContext.Provider>;
}

interface AuthOptimisticOverride {
  base: OptionalPageState;
  summary?: LearnerProgressSummary;
  logs?: ReliabilityLogRecord[];
}

/**
 * Mounted inside AppShell to bridge Server Component OptionalPageState with
 * the browser's external localStorage guest store or authenticated Postgres session.
 */
export function AcademyServerBridge({
  initialState,
  children,
}: {
  initialState: OptionalPageState;
  children: ReactNode;
}) {
  const router = useRouter();
  const modalCtx = useContext(RootUiModalContext);
  if (!modalCtx) {
    throw new Error("AcademyServerBridge must be rendered inside AcademyStateProvider.");
  }

  const { authModalOpen, authModalInitialMode, openAuthModal, closeAuthModal } = modalCtx;

  const guestState = useSyncExternalStore(
    subscribeGuestStore,
    getClientGuestSnapshot,
    getServerGuestSnapshot
  );
  const hydrated = useIsHydrated();
  const isAuth = initialState.mode === "authenticated";

  const [optimistic, setOptimistic] = useState<AuthOptimisticOverride | null>(null);

  const authSummary =
    optimistic?.base === initialState && optimistic.summary
      ? optimistic.summary
      : initialState.summary;
  const authLogs =
    optimistic?.base === initialState && optimistic.logs ? optimistic.logs : initialState.logs;

  const guestSummary = useMemo(
    () => (hydrated ? buildGuestSummaryFromState(guestState) : initialState.summary),
    [hydrated, guestState, initialState.summary]
  );

  const summary = isAuth ? authSummary : guestSummary;
  const logs = useMemo(
    () => (isAuth ? authLogs : hydrated ? guestState.reliabilityLogs : []),
    [isAuth, authLogs, hydrated, guestState.reliabilityLogs]
  );
  const hasLocalGuestData = hydrated && hasAnyGuestProgress(guestState);

  const setDiscipline = useCallback(
    async (slug: DisciplineSlug): Promise<{ ok: boolean; error?: string }> => {
      if (!isAuth) {
        mutateGuestStore((prev) => ({
          ...prev,
          primaryDiscipline: slug,
          disciplineChosen: true,
        }));
        emitActivity("track_selected", slug, { discipline: slug });
        return { ok: true };
      }

      try {
        const res = await fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ primaryDiscipline: slug }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false,
            error: data.error || "Could not switch your active discipline right now. Please retry.",
          };
        }
        const nextSummary = buildLearnerProgressSummary({
          user: { ...authSummary.user, primaryDiscipline: slug },
          diagnostic: authSummary.diagnostic,
          completedLessonSlugs: authSummary.completedLessonSlugs,
          quizzes: authSummary.quizzes,
          capstones: authSummary.capstones,
          reliabilityLogsCount: authSummary.reliabilityLogsCount,
          certificates: authSummary.certificates,
        });
        setOptimistic({ base: initialState, summary: nextSummary, logs: authLogs });
        emitActivity("track_selected", slug, { discipline: slug });
        router.refresh();
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: "Connection interrupted while switching discipline. Please retry.",
        };
      }
    },
    [isAuth, authSummary, authLogs, initialState, router]
  );

  const updateLearnerName = useCallback(
    async (fullName: string): Promise<{ ok: boolean; error?: string }> => {
      const parsed = profileUpdateSchema.safeParse({ fullName });
      if (!parsed.success) {
        return { ok: false, error: formatZodErrors(parsed.error).message };
      }
      const cleaned = parsed.data.fullName ?? "Learner";

      if (!isAuth) {
        mutateGuestStore((prev) => ({
          ...prev,
          learnerName: cleaned,
        }));
        return { ok: true };
      }

      try {
        const res = await fetch("/api/profile", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fullName: cleaned }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false,
            error: data.error || "Could not update your learner name right now. Please retry.",
          };
        }
        setOptimistic({
          base: initialState,
          summary: {
            ...authSummary,
            user: { ...authSummary.user, fullName: cleaned },
          },
          logs: authLogs,
        });
        router.refresh();
        return { ok: true };
      } catch {
        return {
          ok: false,
          error: "Connection interrupted while saving your name. Please retry.",
        };
      }
    },
    [isAuth, authSummary, authLogs, initialState, router]
  );

  const submitDiagnostic = useCallback(
    async (answers: Record<string, string>, clientRequestId: string) => {
      const graded = gradeDiagnostic(answers);
      if (graded.missingIds.length > 0) {
        return {
          ok: false as const,
          error: `Please answer all 5 placement questions before submitting (${graded.missingIds.length} remaining).`,
          fieldErrors: {
            answers: `Please complete all 5 questions (${graded.missingIds.length} unanswered).`,
          },
        };
      }

      if (!isAuth) {
        const current = getClientGuestSnapshot();
        if (
          current.diagnostic?.clientRequestId === clientRequestId ||
          current.processedRequestIds.includes(clientRequestId)
        ) {
          const prev = current.diagnostic;
          return {
            ok: true as const,
            score: prev?.score ?? graded.score,
            totalQuestions: graded.totalQuestions,
            recommendedPathway: prev?.recommendedPathway ?? graded.recommendedPathway,
            feedback: graded.feedback,
            nextUrl:
              (prev?.recommendedPathway ?? graded.recommendedPathway) === "level_2"
                ? "/learn/p1-l1-property-failure-modes"
                : "/learn/m0-l1-mechanics-context-windows",
            deduplicated: true,
          };
        }

        mutateGuestStore((prev) => ({
          ...prev,
          diagnostic: {
            score: graded.score,
            recommendedPathway: graded.recommendedPathway,
            answers: { ...answers },
            completedAt: new Date().toISOString(),
            clientRequestId,
          },
          processedRequestIds: [...prev.processedRequestIds.slice(-199), clientRequestId],
        }));

        emitActivity("diagnostic_completed", graded.recommendedPathway, {
          level: graded.recommendedPathway === "level_2" ? 2 : 1,
          score: graded.score,
        });

        return {
          ok: true as const,
          score: graded.score,
          totalQuestions: graded.totalQuestions,
          recommendedPathway: graded.recommendedPathway,
          feedback: graded.feedback,
          nextUrl: graded.nextUrl,
          deduplicated: false,
        };
      }

      try {
        const res = await fetch("/api/diagnostic", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ answers, clientRequestId }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false as const,
            error:
              data.error ||
              "Could not save your placement check right now. Your selected answers are still on screen.",
            retryable: res.status >= 500 || Boolean(data.retryable),
            fieldErrors: data.fieldErrors,
          };
        }
        const recommendedPathway = data.recommendedPathway as "level_1" | "level_2";
        if (!data.deduplicated) {
          emitActivity("diagnostic_completed", recommendedPathway, {
            level: recommendedPathway === "level_2" ? 2 : 1,
            score: Number(data.score),
          });
        }
        router.refresh();
        return {
          ok: true as const,
          score: data.score as number,
          totalQuestions: data.totalQuestions as number,
          recommendedPathway,
          feedback: data.feedback as DiagnosticFeedbackItem[],
          nextUrl: data.nextUrl as string,
          deduplicated: Boolean(data.deduplicated),
        };
      } catch {
        return {
          ok: false as const,
          error:
            "Unable to reach the cloud server. Your selected answers remain on screen—please retry.",
          retryable: true,
        };
      }
    },
    [isAuth, router]
  );

  const markLessonComplete = useCallback(
    async (lessonSlug: string, disciplineSlug: DisciplineSlug, clientRequestId: string) => {
      const lesson = getLessonBySlug(lessonSlug);
      if (!lesson) {
        return { ok: false as const, error: "We could not find that lesson in the curriculum." };
      }

      if (!isAuth) {
        const current = getClientGuestSnapshot();
        if (current.completedLessons[lesson.slug]) {
          return { ok: true as const, deduplicated: true };
        }
        mutateGuestStore((prev) => ({
          ...prev,
          completedLessons: {
            ...prev.completedLessons,
            [lesson.slug]: {
              lessonSlug: lesson.slug,
              disciplineSlug: lesson.disciplineSlug ?? disciplineSlug,
              clientRequestId,
              completedAt: new Date().toISOString(),
            },
          },
          processedRequestIds: [...prev.processedRequestIds.slice(-199), clientRequestId],
        }));
        emitActivity("lesson_completed", lesson.code, {
          part: lesson.part,
          discipline: lesson.disciplineSlug ?? disciplineSlug,
        });
        return { ok: true as const, deduplicated: false };
      }

      try {
        const res = await fetch("/api/progress/lesson", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            lessonSlug: lesson.slug,
            disciplineSlug: lesson.disciplineSlug ?? disciplineSlug,
            clientRequestId,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false as const,
            error: data.error || "Could not mark this lesson complete right now. Please retry.",
            retryable: res.status >= 500 || Boolean(data.retryable),
          };
        }
        if (!data.deduplicated) {
          emitActivity("lesson_completed", lesson.code, {
            part: lesson.part,
            discipline: lesson.disciplineSlug ?? disciplineSlug,
          });
        }
        router.refresh();
        return { ok: true as const, deduplicated: Boolean(data.deduplicated) };
      } catch {
        return {
          ok: false as const,
          error: "Network interruption while saving completion. Please retry.",
          retryable: true,
        };
      }
    },
    [isAuth, router]
  );

  const submitQuiz = useCallback(
    async (
      assessmentSlug: string,
      answers: Record<string, string>,
      clientRequestId: string
    ) => {
      const graded = gradeQuiz(assessmentSlug, answers);
      if (!graded.found) {
        return { ok: false as const, error: "We could not find a scenario check for this lesson." };
      }
      if (graded.missingCount > 0) {
        return {
          ok: false as const,
          error: `Please select an answer for every scenario question before submitting (${graded.missingCount} remaining).`,
          fieldErrors: {
            answers: `Please answer all ${graded.totalQuestions} questions.`,
          },
        };
      }

      const lesson = getLessonBySlug(assessmentSlug);

      if (!isAuth) {
        const current = getClientGuestSnapshot();
        const existing = current.quizzes[assessmentSlug];
        if (existing && existing.clientRequestId === clientRequestId) {
          return {
            ok: true as const,
            score: existing.score,
            totalQuestions: existing.totalQuestions,
            passed: existing.passed,
            feedback: graded.feedback,
            deduplicated: true,
          };
        }

        const wasCompletedBefore = Boolean(current.completedLessons[assessmentSlug]);
        const nowIso = new Date().toISOString();
        mutateGuestStore((prev) => {
          const nextCompleted = { ...prev.completedLessons };
          if (graded.passed && !nextCompleted[assessmentSlug]) {
            nextCompleted[assessmentSlug] = {
              lessonSlug: assessmentSlug,
              disciplineSlug: lesson?.disciplineSlug ?? prev.primaryDiscipline,
              clientRequestId: `${clientRequestId}-complete`,
              completedAt: nowIso,
            };
          }
          return {
            ...prev,
            completedLessons: nextCompleted,
            quizzes: {
              ...prev.quizzes,
              [assessmentSlug]: {
                assessmentSlug,
                score: graded.score,
                totalQuestions: graded.totalQuestions,
                passed: graded.passed,
                answers: { ...answers },
                submittedAt: nowIso,
                clientRequestId,
              },
            },
            processedRequestIds: [...prev.processedRequestIds.slice(-199), clientRequestId],
          };
        });

        emitActivity("quiz_submitted", lesson?.code ?? assessmentSlug, {
          passed: graded.passed,
          score: graded.score,
          total: graded.totalQuestions,
        });
        if (graded.passed && !wasCompletedBefore && lesson) {
          emitActivity("lesson_completed", lesson.code, {
            part: lesson.part,
            discipline: lesson.disciplineSlug ?? current.primaryDiscipline,
          });
        }

        return {
          ok: true as const,
          score: graded.score,
          totalQuestions: graded.totalQuestions,
          passed: graded.passed,
          feedback: graded.feedback,
          deduplicated: false,
        };
      }

      try {
        const res = await fetch("/api/progress/quiz", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ assessmentSlug, answers, clientRequestId }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false as const,
            error:
              data.error ||
              "Could not save your scenario check right now. Your selected answers are preserved.",
            retryable: res.status >= 500 || Boolean(data.retryable),
            fieldErrors: data.fieldErrors,
          };
        }
        if (!data.deduplicated) {
          emitActivity("quiz_submitted", lesson?.code ?? assessmentSlug, {
            passed: Boolean(data.passed),
            score: Number(data.score),
            total: Number(data.totalQuestions),
          });
        }
        router.refresh();
        return {
          ok: true as const,
          score: data.score as number,
          totalQuestions: data.totalQuestions as number,
          passed: Boolean(data.passed),
          feedback: data.feedback as QuizFeedbackItem[],
          deduplicated: Boolean(data.deduplicated),
        };
      } catch {
        return {
          ok: false as const,
          error:
            "Unable to reach the cloud database. Your selected answers are still on screen—please retry.",
          retryable: true,
        };
      }
    },
    [isAuth, router]
  );

  const submitCapstone = useCallback(
    async (
      disciplineSlug: DisciplineSlug,
      selectedTrapIds: string[],
      reflectionSummary: string,
      clientRequestId: string
    ) => {
      const parsed = capstoneSubmitSchema.safeParse({
        disciplineSlug,
        selectedTrapIds,
        reflectionSummary,
        clientRequestId,
      });
      if (!parsed.success) {
        const formatted = formatZodErrors(parsed.error);
        return {
          ok: false as const,
          error: formatted.message,
          fieldErrors: formatted.fieldErrors,
        };
      }

      const graded = gradeCapstone(disciplineSlug, parsed.data.selectedTrapIds);
      if (graded.uniqueSelected.length !== 3) {
        return {
          ok: false as const,
          error: "Please select exactly 3 distinct statements that contain planted traps.",
          fieldErrors: { selectedTrapIds: "Please select exactly 3 distinct statements." },
        };
      }

      if (!isAuth) {
        const current = getClientGuestSnapshot();
        const existing = current.capstones[disciplineSlug];
        if (existing && existing.clientRequestId === clientRequestId) {
          return {
            ok: true as const,
            correctCount: existing.correctCount,
            passed: existing.passed,
            feedback: graded.feedback,
            deduplicated: true,
          };
        }

        mutateGuestStore((prev) => ({
          ...prev,
          capstones: {
            ...prev.capstones,
            [disciplineSlug]: {
              disciplineSlug,
              selectedTrapIds: graded.uniqueSelected,
              correctCount: graded.correctCount,
              passed: graded.passed,
              reflectionSummary: parsed.data.reflectionSummary,
              submittedAt: new Date().toISOString(),
              clientRequestId,
            },
          },
          processedRequestIds: [...prev.processedRequestIds.slice(-199), clientRequestId],
        }));

        emitActivity("capstone_submitted", disciplineSlug, {
          discipline: disciplineSlug,
          passed: graded.passed,
          correct: graded.correctCount,
        });

        return {
          ok: true as const,
          correctCount: graded.correctCount,
          passed: graded.passed,
          feedback: graded.feedback,
          deduplicated: false,
        };
      }

      try {
        const res = await fetch("/api/capstone", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            disciplineSlug,
            selectedTrapIds: graded.uniqueSelected,
            reflectionSummary: parsed.data.reflectionSummary,
            clientRequestId,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false as const,
            error: data.error || "Could not submit your Capstone Exam right now. Please retry.",
            retryable: res.status >= 500 || Boolean(data.retryable),
            fieldErrors: data.fieldErrors,
          };
        }
        if (!data.deduplicated) {
          emitActivity("capstone_submitted", disciplineSlug, {
            discipline: disciplineSlug,
            passed: Boolean(data.passed),
            correct: Number(data.correctCount),
          });
        }
        router.refresh();
        return {
          ok: true as const,
          correctCount: data.correctCount as number,
          passed: Boolean(data.passed),
          feedback: data.feedback as CapstoneFeedbackItem[],
          deduplicated: Boolean(data.deduplicated),
        };
      } catch {
        return {
          ok: false as const,
          error:
            "Unable to reach the cloud database. Your selected traps and notes are preserved—please retry.",
          retryable: true,
        };
      }
    },
    [isAuth, router]
  );

  const saveReliabilityLog = useCallback(
    async (payload: SaveReliabilityLogInput) => {
      const parsed = reliabilityLogSchema.safeParse(payload);
      if (!parsed.success) {
        const formatted = formatZodErrors(parsed.error);
        return {
          ok: false as const,
          error: formatted.message,
          fieldErrors: formatted.fieldErrors,
        };
      }

      if (!isAuth) {
        const current = getClientGuestSnapshot();
        const existing = current.reliabilityLogs.find(
          (l) => l.clientRequestId === parsed.data.clientRequestId
        );
        if (existing) {
          return { ok: true as const, log: existing, deduplicated: true };
        }

        const created: GuestReliabilityLog = {
          id: generateClientUuid(),
          projectReference: parsed.data.projectReference,
          disciplineSlug: parsed.data.disciplineSlug,
          aiToolUsed: parsed.data.aiToolUsed,
          taskSummary: parsed.data.taskSummary,
          dipSampleChecks: parsed.data.dipSampleChecks,
          humanSignOffNotes: parsed.data.humanSignOffNotes,
          confidenceRating: parsed.data.confidenceRating,
          createdAt: new Date().toISOString(),
          clientRequestId: parsed.data.clientRequestId,
        };

        mutateGuestStore((prev) => ({
          ...prev,
          reliabilityLogs: [created, ...prev.reliabilityLogs],
          processedRequestIds: [...prev.processedRequestIds.slice(-199), parsed.data.clientRequestId],
        }));

        emitActivity("reliability_log_saved", parsed.data.disciplineSlug, {
          discipline: parsed.data.disciplineSlug,
          confidence: parsed.data.confidenceRating,
        });

        return { ok: true as const, log: created, deduplicated: false };
      }

      try {
        const res = await fetch("/api/reliability-logs", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(parsed.data),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false as const,
            error: data.error || "Could not save your reliability log right now. Please retry.",
            retryable: res.status >= 500 || Boolean(data.retryable),
            fieldErrors: data.fieldErrors,
          };
        }
        if (data.log) {
          const nextLogs = authLogs.some((item) => item.id === data.log.id)
            ? authLogs
            : [data.log as ReliabilityLogRecord, ...authLogs];
          setOptimistic({ base: initialState, summary: authSummary, logs: nextLogs });
        }
        if (!data.deduplicated) {
          emitActivity("reliability_log_saved", parsed.data.disciplineSlug, {
            discipline: parsed.data.disciplineSlug,
            confidence: parsed.data.confidenceRating,
          });
        }
        router.refresh();
        return {
          ok: true as const,
          log: data.log as ReliabilityLogRecord,
          deduplicated: Boolean(data.deduplicated),
        };
      } catch {
        return {
          ok: false as const,
          error:
            "Unable to reach the cloud database. Everything you typed is still here—please retry.",
          retryable: true,
        };
      }
    },
    [isAuth, authLogs, authSummary, initialState, router]
  );

  const deleteReliabilityLog = useCallback(
    async (id: string) => {
      if (!isAuth) {
        mutateGuestStore((prev) => ({
          ...prev,
          reliabilityLogs: prev.reliabilityLogs.filter((item) => item.id !== id),
        }));
        return { ok: true as const };
      }

      try {
        const res = await fetch(`/api/reliability-logs/${encodeURIComponent(id)}`, {
          method: "DELETE",
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false as const,
            error: data.error || "Could not delete that reliability log right now. Please retry.",
            retryable: res.status >= 500 || Boolean(data.retryable),
          };
        }
        setOptimistic({
          base: initialState,
          summary: authSummary,
          logs: authLogs.filter((item) => item.id !== id),
        });
        router.refresh();
        return { ok: true as const };
      } catch {
        return {
          ok: false as const,
          error: "Unable to reach the cloud database while deleting your entry. Please retry.",
          retryable: true,
        };
      }
    },
    [isAuth, authLogs, authSummary, initialState, router]
  );

  const issueCertificate = useCallback(
    async (badgeTier: BadgeTier, disciplineSlug: DisciplineSlug, clientRequestId: string) => {
      if (!isAuth) {
        const current = getClientGuestSnapshot();
        const existing = current.certificates.find(
          (c) => c.badgeTier === badgeTier && c.disciplineSlug === disciplineSlug
        );
        if (existing) {
          return { ok: true as const, certificate: existing, deduplicated: true };
        }

        const elig = evaluateEligibility({
          disciplineSlug,
          diagnostic: current.diagnostic,
          completedLessonSlugs: new Set(Object.keys(current.completedLessons)),
          quizzes: current.quizzes,
          capstones: current.capstones,
          reliabilityLogsCount: current.reliabilityLogs.length,
        });

        if (badgeTier === "practitioner" && !elig.practitionerEligible) {
          return {
            ok: false as const,
            error:
              "Your CPD Practitioner Certificate is still locked. Complete the remaining milestones first.",
            missingRequirements: elig.practitionerMissing,
          };
        }

        if (badgeTier === "practice_champion" && !elig.practiceChampionEligible) {
          return {
            ok: false as const,
            error:
              "Your Practice Champion Badge is still locked. Complete all Practitioner steps and all 3 Part 4 modules first.",
            missingRequirements: elig.practiceChampionMissing,
          };
        }

        const { discipline, cpdHours, pathwayLabel } = computeCertificateMetadata({
          badgeTier,
          disciplineSlug,
          diagnostic: current.diagnostic,
        });

        const cert: GuestCertificateRecord = {
          id: generateClientUuid(),
          certificateCode: generateCertificateCode(discipline.code, badgeTier),
          learnerName: current.learnerName || "Learner",
          disciplineSlug,
          disciplineLabel: discipline.name,
          badgeTier,
          cpdHours,
          pathwayLabel,
          issuedAt: new Date().toISOString(),
          clientRequestId,
        };

        mutateGuestStore((prev) => ({
          ...prev,
          certificates: [cert, ...prev.certificates],
          processedRequestIds: [...prev.processedRequestIds.slice(-199), clientRequestId],
        }));

        emitActivity("certificate_issued", disciplineSlug, {
          discipline: disciplineSlug,
        });

        return { ok: true as const, certificate: cert, deduplicated: false };
      }

      try {
        const res = await fetch("/api/certificates", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ badgeTier, disciplineSlug, clientRequestId }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          return {
            ok: false as const,
            error: data.error || "Could not issue your CPD certificate right now. Please retry.",
            retryable: res.status >= 500 || Boolean(data.retryable),
            missingRequirements: data.missingRequirements,
          };
        }
        if (!data.deduplicated) {
          emitActivity("certificate_issued", disciplineSlug, {
            discipline: disciplineSlug,
          });
        }
        router.refresh();
        return {
          ok: true as const,
          certificate: data.certificate as CertificateRecord,
          deduplicated: Boolean(data.deduplicated),
        };
      } catch {
        return {
          ok: false as const,
          error: "Unable to reach the cloud database while issuing your certificate. Please retry.",
          retryable: true,
        };
      }
    },
    [isAuth, router]
  );

  const syncGuestProgressToCloud = useCallback(async () => {
    const current = getClientGuestSnapshot();
    if (!hasAnyGuestProgress(current)) {
      return { ok: true, syncedAny: false };
    }

    const payload = {
      primaryDiscipline: current.primaryDiscipline,
      syncDiscipline: current.disciplineChosen,
      diagnostic: current.diagnostic
        ? {
            answers: current.diagnostic.answers,
            clientRequestId: current.diagnostic.clientRequestId,
          }
        : null,
      completedLessons: Object.values(current.completedLessons).map((l) => ({
        lessonSlug: l.lessonSlug,
        disciplineSlug: l.disciplineSlug,
        clientRequestId: l.clientRequestId,
      })),
      quizzes: Object.values(current.quizzes).map((q) => ({
        assessmentSlug: q.assessmentSlug,
        answers: q.answers,
        clientRequestId: q.clientRequestId,
      })),
      capstones: Object.values(current.capstones).map((c) => ({
        disciplineSlug: c.disciplineSlug,
        selectedTrapIds: c.selectedTrapIds,
        reflectionSummary: c.reflectionSummary,
        clientRequestId: c.clientRequestId,
      })),
      reliabilityLogs: current.reliabilityLogs.map((l) => ({
        projectReference: l.projectReference,
        disciplineSlug: l.disciplineSlug,
        aiToolUsed: l.aiToolUsed,
        taskSummary: l.taskSummary,
        dipSampleChecks: l.dipSampleChecks,
        humanSignOffNotes: l.humanSignOffNotes,
        confidenceRating: l.confidenceRating,
        clientRequestId: l.clientRequestId,
      })),
      certificates: current.certificates.map((c) => ({
        badgeTier: c.badgeTier,
        disciplineSlug: c.disciplineSlug,
        clientRequestId: c.clientRequestId,
      })),
    };

    try {
      const res = await fetch("/api/sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          ok: false,
          error:
            data.error ||
            "Signed in, but syncing local browser progress failed. Your local work is still safe—please retry.",
        };
      }
      clearGuestStore();
      return { ok: true, syncedAny: true };
    } catch {
      return {
        ok: false,
        error:
          "Signed in, but the network was interrupted while syncing browser progress. Your local work is preserved—please retry.",
      };
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setOptimistic(null);
      router.refresh();
    }
  }, [router]);

  const getLocalCertificateById = useCallback(
    (id: string): CertificateRecord | null => {
      if (isAuth) return null;
      return guestState.certificates.find((c) => c.id === id) ?? null;
    },
    [isAuth, guestState.certificates]
  );

  const value = useMemo<AcademyStateContextValue>(
    () => ({
      mode: initialState.mode,
      hydrated,
      cloudConfigured: initialState.cloudConfigured,
      cloudNotice: initialState.mode === "guest" ? initialState.cloudNotice ?? null : null,
      summary,
      logs,
      hasLocalGuestData,
      authModalOpen,
      authModalInitialMode,
      openAuthModal,
      closeAuthModal,
      setDiscipline,
      updateLearnerName,
      submitDiagnostic,
      markLessonComplete,
      submitQuiz,
      submitCapstone,
      saveReliabilityLog,
      deleteReliabilityLog,
      issueCertificate,
      syncGuestProgressToCloud,
      signOut,
      getLocalCertificateById,
    }),
    [
      initialState,
      hydrated,
      summary,
      logs,
      hasLocalGuestData,
      authModalOpen,
      authModalInitialMode,
      openAuthModal,
      closeAuthModal,
      setDiscipline,
      updateLearnerName,
      submitDiagnostic,
      markLessonComplete,
      submitQuiz,
      submitCapstone,
      saveReliabilityLog,
      deleteReliabilityLog,
      issueCertificate,
      syncGuestProgressToCloud,
      signOut,
      getLocalCertificateById,
    ]
  );

  return <AcademyStateContext.Provider value={value}>{children}</AcademyStateContext.Provider>;
}

export function useAcademyState(): AcademyStateContextValue {
  const ctx = useContext(AcademyStateContext);
  if (!ctx) {
    throw new Error("useAcademyState must be used inside AppShell / AcademyServerBridge.");
  }
  return ctx;
}
