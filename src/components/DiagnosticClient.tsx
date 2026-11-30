"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, CheckCircle2, Compass, Loader2, Sparkles, XCircle } from "lucide-react";
import { DIAGNOSTIC_QUESTIONS } from "@/data/diagnostic";
import { ServiceRetryBanner } from "@/components/GuardrailBanners";
import type { DiagnosticRecord } from "@/data/types";

interface QuestionFeedback {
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

export function DiagnosticClient({
  existingDiagnostic,
}: {
  existingDiagnostic: DiagnosticRecord | null;
}) {
  const router = useRouter();
  const [answers, setAnswers] = useState<Record<string, string>>(
    existingDiagnostic?.answers ?? {}
  );
  const [submitting, setSubmitting] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [networkError, setNetworkError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    score: number;
    totalQuestions: number;
    recommendedPathway: "level_1" | "level_2";
    feedback: QuestionFeedback[];
    nextUrl: string;
  } | null>(
    existingDiagnostic
      ? {
          score: existingDiagnostic.score,
          totalQuestions: DIAGNOSTIC_QUESTIONS.length,
          recommendedPathway: existingDiagnostic.recommendedPathway,
          feedback: DIAGNOSTIC_QUESTIONS.map((q) => ({
            id: q.id,
            selectedOptionId: existingDiagnostic.answers[q.id] ?? "",
            correctOptionId: q.correctOptionId,
            isCorrect: existingDiagnostic.answers[q.id] === q.correctOptionId,
            explanation: q.explanation,
          })),
          nextUrl:
            existingDiagnostic.recommendedPathway === "level_2"
              ? "/learn/p1-l1-property-failure-modes"
              : "/learn/m0-l1-mechanics-context-windows",
        }
      : null
  );

  // Keeps the same idempotency key across rapid clicks / retries until user edits answers
  const requestIdRef = useRef<string>(makeRequestId());

  function handleSelect(questionId: string, optionId: string) {
    setAnswers((prev) => ({ ...prev, [questionId]: optionId }));
    setValidationError(null);
    requestIdRef.current = makeRequestId();
  }

  async function submitDiagnostic() {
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
      const res = await fetch("/api/diagnostic", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers,
          clientRequestId: requestIdRef.current,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status >= 500 || data.retryable) {
          setNetworkError(
            data.error ||
              "We could not save your placement check right now. Your selected answers are still on screen—please retry."
          );
        } else {
          setValidationError(data.error || "Please check your answers and try again.");
        }
        return;
      }

      setResult({
        score: data.score,
        totalQuestions: data.totalQuestions,
        recommendedPathway: data.recommendedPathway,
        feedback: data.feedback,
        nextUrl: data.nextUrl,
      });
      router.refresh();
    } catch {
      setNetworkError(
        "Unable to reach the cloud server. Your selected answers have been kept on screen—please retry."
      );
    } finally {
      setSubmitting(false);
    }
  }

  const answeredCount = Object.keys(answers).filter((k) => Boolean(answers[k])).length;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#e3ddd2] bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#b84a27]">
              Adaptive Hub-and-Spoke Placement
            </p>
            <h1 className="mt-1 font-display text-2xl font-semibold text-[#181715] sm:text-3xl">
              5-Question Welcome Placement Diagnostic
            </h1>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#ddd6c8] bg-[#f8f6f1] px-3 py-1.5 font-mono text-xs font-semibold tabular-nums text-[#181715]">
            <Compass className="h-3.5 w-3.5 text-[#b84a27]" />
            {answeredCount} / {DIAGNOSTIC_QUESTIONS.length} answered
          </span>
        </div>
        <p className="mt-2.5 text-sm leading-relaxed text-[#504c45]">
          Answer five plain-English workplace questions. Score <strong>5/5</strong> to unlock the{" "}
          <strong>Level 2 Fast-Track (4.0 hrs)</strong> straight into Part 1 Shared Industry Core
          (with Module 0 kept open in the sidebar for optional review). Score under 5/5 to start
          with <strong>Module 0: AI Basics From Zero (30 min)</strong> on the{" "}
          <strong>Level 1 Beginner Pathway (4.5 hrs)</strong>.
        </p>
      </div>

      {result ? (
        <div
          id="diagnostic-result-banner"
          className={`rounded-xl border p-6 ${
            result.recommendedPathway === "level_2"
              ? "border-[#bddbc9] bg-[#eef7f2]"
              : "border-[#e6c2b4] bg-[#fbf1ec]"
          }`}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles
                  className={`h-5 w-5 ${
                    result.recommendedPathway === "level_2"
                      ? "text-[#1e6b47]"
                      : "text-[#b84a27]"
                  }`}
                />
                <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#181715]">
                  Score: {result.score} / {result.totalQuestions} · Saved to Cloud
                </span>
              </div>
              <h2 className="mt-1 font-display text-xl font-semibold text-[#181715]">
                {result.recommendedPathway === "level_2"
                  ? "Level 2 Fast-Track Unlocked (4.0 hrs)"
                  : "Level 1 Beginner Pathway Assigned (4.5 hrs)"}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[#47433c]">
                {result.recommendedPathway === "level_2"
                  ? "You answered all 5 foundations questions correctly. Jump straight into Part 1: Shared Industry Core & Governance—Module 0 remains open in your sidebar whenever you want a quick refresher."
                  : "Start with Module 0: AI Basics From Zero (30 minutes, 4 short lessons) to lock in core mechanics, modes, prompt structure, and day-one safety habits before Part 1."}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <Link
                href={result.nextUrl}
                className="inline-flex items-center gap-2 rounded-md bg-[#181715] px-4 py-2.5 text-xs font-semibold text-[#f8f6f1] transition hover:bg-[#b84a27]"
              >
                <span>
                  {result.recommendedPathway === "level_2"
                    ? "Start Part 1: Shared Core"
                    : "Start Module 0: AI Basics"}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex items-center rounded-md border border-[#cfc7b8] bg-white px-3.5 py-2.5 text-xs font-semibold text-[#181715] transition hover:border-[#181715]"
              >
                Open Dashboard
              </Link>
            </div>
          </div>
        </div>
      ) : null}

      {networkError ? (
        <ServiceRetryBanner
          message={networkError}
          onRetry={() => void submitDiagnostic()}
          retrying={submitting}
        />
      ) : null}

      {validationError ? (
        <div
          role="alert"
          className="rounded-lg border border-[#e5b7b7] bg-[#fdf0f0] px-4 py-3 text-sm text-[#6d1818]"
        >
          {validationError}
        </div>
      ) : null}

      <div className="space-y-4">
        {DIAGNOSTIC_QUESTIONS.map((question) => {
          const selected = answers[question.id];
          const fb = result?.feedback.find((f) => f.id === question.id);

          return (
            <fieldset
              key={question.id}
              className="rounded-xl border border-[#e3ddd2] bg-white p-5 shadow-2xs"
            >
              <legend className="sr-only">
                Question {question.number}: {question.topic}
              </legend>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#b84a27]">
                  Question {question.number} of 5 · {question.topic}
                </span>
                {fb ? (
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[11px] font-semibold ${
                      fb.isCorrect
                        ? "bg-[#eef7f2] text-[#1e6b47]"
                        : "bg-[#fdf0f0] text-[#9f2525]"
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

              <p className="mt-2 text-sm font-medium leading-relaxed text-[#181715]">
                {question.prompt}
              </p>

              <div className="mt-3.5 space-y-2">
                {question.options.map((option) => {
                  const isChecked = selected === option.id;
                  return (
                    <label
                      key={option.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-lg border px-3.5 py-3 text-sm transition ${
                        isChecked
                          ? "border-[#b84a27] bg-[#fbf1ec]/70 text-[#181715]"
                          : "border-[#e3ddd2] bg-[#faf8f4] text-[#3a3630] hover:border-[#cfc7b8] hover:bg-white"
                      }`}
                    >
                      <input
                        type="radio"
                        name={question.id}
                        value={option.id}
                        checked={isChecked}
                        onChange={() => handleSelect(question.id, option.id)}
                        className="mt-1 h-4 w-4 shrink-0 accent-[#b84a27]"
                      />
                      <span className="leading-relaxed">{option.label}</span>
                    </label>
                  );
                })}
              </div>

              {fb ? (
                <div className="mt-3.5 rounded-lg border border-[#e3ddd2] bg-[#f8f6f1] px-3.5 py-2.5 text-xs leading-relaxed text-[#47433c]">
                  <strong className="font-semibold text-[#181715]">Plain-English takeaway: </strong>
                  {fb.explanation}
                </div>
              ) : null}
            </fieldset>
          );
        })}
      </div>

      <div className="flex flex-col items-stretch justify-between gap-3 rounded-xl border border-[#e3ddd2] bg-white p-5 sm:flex-row sm:items-center">
        <p className="text-xs text-[#504c45]">
          Your placement result saves directly to your cloud account and can be revisited anytime.
        </p>
        <button
          type="button"
          id="submit-diagnostic-btn"
          onClick={() => void submitDiagnostic()}
          disabled={submitting}
          className="inline-flex items-center justify-center gap-2 rounded-md bg-[#b84a27] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#97391b] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Saving Placement...</span>
            </>
          ) : (
            <span>{result ? "Update Placement Check" : "Submit Placement Diagnostic"}</span>
          )}
        </button>
      </div>
    </div>
  );
}
