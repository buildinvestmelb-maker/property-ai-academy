"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Compass, Loader2, XCircle } from "lucide-react";
import { DIAGNOSTIC_QUESTIONS } from "@/data/diagnostic";
import { generateClientUuid, type DiagnosticFeedbackItem } from "@/lib/progress-core";
import { useAcademyState } from "@/components/AcademyStateProvider";
import { DrawingSheet } from "@/components/DrawingSheet";
import { ServiceRetryBanner } from "@/components/GuardrailBanners";
import type { DiagnosticRecord } from "@/data/types";

function buildResultFromRecord(record: DiagnosticRecord) {
  return {
    score: record.score,
    totalQuestions: DIAGNOSTIC_QUESTIONS.length,
    recommendedPathway: record.recommendedPathway,
    feedback: DIAGNOSTIC_QUESTIONS.map((q) => ({
      id: q.id,
      selectedOptionId: record.answers[q.id] ?? "",
      correctOptionId: q.correctOptionId,
      isCorrect: record.answers[q.id] === q.correctOptionId,
      explanation: q.explanation,
    })),
    nextUrl:
      record.recommendedPathway === "level_2"
        ? "/learn/p1-l1-property-failure-modes"
        : "/learn/m0-l1-mechanics-context-windows",
  };
}

export function DiagnosticClient() {
  const { mode, summary, submitDiagnostic } = useAcademyState();
  const existingDiagnostic = summary.diagnostic;

  const [draftAnswers, setDraftAnswers] = useState<Record<string, string> | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [submittedResult, setSubmittedResult] = useState<{
    score: number;
    totalQuestions: number;
    recommendedPathway: "level_1" | "level_2";
    feedback: DiagnosticFeedbackItem[];
    nextUrl: string;
  } | null>(null);

  const requestIdRef = useRef<string>(generateClientUuid());

  const answers = draftAnswers ?? existingDiagnostic?.answers ?? {};
  const result =
    submittedResult ?? (existingDiagnostic ? buildResultFromRecord(existingDiagnostic) : null);

  function handleSelect(questionId: string, optionId: string) {
    setDraftAnswers({ ...answers, [questionId]: optionId });
    setValidationError(null);
    requestIdRef.current = generateClientUuid();
  }

  async function handleSubmitDiagnostic() {
    if (submitting) return;
    setValidationError(null);
    setNetworkError(null);

    const unanswered = DIAGNOSTIC_QUESTIONS.filter((q) => !answers[q.id]);
    if (unanswered.length > 0) {
      setValidationError(
        `Please answer all 5 placement questions before submitting (${unanswered.length} remaining).`
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitDiagnostic(answers, requestIdRef.current);
      if (!res.ok) {
        if (res.retryable) {
          setNetworkError(res.error);
        } else {
          setValidationError(res.error);
        }
        return;
      }

      setSubmittedResult({
        score: res.score,
        totalQuestions: res.totalQuestions,
        recommendedPathway: res.recommendedPathway,
        feedback: res.feedback,
        nextUrl: res.nextUrl,
      });
    } finally {
      setSubmitting(false);
    }
  }

  const answeredCount = Object.keys(answers).filter((k) => Boolean(answers[k])).length;
  const storageLabel =
    mode === "authenticated"
      ? "Synced to your private cloud account"
      : "Saved locally in this browser · optional Cloud Sync available";

  return (
    <div className="space-y-6">
      <DrawingSheet code="D-00 · Placement" rightTag="5 Questions" ariaLabel="Placement diagnostic overview">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.06em] text-[var(--warn)]">
              Adaptive hub-and-spoke placement
            </p>
            <h1 className="mt-1 font-display text-2xl font-bold text-[var(--fg)] sm:text-3xl">
              Five-question placement diagnostic.
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 border border-[var(--rule-2)] bg-[var(--surface-2)] px-3 py-1.5 font-mono text-xs font-semibold tabular-nums text-[var(--fg)]">
            <Compass className="h-3.5 w-3.5 text-[var(--warn)]" aria-hidden="true" />
            {answeredCount} / {DIAGNOSTIC_QUESTIONS.length} answered
          </span>
        </div>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--fg-2)]">
          Answer five plain-English workplace questions. Score{" "}
          <strong className="font-semibold text-[var(--fg)]">5/5</strong> to enter the{" "}
          <strong className="font-semibold text-[var(--fg)]">Level 2 Fast-Track (4.0 hrs)</strong>{" "}
          straight into Part 1 Shared Industry Core (with Module 0 open in the sidebar for optional
          review). Score under 5/5 to begin with{" "}
          <strong className="font-semibold text-[var(--fg)]">
            Module 0: AI Basics From Zero (30 min)
          </strong>{" "}
          on the{" "}
          <strong className="font-semibold text-[var(--fg)]">Level 1 Beginner Pathway (4.5 hrs)</strong>
          .
        </p>
      </DrawingSheet>

      {result ? (
        <div
          id="diagnostic-result-banner"
          className={`border border-l-2 p-5 ${
            result.recommendedPathway === "level_2"
              ? "border-[var(--ok)] bg-[var(--ok-tint)]"
              : "border-[var(--warn)] bg-[var(--warn-tint)]"
          }`}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p
                className={`font-mono text-[11px] font-semibold uppercase tracking-[0.06em] ${
                  result.recommendedPathway === "level_2"
                    ? "text-[var(--ok)]"
                    : "text-[var(--warn)]"
                }`}
              >
                Score: {result.score} / {result.totalQuestions} ·{" "}
                {mode === "authenticated" ? "Cloud synced" : "Saved locally"}
              </p>
              <h2 className="mt-1 font-display text-xl font-bold text-[var(--fg)]">
                {result.recommendedPathway === "level_2"
                  ? "Level 2 Fast-Track placed (4.0 hrs)."
                  : "Level 1 Beginner pathway assigned (4.5 hrs)."}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--fg-2)]">
                {result.recommendedPathway === "level_2"
                  ? "You answered all 5 foundations questions correctly. Proceed directly to Part 1: Shared Industry Core & Governance—Module 0 remains open in your sidebar whenever you want a refresher."
                  : "Start with Module 0: AI Basics From Zero (30 minutes, 4 short lessons) to establish core mechanics, modes, prompt structure, and day-one safety habits before Part 1."}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Link
                href={result.nextUrl}
                className="inline-flex items-center gap-2 border border-[var(--fg)] bg-[var(--fg)] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--bg)] transition hover:opacity-90"
              >
                <span>
                  {result.recommendedPathway === "level_2"
                    ? "Start Part 1 Core"
                    : "Start Module 0"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/"
                className="inline-flex items-center border border-[var(--rule-2)] bg-[var(--bg-2)] px-3.5 py-2.5 font-mono text-xs font-medium uppercase tracking-[0.05em] text-[var(--fg)] transition hover:border-[var(--fg)]"
              >
                Workspace
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {networkError ? (
        <ServiceRetryBanner
          message={networkError}
          onRetry={() => void handleSubmitDiagnostic()}
          retrying={submitting}
        />
      ) : null}

      {validationError ? (
        <div
          role="alert"
          className="border border-[var(--danger)] border-l-2 bg-[var(--danger-tint)] px-4 py-3 text-sm text-[var(--fg)]"
        >
          {validationError}
        </div>
      ) : null}

      <DrawingSheet code="D-01 · Questions" rightTag="Workplace Scenarios" ariaLabel="Placement questions">
        <div className="space-y-5">
          {DIAGNOSTIC_QUESTIONS.map((question) => {
            const selected = answers[question.id];
            const fb = result?.feedback.find((f) => f.id === question.id);

            return (
              <fieldset
                key={question.id}
                className="border border-[var(--rule)] bg-[var(--bg)] p-4 sm:p-5"
              >
                <legend className="sr-only">
                  Question {question.number}: {question.topic}
                </legend>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
                    Question {question.number} of 5 · {question.topic}
                  </span>
                  {fb ? (
                    <span
                      className={`inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.05em] ${
                        fb.isCorrect
                          ? "border-[var(--ok)] bg-[var(--ok-tint)] text-[var(--ok)]"
                          : "border-[var(--danger)] bg-[var(--danger-tint)] text-[var(--danger)]"
                      }`}
                    >
                      {fb.isCorrect ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5" /> Correct
                        </>
                      ) : (
                        <>
                          <XCircle className="h-3.5 w-3.5" /> Review
                        </>
                      )}
                    </span>
                  ) : null}
                </div>

                <p className="mt-2 text-sm font-medium leading-relaxed text-[var(--fg)]">
                  {question.prompt}
                </p>

                <div className="mt-3.5 space-y-2">
                  {question.options.map((option) => {
                    const isChecked = selected === option.id;
                    return (
                      <label
                        key={option.id}
                        className={`flex cursor-pointer items-start gap-3 border px-3.5 py-3 text-sm transition ${
                          isChecked
                            ? "border-[var(--warn)] bg-[var(--warn-tint)] text-[var(--fg)]"
                            : "border-[var(--rule)] bg-[var(--bg-2)] text-[var(--fg-2)] hover:border-[var(--rule-2)] hover:text-[var(--fg)]"
                        }`}
                      >
                        <input
                          type="radio"
                          name={question.id}
                          value={option.id}
                          checked={isChecked}
                          onChange={() => handleSelect(question.id, option.id)}
                          className="mt-1 h-4 w-4 shrink-0 accent-[var(--warn)]"
                        />
                        <span className="leading-relaxed">{option.label}</span>
                      </label>
                    );
                  })}
                </div>

                {fb ? (
                  <div className="mt-3.5 border border-[var(--rule)] bg-[var(--surface-2)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--fg-2)]">
                    <strong className="font-semibold text-[var(--fg)]">
                      Plain-English takeaway:{" "}
                    </strong>
                    {fb.explanation}
                  </div>
                ) : null}
              </fieldset>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col items-stretch justify-between gap-3 border-t border-[var(--rule)] pt-5 sm:flex-row sm:items-center">
          <p className="font-mono text-[11px] text-[var(--fg-3)]">{storageLabel}.</p>
          <button
            type="button"
            id="submit-diagnostic-btn"
            onClick={() => void handleSubmitDiagnostic()}
            disabled={submitting}
            className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[var(--fg)] bg-[var(--fg)] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--bg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Saving placement...</span>
              </>
            ) : (
              <span>{result ? "Update placement check" : "Submit placement diagnostic"}</span>
            )}
          </button>
        </div>
      </DrawingSheet>
    </div>
  );
}
