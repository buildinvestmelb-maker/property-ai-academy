"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, XCircle } from "lucide-react";
import { ServiceRetryBanner } from "@/components/GuardrailBanners";
import type { DisciplineSlug, Lesson, QuizRecord } from "@/data/types";

interface QuizFeedbackItem {
  id: string;
  selectedOptionId: string;
  correctOptionId: string;
  isCorrect: boolean;
  explanation: string;
}

function makeRequestId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function LessonWorkspaceClient({
  lesson,
  activeDiscipline,
  initialCompleted,
  initialQuiz,
  prevHref,
  prevLabel,
  nextHref,
  nextLabel,
}: {
  lesson: Lesson;
  activeDiscipline: DisciplineSlug;
  initialCompleted: boolean;
  initialQuiz: QuizRecord | null;
  prevHref: string | null;
  prevLabel: string | null;
  nextHref: string | null;
  nextLabel: string | null;
}) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string>>(initialQuiz?.answers ?? {});
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizValidationError, setQuizValidationError] = useState<string | null>(null);
  const [quizNetworkError, setQuizNetworkError] = useState<string | null>(null);
  const [quizResult, setQuizResult] = useState<{
    score: number;
    totalQuestions: number;
    passed: boolean;
    feedback: QuizFeedbackItem[];
  } | null>(
    initialQuiz
      ? {
          score: initialQuiz.score,
          totalQuestions: initialQuiz.totalQuestions,
          passed: initialQuiz.passed,
          feedback: lesson.scenarioQuestions.map((q) => ({
            id: q.id,
            selectedOptionId: initialQuiz.answers[q.id] ?? "",
            correctOptionId: q.correctOptionId,
            isCorrect: initialQuiz.answers[q.id] === q.correctOptionId,
            explanation: q.explanation,
          })),
        }
      : null
  );

  const [completed, setCompleted] = useState(initialCompleted);
  const [completing, setCompleting] = useState(false);
  const [completeError, setCompleteError] = useState<string | null>(null);

  const quizRequestIdRef = useRef<string>(makeRequestId());
  const completeRequestIdRef = useRef<string>(makeRequestId());

  function handleSelectOption(questionId: string, optionId: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    setQuizValidationError(null);
    quizRequestIdRef.current = makeRequestId();
  }

  async function submitQuiz() {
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
      const res = await fetch("/api/progress/quiz", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assessmentSlug: lesson.slug,
          answers,
          clientRequestId: quizRequestIdRef.current,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status >= 500 || data.retryable) {
          setQuizNetworkError(
            data.error ||
              "Could not save your scenario check right now. Your selected answers are preserved—please retry."
          );
        } else {
          setQuizValidationError(data.error || "Please check your selections and try again.");
        }
        return;
      }

      setQuizResult({
        score: data.score,
        totalQuestions: data.totalQuestions,
        passed: data.passed,
        feedback: data.feedback,
      });

      // If learner passed the scenario check, also record lesson completion cleanly in cloud
      if (data.passed && !completed) {
        await markCompleteInternal();
      } else {
        router.refresh();
      }
    } catch {
      setQuizNetworkError(
        "Unable to reach the cloud database. Your selected answers are still on screen—please retry."
      );
    } finally {
      setQuizSubmitting(false);
    }
  }

  async function markCompleteInternal() {
    if (completing) return;
    setCompleting(true);
    setCompleteError(null);
    try {
      const res = await fetch("/api/progress/lesson", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lessonSlug: lesson.slug,
          disciplineSlug: lesson.disciplineSlug ?? activeDiscipline,
          clientRequestId: completeRequestIdRef.current,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCompleteError(
          data.error ||
            "Could not mark this lesson complete right now. Please try again."
        );
        return;
      }
      setCompleted(true);
      router.refresh();
    } catch {
      setCompleteError(
        "Network interruption while saving completion. Please click Retry."
      );
    } finally {
      setCompleting(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Scenario Check */}
      {lesson.scenarioQuestions.length > 0 ? (
        <section
          aria-label="Scenario Check"
          className="rounded-xl border border-[#e3ddd2] bg-white p-6 shadow-2xs"
        >
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3ddd2] pb-4">
            <div>
              <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#b84a27]">
                Interactive Scenario Check · {lesson.scenarioQuestions.length} Questions
              </p>
              <h2 className="mt-0.5 font-display text-xl font-semibold text-[#181715]">
                Apply What You Just Reviewed
              </h2>
            </div>
            {quizResult ? (
              <span
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 font-mono text-xs font-semibold tabular-nums ${
                  quizResult.passed
                    ? "border border-[#bddbc9] bg-[#eef7f2] text-[#1e6b47]"
                    : "border border-[#e6cba0] bg-[#fdf6e9] text-[#8c4f08]"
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
                onRetry={() => void submitQuiz()}
                retrying={quizSubmitting}
              />
            </div>
          ) : null}

          {quizValidationError ? (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-[#e5b7b7] bg-[#fdf0f0] px-4 py-3 text-xs text-[#6d1818]"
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
                  className="rounded-lg border border-[#eae4d8] bg-[#faf8f4] p-4"
                >
                  <legend className="sr-only">Scenario Question {index + 1}</legend>
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium leading-relaxed text-[#181715]">
                      <span className="mr-1.5 font-mono text-xs font-semibold text-[#b84a27]">
                        Q{index + 1}.
                      </span>
                      {q.prompt}
                    </p>
                    {fb ? (
                      <span
                        className={`shrink-0 rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                          fb.isCorrect
                            ? "bg-[#eef7f2] text-[#1e6b47]"
                            : "bg-[#fdf0f0] text-[#9f2525]"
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
                          className={`flex cursor-pointer items-start gap-2.5 rounded-md border px-3 py-2.5 text-xs leading-relaxed transition ${
                            isSelected
                              ? "border-[#b84a27] bg-white font-medium text-[#181715]"
                              : "border-[#e3ddd2] bg-white/70 text-[#47433c] hover:border-[#cfc7b8] hover:bg-white"
                          }`}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            value={opt.id}
                            checked={isSelected}
                            onChange={() => handleSelectOption(q.id, opt.id)}
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 accent-[#b84a27]"
                          />
                          <span>{opt.label}</span>
                        </label>
                      );
                    })}
                  </div>

                  {fb ? (
                    <div className="mt-3 rounded-md border border-[#ddd6c8] bg-white px-3 py-2.5 text-xs leading-relaxed text-[#47433c]">
                      <strong className="font-semibold text-[#181715]">Explanation: </strong>
                      {fb.explanation}
                    </div>
                  ) : null}
                </fieldset>
              );
            })}
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#666056]">
              Pass mark: {lesson.scenarioQuestions.length >= 3 ? "2 of 3" : "2 of 2"} correct.
              Saved directly to your cloud account.
            </p>
            <button
              type="button"
              id="submit-quiz-btn"
              onClick={() => void submitQuiz()}
              disabled={quizSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#b84a27] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#97391b] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {quizSubmitting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Saving Check...</span>
                </>
              ) : (
                <span>{quizResult ? "Re-Submit Scenario Check" : "Submit Quiz"}</span>
              )}
            </button>
          </div>
        </section>
      ) : null}

      {/* Completion & Step Navigation Footer */}
      <div className="rounded-xl border border-[#e3ddd2] bg-white p-5 shadow-2xs">
        {completeError ? (
          <div className="mb-4">
            <ServiceRetryBanner
              message={completeError}
              onRetry={() => void markCompleteInternal()}
              retrying={completing}
            />
          </div>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5">
            {completed ? (
              <span
                id="lesson-completed-badge"
                className="inline-flex items-center gap-1.5 rounded-md border border-[#bddbc9] bg-[#eef7f2] px-3 py-2 text-xs font-semibold text-[#1e6b47]"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>Lesson Completed &amp; Synced</span>
              </span>
            ) : (
              <button
                type="button"
                id="mark-lesson-complete-btn"
                onClick={() => void markCompleteInternal()}
                disabled={completing}
                className="inline-flex items-center gap-2 rounded-md border border-[#181715] bg-[#181715] px-4 py-2 text-xs font-semibold text-[#f8f6f1] transition hover:bg-[#b84a27] hover:border-[#b84a27] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {completing ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Mark Lesson Complete</span>
                  </>
                )}
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {prevHref && prevLabel ? (
              <Link
                href={prevHref}
                className="inline-flex items-center gap-1.5 rounded-md border border-[#cfc7b8] bg-[#f8f6f1] px-3.5 py-2 text-xs font-semibold text-[#181715] transition hover:border-[#181715]"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="max-w-44 truncate">{prevLabel}</span>
              </Link>
            ) : null}
            {nextHref && nextLabel ? (
              <Link
                href={nextHref}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#181715] px-4 py-2 text-xs font-semibold text-[#f8f6f1] transition hover:bg-[#b84a27]"
              >
                <span className="max-w-52 truncate">{nextLabel}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
