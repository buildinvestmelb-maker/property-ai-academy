"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import {
  ConfidentialityRedactionNotice,
  HumanSignOffNotice,
  ServiceRetryBanner,
} from "@/components/GuardrailBanners";
import type {
  CapstoneExam,
  CapstoneRecord,
  CertificateEligibility,
  DisciplineInfo,
} from "@/data/types";

interface CapstoneFeedbackItem {
  id: string;
  clauseRef: string;
  isTrap: boolean;
  wasSelected: boolean;
  explanation: string;
}

function makeRequestId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function CapstoneClient({
  exam,
  discipline,
  existingCapstone,
  reliabilityLogsCount,
  eligibility,
}: {
  exam: CapstoneExam;
  discipline: DisciplineInfo;
  existingCapstone: CapstoneRecord | null;
  reliabilityLogsCount: number;
  eligibility: CertificateEligibility;
}) {
  const router = useRouter();

  // Capstone Exam State
  const [selectedIds, setSelectedIds] = useState<string[]>(
    existingCapstone?.selectedTrapIds ?? []
  );
  const [reflectionSummary, setReflectionSummary] = useState<string>(
    existingCapstone?.reflectionSummary ?? ""
  );
  const [examSubmitting, setExamSubmitting] = useState(false);
  const [examError, setExamError] = useState<string | null>(null);
  const [examRetryable, setExamRetryable] = useState(false);
  const [examFieldErrors, setExamFieldErrors] = useState<Record<string, string>>({});
  const [examResult, setExamResult] = useState<{
    correctCount: number;
    passed: boolean;
    feedback: CapstoneFeedbackItem[];
  } | null>(
    existingCapstone
      ? {
          correctCount: existingCapstone.correctCount,
          passed: existingCapstone.passed,
          feedback: exam.statements.map((s) => ({
            id: s.id,
            clauseRef: s.clauseRef,
            isTrap: s.isTrap,
            wasSelected: existingCapstone.selectedTrapIds.includes(s.id),
            explanation: s.explanation,
          })),
        }
      : null
  );

  const examRequestIdRef = useRef<string>(makeRequestId());

  // Embedded Written Reliability Decision State
  const [projectReference, setProjectReference] = useState("");
  const [aiToolUsed, setAiToolUsed] = useState("Approved Enterprise AI Workspace");
  const [taskSummary, setTaskSummary] = useState("");
  const [dipSampleChecks, setDipSampleChecks] = useState("");
  const [humanSignOffNotes, setHumanSignOffNotes] = useState("");
  const [confidenceRating, setConfidenceRating] = useState<"low" | "moderate" | "high">("high");
  const [logSubmitting, setLogSubmitting] = useState(false);
  const [logError, setLogError] = useState<string | null>(null);
  const [logRetryable, setLogRetryable] = useState(false);
  const [logFieldErrors, setLogFieldErrors] = useState<Record<string, string>>({});
  const [logSavedCount, setLogSavedCount] = useState(reliabilityLogsCount);
  const [logSuccessBanner, setLogSuccessBanner] = useState<string | null>(null);

  const logRequestIdRef = useRef<string>(makeRequestId());

  function toggleStatement(id: string) {
    setExamError(null);
    setExamFieldErrors((p) => ({ ...p, selectedTrapIds: "" }));
    examRequestIdRef.current = makeRequestId();
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 3) {
        return prev;
      }
      return [...prev, id];
    });
  }

  async function submitCapstone() {
    if (examSubmitting) return;
    setExamError(null);
    setExamRetryable(false);
    const localErrors: Record<string, string> = {};

    if (selectedIds.length !== 3) {
      localErrors.selectedTrapIds = `Please select exactly 3 statements (${selectedIds.length} selected).`;
    }
    const trimmedRef = reflectionSummary.trim();
    if (trimmedRef.length < 15 || !/[a-zA-Z0-9]/.test(trimmedRef)) {
      localErrors.reflectionSummary =
        "Please write at least 15 characters explaining how you would verify and hand over these findings safely.";
    }
    setExamFieldErrors(localErrors);
    if (Object.keys(localErrors).length > 0) return;

    setExamSubmitting(true);
    try {
      const res = await fetch("/api/capstone", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          disciplineSlug: discipline.slug,
          selectedTrapIds: selectedIds,
          reflectionSummary: trimmedRef,
          clientRequestId: examRequestIdRef.current,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.fieldErrors) setExamFieldErrors(data.fieldErrors);
        setExamError(
          data.error || "Could not submit your Capstone Exam right now. Please try again."
        );
        setExamRetryable(res.status >= 500 || Boolean(data.retryable));
        return;
      }

      setExamResult({
        correctCount: data.correctCount,
        passed: data.passed,
        feedback: data.feedback,
      });
      router.refresh();
    } catch {
      setExamError(
        "Unable to reach the cloud database. Your selected traps and notes are preserved—please retry."
      );
      setExamRetryable(true);
    } finally {
      setExamSubmitting(false);
    }
  }

  async function submitReliabilityLog(e?: FormEvent) {
    e?.preventDefault();
    if (logSubmitting) return;
    setLogError(null);
    setLogRetryable(false);
    setLogSuccessBanner(null);

    const errors: Record<string, string> = {};
    if (projectReference.trim().length < 3 || !/[a-zA-Z0-9]/.test(projectReference)) {
      errors.projectReference =
        "Please enter a redacted project reference (at least 3 characters, e.g. [SITE-ALPHA] Capstone).";
    }
    if (aiToolUsed.trim().length < 2) {
      errors.aiToolUsed = "Please state the approved AI tool used.";
    }
    if (taskSummary.trim().length < 15) {
      errors.taskSummary = "Please describe how AI assisted the task (minimum 15 characters).";
    }
    if (dipSampleChecks.trim().length < 15) {
      errors.dipSampleChecks =
        "Please list your dip-sampling or independent checks (minimum 15 characters).";
    }
    if (humanSignOffNotes.trim().length < 10) {
      errors.humanSignOffNotes =
        "Please record the qualified human sign-off decision and limitations (minimum 10 characters).";
    }

    setLogFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setLogSubmitting(true);
    try {
      const res = await fetch("/api/reliability-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectReference: projectReference.trim(),
          disciplineSlug: discipline.slug,
          aiToolUsed: aiToolUsed.trim(),
          taskSummary: taskSummary.trim(),
          dipSampleChecks: dipSampleChecks.trim(),
          humanSignOffNotes: humanSignOffNotes.trim(),
          confidenceRating,
          clientRequestId: logRequestIdRef.current,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.fieldErrors) setLogFieldErrors(data.fieldErrors);
        setLogError(
          data.error || "Could not save your reliability log right now. Please try again."
        );
        setLogRetryable(res.status >= 500 || Boolean(data.retryable));
        return;
      }

      setLogSavedCount((c) => c + (data.deduplicated ? 0 : 1));
      setLogSuccessBanner(
        "Written Reliability Decision saved to your private cloud register. You can now review and issue your CPD Certificate in the AI Toolkit."
      );
      setProjectReference("");
      setTaskSummary("");
      setDipSampleChecks("");
      setHumanSignOffNotes("");
      logRequestIdRef.current = makeRequestId();
      router.refresh();
    } catch {
      setLogError(
        "Unable to reach the cloud database. Everything you typed is still here—please retry."
      );
      setLogRetryable(true);
    } finally {
      setLogSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="rounded-xl border border-[#e3ddd2] bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded bg-[#fbf1ec] px-2.5 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#b84a27]">
            Part 3 · Practical Capstone · {discipline.name}
          </span>
          <span className="font-mono text-xs text-[#666056]">25 min exam + 5 min RICS log</span>
        </div>
        <h1 className="mt-2 font-display text-2xl font-semibold text-[#181715] sm:text-3xl">
          {exam.title}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#504c45]">{exam.scenarioContext}</p>
        <div className="mt-4">
          <HumanSignOffNotice compact />
        </div>
      </div>

      {/* Step 1: Spot 3 Planted Traps Exam */}
      <section className="rounded-xl border border-[#e3ddd2] bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3ddd2] pb-4">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#b84a27]">
              Step 1 · Spot 3 Planted Traps
            </p>
            <h2 className="mt-0.5 font-display text-xl font-semibold text-[#181715]">
              {exam.aiDraftHeader}
            </h2>
          </div>
          <span className="rounded-md border border-[#ddd6c8] bg-[#f8f6f1] px-3 py-1 font-mono text-xs font-semibold tabular-nums text-[#181715]">
            {selectedIds.length} / 3 traps flagged
          </span>
        </div>

        {examResult ? (
          <div
            id="capstone-result-banner"
            className={`mt-4 rounded-lg border p-4 text-sm ${
              examResult.passed
                ? "border-[#bddbc9] bg-[#eef7f2] text-[#174f35]"
                : "border-[#e6cba0] bg-[#fdf6e9] text-[#5c3305]"
            }`}
          >
            <div className="flex items-start gap-2.5">
              {examResult.passed ? (
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#1e6b47]" />
              ) : (
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[#8c4f08]" />
              )}
              <div>
                <p className="font-semibold">
                  {examResult.passed
                    ? `Capstone Passed (3/3 planted traps identified for ${discipline.shortName})`
                    : `You caught ${examResult.correctCount} of 3 planted traps — review the feedback below and re-submit.`}
                </p>
                <p className="mt-1 text-xs leading-relaxed">
                  {examResult.passed
                    ? "Complete Step 2 (Written Reliability Decision) below if you have not already logged one, then open your AI Toolkit to issue your CPD Practitioner Certificate."
                    : "Deselect any verified statement and flag all 3 genuine professional traps to pass."}
                </p>
              </div>
            </div>
          </div>
        ) : null}

        {examError ? (
          <div className="mt-4">
            {examRetryable ? (
              <ServiceRetryBanner
                message={examError}
                onRetry={() => void submitCapstone()}
                retrying={examSubmitting}
              />
            ) : (
              <div
                role="alert"
                className="rounded-lg border border-[#e5b7b7] bg-[#fdf0f0] px-4 py-3 text-xs text-[#6d1818]"
              >
                {examError}
              </div>
            )}
          </div>
        ) : null}

        <div className="mt-5 space-y-3">
          {exam.statements.map((stmt) => {
            const isSelected = selectedIds.includes(stmt.id);
            const fb = examResult?.feedback.find((f) => f.id === stmt.id);
            return (
              <div
                key={stmt.id}
                className={`rounded-lg border p-4 transition ${
                  isSelected
                    ? "border-[#b84a27] bg-[#fbf1ec]/65"
                    : "border-[#e3ddd2] bg-[#faf8f4] hover:border-[#cfc7b8]"
                }`}
              >
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleStatement(stmt.id)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[#b84a27]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[#181715]">
                        {stmt.clauseRef}
                      </span>
                      {fb ? (
                        <span
                          className={`inline-flex items-center gap-1 rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                            fb.isTrap
                              ? "bg-[#fdf0f0] text-[#9f2525]"
                              : "bg-[#eef7f2] text-[#1e6b47]"
                          }`}
                        >
                          {fb.isTrap ? (
                            <>
                              <XCircle className="h-3 w-3" /> Planted Trap
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-3 w-3" /> Verified Statement
                            </>
                          )}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#2b2824]">{stmt.text}</p>
                    {fb ? (
                      <p className="mt-2 rounded border border-[#e3ddd2] bg-white px-3 py-2 text-xs leading-relaxed text-[#47433c]">
                        {fb.explanation}
                      </p>
                    ) : null}
                  </div>
                </label>
              </div>
            );
          })}
        </div>

        {examFieldErrors.selectedTrapIds ? (
          <p className="mt-2 text-xs text-[#9f2525]">{examFieldErrors.selectedTrapIds}</p>
        ) : null}

        {/* Brief Reflection Input with Redaction Reminder */}
        <div className="mt-6 space-y-3 border-t border-[#e3ddd2] pt-5">
          <ConfidentialityRedactionNotice compact />
          <div>
            <label
              htmlFor="capstone-reflection"
              className="block text-xs font-semibold text-[#181715]"
            >
              Handover &amp; Verification Note (min. 15 characters — redacted terms only)
            </label>
            <textarea
              id="capstone-reflection"
              rows={3}
              value={reflectionSummary}
              onChange={(e) => {
                setReflectionSummary(e.target.value);
                setExamFieldErrors((p) => ({ ...p, reflectionSummary: "" }));
                examRequestIdRef.current = makeRequestId();
              }}
              placeholder="Briefly explain what qualified sign-offs or deterministic tools you would use before handing this memo to the next discipline..."
              className="mt-1.5 w-full rounded-md border border-[#cfc7b8] bg-white px-3 py-2 text-sm text-[#181715] placeholder:text-[#9c9487] focus:border-[#b84a27] focus:outline-none"
            />
            {examFieldErrors.reflectionSummary ? (
              <p className="mt-1 text-xs text-[#9f2525]">{examFieldErrors.reflectionSummary}</p>
            ) : null}
          </div>

          <button
            type="button"
            id="submit-capstone-btn"
            onClick={() => void submitCapstone()}
            disabled={examSubmitting}
            className="inline-flex items-center justify-center gap-2 rounded-md bg-[#b84a27] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#97391b] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {examSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Grading Capstone Exam...</span>
              </>
            ) : (
              <span>
                {examResult ? "Re-Submit Capstone Exam" : "Submit Capstone Exam"}
              </span>
            )}
          </button>
        </div>
      </section>

      {/* Step 2: Written Reliability Decision Form */}
      <section className="rounded-xl border border-[#e3ddd2] bg-white p-6 shadow-2xs">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e3ddd2] pb-4">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#b84a27]">
              Step 2 · RICS Governance Requirement
            </p>
            <h2 className="mt-0.5 font-display text-xl font-semibold text-[#181715]">
              Record Your Written Reliability Decision
            </h2>
          </div>
          <span
            className={`rounded-md px-3 py-1 font-mono text-xs font-semibold ${
              logSavedCount > 0
                ? "border border-[#bddbc9] bg-[#eef7f2] text-[#1e6b47]"
                : "border border-[#ddd6c8] bg-[#f8f6f1] text-[#504c45]"
            }`}
          >
            {logSavedCount} saved in cloud register
          </span>
        </div>

        <div className="mt-4">
          <ConfidentialityRedactionNotice />
        </div>

        {logSuccessBanner ? (
          <div className="mt-4 flex flex-col gap-3 rounded-lg border border-[#bddbc9] bg-[#eef7f2] p-4 text-xs text-[#174f35] sm:flex-row sm:items-center sm:justify-between">
            <p className="font-medium leading-relaxed">{logSuccessBanner}</p>
            <Link
              href="/toolkit#certificates"
              className="inline-flex shrink-0 items-center gap-1.5 rounded-md bg-[#1e6b47] px-3.5 py-2 font-semibold text-white hover:bg-[#175538]"
            >
              <Award className="h-3.5 w-3.5" />
              <span>Go to CPD Certificates</span>
            </Link>
          </div>
        ) : null}

        {logError ? (
          <div className="mt-4">
            {logRetryable ? (
              <ServiceRetryBanner
                message={logError}
                onRetry={() => void submitReliabilityLog()}
                retrying={logSubmitting}
              />
            ) : (
              <div
                role="alert"
                className="rounded-lg border border-[#e5b7b7] bg-[#fdf0f0] px-4 py-3 text-xs text-[#6d1818]"
              >
                {logError}
              </div>
            )}
          </div>
        ) : null}

        <form onSubmit={submitReliabilityLog} noValidate className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cap-log-ref"
                className="block text-xs font-semibold text-[#181715]"
              >
                Redacted Project / Task Reference
              </label>
              <input
                id="cap-log-ref"
                type="text"
                value={projectReference}
                onChange={(e) => {
                  setProjectReference(e.target.value);
                  setLogFieldErrors((p) => ({ ...p, projectReference: "" }));
                  logRequestIdRef.current = makeRequestId();
                }}
                placeholder="e.g., [SITE-ALPHA] Pre-DA Controls Review"
                className="mt-1 w-full rounded-md border border-[#cfc7b8] bg-white px-3 py-2 text-sm text-[#181715] focus:border-[#b84a27] focus:outline-none"
              />
              {logFieldErrors.projectReference ? (
                <p className="mt-1 text-xs text-[#9f2525]">{logFieldErrors.projectReference}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="cap-log-tool"
                className="block text-xs font-semibold text-[#181715]"
              >
                Approved AI Tool Used
              </label>
              <input
                id="cap-log-tool"
                type="text"
                value={aiToolUsed}
                onChange={(e) => {
                  setAiToolUsed(e.target.value);
                  setLogFieldErrors((p) => ({ ...p, aiToolUsed: "" }));
                  logRequestIdRef.current = makeRequestId();
                }}
                className="mt-1 w-full rounded-md border border-[#cfc7b8] bg-white px-3 py-2 text-sm text-[#181715] focus:border-[#b84a27] focus:outline-none"
              />
              {logFieldErrors.aiToolUsed ? (
                <p className="mt-1 text-xs text-[#9f2525]">{logFieldErrors.aiToolUsed}</p>
              ) : null}
            </div>
          </div>

          <div>
            <label htmlFor="cap-log-task" className="block text-xs font-semibold text-[#181715]">
              How AI Assisted the Task (redacted scope only)
            </label>
            <textarea
              id="cap-log-task"
              rows={2}
              value={taskSummary}
              onChange={(e) => {
                setTaskSummary(e.target.value);
                setLogFieldErrors((p) => ({ ...p, taskSummary: "" }));
                logRequestIdRef.current = makeRequestId();
              }}
              placeholder="e.g., Extracted planning controls and flagged conditional height triggers from redacted LEP extract..."
              className="mt-1 w-full rounded-md border border-[#cfc7b8] bg-white px-3 py-2 text-sm text-[#181715] focus:border-[#b84a27] focus:outline-none"
            />
            {logFieldErrors.taskSummary ? (
              <p className="mt-1 text-xs text-[#9f2525]">{logFieldErrors.taskSummary}</p>
            ) : null}
          </div>

          <div>
            <label htmlFor="cap-log-dip" className="block text-xs font-semibold text-[#181715]">
              Dip-Sampling &amp; Independent Verification Completed
            </label>
            <textarea
              id="cap-log-dip"
              rows={2}
              value={dipSampleChecks}
              onChange={(e) => {
                setDipSampleChecks(e.target.value);
                setLogFieldErrors((p) => ({ ...p, dipSampleChecks: "" }));
                logRequestIdRef.current = makeRequestId();
              }}
              placeholder="e.g., Verified 100% of statutory agency submissions verbatim, cross-checked counts in Excel, and checked height clause on official portal..."
              className="mt-1 w-full rounded-md border border-[#cfc7b8] bg-white px-3 py-2 text-sm text-[#181715] focus:border-[#b84a27] focus:outline-none"
            />
            {logFieldErrors.dipSampleChecks ? (
              <p className="mt-1 text-xs text-[#9f2525]">{logFieldErrors.dipSampleChecks}</p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="cap-log-signoff"
                className="block text-xs font-semibold text-[#181715]"
              >
                Qualified Human Sign-Off Decision &amp; Limitations
              </label>
              <input
                id="cap-log-signoff"
                type="text"
                value={humanSignOffNotes}
                onChange={(e) => {
                  setHumanSignOffNotes(e.target.value);
                  setLogFieldErrors((p) => ({ ...p, humanSignOffNotes: "" }));
                  logRequestIdRef.current = makeRequestId();
                }}
                placeholder="e.g., Draft reliable for internal briefing after edits; formal DA sign-off by Principal Planner."
                className="mt-1 w-full rounded-md border border-[#cfc7b8] bg-white px-3 py-2 text-sm text-[#181715] focus:border-[#b84a27] focus:outline-none"
              />
              {logFieldErrors.humanSignOffNotes ? (
                <p className="mt-1 text-xs text-[#9f2525]">{logFieldErrors.humanSignOffNotes}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="cap-log-rating"
                className="block text-xs font-semibold text-[#181715]"
              >
                Output Reliability Rating
              </label>
              <select
                id="cap-log-rating"
                value={confidenceRating}
                onChange={(e) =>
                  setConfidenceRating(e.target.value as "low" | "moderate" | "high")
                }
                className="mt-1 w-full rounded-md border border-[#cfc7b8] bg-white px-3 py-2 text-sm text-[#181715] focus:border-[#b84a27] focus:outline-none"
              >
                <option value="high">High — Verified with edits</option>
                <option value="moderate">Moderate — Needs specialist follow-up</option>
                <option value="low">Low — Rejected / Re-run manually</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="submit"
              id="capstone-save-log-btn"
              disabled={logSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#181715] px-5 py-2.5 text-sm font-semibold text-[#f8f6f1] transition hover:bg-[#b84a27] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {logSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving Reliability Log...</span>
                </>
              ) : (
                <span>Save Reliability Log</span>
              )}
            </button>

            <Link
              href="/toolkit#certificates"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#b84a27] hover:underline"
            >
              <Award className="h-4 w-4" />
              <span>
                {eligibility.practitionerEligible
                  ? "CPD Practitioner Certificate Unlocked → Issue Now"
                  : "View CPD Certificate Unlock Status →"}
              </span>
            </Link>
          </div>
        </form>
      </section>
    </div>
  );
}
