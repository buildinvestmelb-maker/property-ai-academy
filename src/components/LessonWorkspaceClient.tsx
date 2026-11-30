"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, XCircle } from "lucide-react";
import { getAdjacentLessons } from "@/data/curriculum";
import { generateClientUuid, type QuizFeedbackItem } from "@/lib/progress-core";
import { useAcademyState } from "@/components/AcademyStateProvider";
import { DrawingSheet } from "@/components/DrawingSheet";
import { ServiceRetryBanner } from "@/components/GuardrailBanners";
import type { Lesson, QuizRecord } from "@/data/types";

function buildQuizResultFromRecord(lesson: Lesson, record: QuizRecord) {
  return {
    score: record.score,
    totalQuestions: record.totalQuestions,
    passed: record.passed,
    feedback: lesson.scenarioQuestions.map((q) => ({
      id: q.id,
      selectedOptionId: record.answers[q.id] ?? "",
      correctOptionId: q.correctOptionId,
      isCorrect: record.answers[q.id] === q.correctOptionId,
      explanation: q.explanation,
    })),
  };
}

export function LessonCompletionBadge({ slug }: { slug: string }) {
  const { summary } = useAcademyState();
  const completed = summary.completedLessonSlugs.includes(slug);
  if (!completed) return null;

  return (
    <span className="inline-flex items-center gap-1 border border-[var(--ok)] bg-[var(--ok-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] text-[var(--ok)]">
      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
      <span>Completed</span>
    </span>
  );
}

export function LessonWorkspaceClient({ lesson }: { lesson: Lesson }) {
  const { mode, summary, submitQuiz, markLessonComplete } = useAcademyState();

  const existingQuiz = summary.quizzes[lesson.slug] ?? null;
  const isAlreadyCompleted = summary.completedLessonSlugs.includes(lesson.slug);
  const effectiveDiscipline = lesson.disciplineSlug ?? summary.user.primaryDiscipline;
  const { prev, next } = getAdjacentLessons(lesson.slug, effectiveDiscipline);

  const prevHref = prev ? `/learn/${prev.slug}` : "/";
  const prevLabel = prev ? `Back: ${prev.code}` : "Workspace";
  const nextHref =
    lesson.slug === "p3-l1-cross-discipline-handover"
      ? "/capstone"
      : next
        ? `/learn/${next.slug}`
        : "/toolkit";
  const nextLabel =
    lesson.slug === "p3-l1-cross-discipline-handover"
      ? "Next: Spot 3 Traps Capstone"
      : next
        ? `Next: ${next.code}`
        : "Finish: Toolkit & CPD";

  const [draftAnswers, setDraftAnswers] = useState<{
    slug: string;
    answers: Record<string, string>;
  } | null>(null);
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizValidationError, setQuizValidationError] = useState<string | null>(null);
  const [quizNetworkError, setQuizNetworkError] = useState<string | null>(null);
  const [submittedQuiz, setSubmittedQuiz] = useState<{
    slug: string;
    score: number;
    totalQuestions: number;
    passed: boolean;
    feedback: QuizFeedbackItem[];
  } | null>(null);

  const [localCompletedSlug, setLocalCompletedSlug] = useState<string | null>(null);
  const [completing, setCompleting] = useState(false);
  const [completeError, setCompleteError] = useState<string | null>(null);

  const quizRequestIdRef = useRef<string>(generateClientUuid());
  const completeRequestIdRef = useRef<string>(generateClientUuid());

  const completed = isAlreadyCompleted || localCompletedSlug === lesson.slug;
  const answers =
    draftAnswers?.slug === lesson.slug
      ? draftAnswers.answers
      : (existingQuiz?.answers ?? {});
  const quizResult =
    submittedQuiz?.slug === lesson.slug
      ? submittedQuiz
      : existingQuiz
        ? buildQuizResultFromRecord(lesson, existingQuiz)
        : null;

  function handleSelectOption(questionId: string, optionId: string) {
    setDraftAnswers({
      slug: lesson.slug,
      answers: { ...answers, [questionId]: optionId },
    });
    setQuizValidationError(null);
    quizRequestIdRef.current = generateClientUuid();
  }

  async function handleMarkComplete() {
    if (completing) return;
    setCompleting(true);
    setCompleteError(null);
    try {
      const res = await markLessonComplete(
        lesson.slug,
        effectiveDiscipline,
        completeRequestIdRef.current
      );
      if (!res.ok) {
        setCompleteError(res.error);
        return;
      }
      setLocalCompletedSlug(lesson.slug);
    } finally {
      setCompleting(false);
    }
  }

  async function handleSubmitQuiz() {
    if (quizSubmitting) return;
    setQuizValidationError(null);
    setQuizNetworkError(null);

    const missing = lesson.scenarioQuestions.filter((q) => !answers[q.id]);
    if (missing.length > 0) {
      setQuizValidationError(
        `Please select an answer for every scenario question before submitting (${missing.length} remaining).`
      );
      return;
    }

    setQuizSubmitting(true);
    try {
      const res = await submitQuiz(lesson.slug, answers, quizRequestIdRef.current);
      if (!res.ok) {
        if (res.retryable) {
          setQuizNetworkError(res.error);
        } else {
          setQuizValidationError(res.error);
        }
        return;
      }

      setSubmittedQuiz({
        slug: lesson.slug,
        score: res.score,
        totalQuestions: res.totalQuestions,
        passed: res.passed,
        feedback: res.feedback,
      });

      if (res.passed) {
        if (mode === "authenticated" && !completed) {
          await handleMarkComplete();
        } else {
          setLocalCompletedSlug(lesson.slug);
        }
      }
    } finally {
      setQuizSubmitting(false);
    }
  }

  const storageLabel =
    mode === "authenticated"
      ? "Synced to your private cloud account"
      : "Saved locally in this browser · optional Cloud Sync available";

  return (
    <div className="space-y-6">
      {/* Scenario Check */}
      {lesson.scenarioQuestions.length > 0 ? (
        <DrawingSheet
          code="L-SC · Scenario Check"
          rightTag={`${lesson.scenarioQuestions.length} Questions`}
          ariaLabel="Scenario Check"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule)] pb-4">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
                Interactive scenario check · {lesson.scenarioQuestions.length} questions
              </p>
              <h2 className="mt-0.5 font-display text-xl font-bold text-[var(--fg)]">
                Apply what you reviewed.
              </h2>
            </div>
            {quizResult ? (
              <span
                className={`inline-flex items-center gap-1.5 border px-3 py-1 font-mono text-xs font-semibold tabular-nums ${
                  quizResult.passed
                    ? "border-[var(--ok)] bg-[var(--ok-tint)] text-[var(--ok)]"
                    : "border-[var(--warn)] bg-[var(--warn-tint)] text-[var(--warn)]"
                }`}
              >
                {quizResult.passed ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <XCircle className="h-4 w-4" />
                )}
                Score: {quizResult.score}/{quizResult.totalQuestions} ·{" "}
                {quizResult.passed ? "Passed" : "Review & Retry"}
              </span>
            ) : null}
          </div>

          {quizNetworkError ? (
            <div className="mt-4">
              <ServiceRetryBanner
                message={quizNetworkError}
                onRetry={() => void handleSubmitQuiz()}
                retrying={quizSubmitting}
              />
            </div>
          ) : null}

          {quizValidationError ? (
            <div
              role="alert"
              className="mt-4 border border-[var(--danger)] border-l-2 bg-[var(--danger-tint)] px-4 py-3 text-xs text-[var(--fg)]"
            >
              {quizValidationError}
            </div>
          ) : null}

          <div className="mt-5 space-y-5">
            {lesson.scenarioQuestions.map((q, index) => {
              const selected = answers[q.id];
              const fb = quizResult?.feedback.find((item) => item.id === q.id);

              return (
                <fieldset
                  key={q.id}
                  className="border border-[var(--rule)] bg-[var(--bg)] p-4"
                >
                  <legend className="sr-only">Scenario Question {index + 1}</legend>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium leading-relaxed text-[var(--fg)]">
                      <span className="mr-1.5 font-mono text-xs font-semibold text-[var(--warn)]">
                        Q{index + 1}.
                      </span>
                      {q.prompt}
                    </p>
                    {fb ? (
                      <span
                        className={`shrink-0 border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                          fb.isCorrect
                            ? "border-[var(--ok)] bg-[var(--ok-tint)] text-[var(--ok)]"
                            : "border-[var(--danger)] bg-[var(--danger-tint)] text-[var(--danger)]"
                        }`}
                      >
                        {fb.isCorrect ? "Correct" : "Incorrect"}
                      </span>
                    ) : null}
                  </div>

                  <div className="mt-3 space-y-2">
                    {q.options.map((opt) => {
                      const isSelected = selected === opt.id;
                      return (
                        <label
                          key={opt.id}
                          className={`flex cursor-pointer items-start gap-2.5 border px-3 py-2.5 text-xs leading-relaxed transition ${
                            isSelected
                              ? "border-[var(--warn)] bg-[var(--warn-tint)] font-medium text-[var(--fg)]"
                              : "border-[var(--rule)] bg-[var(--bg-2)] text-[var(--fg-2)] hover:border-[var(--rule-2)] hover:text-[var(--fg)]"
                          }`}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            value={opt.id}
                            checked={isSelected}
                            onChange={() => handleSelectOption(q.id, opt.id)}
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[var(--warn)]"
                          />
                          <span>{opt.label}</span>
                        </label>
                      );
                    })}
                  </div>

                  {fb ? (
                    <div className="mt-3 border border-[var(--rule)] bg-[var(--surface-2)] px-3 py-2.5 text-xs leading-relaxed text-[var(--fg-2)]">
                      <strong className="font-semibold text-[var(--fg)]">Explanation: </strong>
                      {fb.explanation}
                    </div>
                  ) : null}
                </fieldset>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule)] pt-4">
            <p className="font-mono text-[11px] text-[var(--fg-3)]">
              Pass mark: {lesson.scenarioQuestions.length >= 3 ? "2 of 3" : "2 of 2"} correct ·{" "}
              {storageLabel}.
            </p>
            <button
              type="button"
              id="submit-quiz-btn"
              onClick={() => void handleSubmitQuiz()}
              disabled={quizSubmitting}
              className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[var(--fg)] bg-[var(--fg)] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--bg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {quizSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Saving check...</span>
                </>
              ) : (
                <span>{quizResult ? "Re-submit scenario check" : "Submit quiz"}</span>
              )}
            </button>
          </div>
        </DrawingSheet>
      ) : null}

      {/* Completion & Step Navigation Footer */}
      <div className="border border-[var(--rule)] bg-[var(--bg-2)] p-5">
        {completeError ? (
          <div className="mb-4">
            <ServiceRetryBanner
              message={completeError}
              onRetry={() => void handleMarkComplete()}
              retrying={completing}
            />
          </div>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            {completed ? (
              <span
                id="lesson-completed-badge"
                className="inline-flex items-center gap-1.5 border border-[var(--ok)] bg-[var(--ok-tint)] px-3 py-2 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--ok)]"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>
                  {mode === "authenticated"
                    ? "Lesson completed & synced"
                    : "Lesson completed · saved locally"}
                </span>
              </span>
            ) : (
              <button
                type="button"
                id="mark-lesson-complete-btn"
                onClick={() => void handleMarkComplete()}
                disabled={completing}
                className="inline-flex cursor-pointer items-center gap-2 border border-[var(--fg)] bg-[var(--fg)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--bg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {completing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Mark lesson complete</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={prevHref}
              className="inline-flex items-center gap-1.5 border border-[var(--rule-2)] bg-[var(--bg)] px-3.5 py-2 font-mono text-xs font-medium uppercase tracking-[0.04em] text-[var(--fg)] transition hover:border-[var(--fg)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="max-w-44 truncate">{prevLabel}</span>
            </Link>
            <Link
              href={nextHref}
              className="inline-flex items-center gap-1.5 border border-[var(--fg)] bg-[var(--fg)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.04em] text-[var(--bg)] transition hover:opacity-90"
            >
              <span className="max-w-52 truncate">{nextLabel}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
