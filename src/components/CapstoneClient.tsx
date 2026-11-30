"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { getCapstoneExam } from "@/data/curriculum";
import { getDisciplineInfo } from "@/data/disciplines";
import { generateClientUuid, type CapstoneFeedbackItem } from "@/lib/progress-core";
import { useAcademyState } from "@/components/AcademyStateProvider";
import { DrawingSheet } from "@/components/DrawingSheet";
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

function buildCapstoneResult(exam: CapstoneExam, record: CapstoneRecord) {
  return {
    correctCount: record.correctCount,
    passed: record.passed,
    feedback: exam.statements.map((s) => ({
      id: s.id,
      clauseRef: s.clauseRef,
      isTrap: s.isTrap,
      wasSelected: record.selectedTrapIds.includes(s.id),
      explanation: s.explanation,
    })),
  };
}

export function CapstoneClient() {
  const { summary } = useAcademyState();
  const disciplineSlug = summary.user.primaryDiscipline;
  const discipline = getDisciplineInfo(disciplineSlug);
  const exam = getCapstoneExam(disciplineSlug);
  const existingCapstone = summary.capstones[disciplineSlug] ?? null;

  return (
    <CapstoneWorkspaceInner
      key={disciplineSlug}
      exam={exam}
      discipline={discipline}
      existingCapstone={existingCapstone}
      reliabilityLogsCount={summary.reliabilityLogsCount}
      eligibility={summary.eligibility}
    />
  );
}

function CapstoneWorkspaceInner({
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
  const { mode, submitCapstone, saveReliabilityLog } = useAcademyState();

  // Capstone Exam State
  const [draftSelectedIds, setDraftSelectedIds] = useState<string[] | null>(null);
  const [draftReflection, setDraftReflection] = useState<string | null>(null);
  const [examSubmitting, setExamSubmitting] = useState(false);
  const [examError, setExamError] = useState<string | null>(null);
  const [examRetryable, setExamRetryable] = useState(false);
  const [examFieldErrors, setExamFieldErrors] = useState<Record<string, string>>({});
  const [submittedResult, setSubmittedResult] = useState<{
    correctCount: number;
    passed: boolean;
    feedback: CapstoneFeedbackItem[];
  } | null>(null);

  const examRequestIdRef = useRef<string>(generateClientUuid());

  const selectedIds = draftSelectedIds ?? existingCapstone?.selectedTrapIds ?? [];
  const reflectionSummary = draftReflection ?? existingCapstone?.reflectionSummary ?? "";
  const examResult =
    submittedResult ?? (existingCapstone ? buildCapstoneResult(exam, existingCapstone) : null);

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
  const [logSuccessBanner, setLogSuccessBanner] = useState<string | null>(null);

  const logRequestIdRef = useRef<string>(generateClientUuid());

  function toggleStatement(id: string) {
    setExamError(null);
    setExamFieldErrors((p) => ({ ...p, selectedTrapIds: "" }));
    examRequestIdRef.current = generateClientUuid();
    const current = draftSelectedIds ?? existingCapstone?.selectedTrapIds ?? [];
    if (current.includes(id)) {
      setDraftSelectedIds(current.filter((item) => item !== id));
    } else if (current.length < 3) {
      setDraftSelectedIds([...current, id]);
    }
  }

  async function handleSubmitCapstone() {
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
      const res = await submitCapstone(
        discipline.slug,
        selectedIds,
        trimmedRef,
        examRequestIdRef.current
      );
      if (!res.ok) {
        if (res.fieldErrors) setExamFieldErrors(res.fieldErrors);
        setExamError(res.error);
        setExamRetryable(Boolean(res.retryable));
        return;
      }

      setSubmittedResult({
        correctCount: res.correctCount,
        passed: res.passed,
        feedback: res.feedback,
      });
    } finally {
      setExamSubmitting(false);
    }
  }

  async function handleSubmitReliabilityLog(e?: FormEvent) {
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
      const res = await saveReliabilityLog({
        projectReference: projectReference.trim(),
        disciplineSlug: discipline.slug,
        aiToolUsed: aiToolUsed.trim(),
        taskSummary: taskSummary.trim(),
        dipSampleChecks: dipSampleChecks.trim(),
        humanSignOffNotes: humanSignOffNotes.trim(),
        confidenceRating,
        clientRequestId: logRequestIdRef.current,
      });
      if (!res.ok) {
        if (res.fieldErrors) setLogFieldErrors(res.fieldErrors);
        setLogError(res.error);
        setLogRetryable(Boolean(res.retryable));
        return;
      }

      setLogSuccessBanner(
        mode === "authenticated"
          ? "Written Reliability Decision synced to your private cloud register. Open the AI Toolkit to issue your CPD Certificate."
          : "Written Reliability Decision saved locally in this browser. Open the AI Toolkit to issue your CPD Certificate or enable optional Cloud Sync."
      );
      setProjectReference("");
      setTaskSummary("");
      setDipSampleChecks("");
      setHumanSignOffNotes("");
      logRequestIdRef.current = generateClientUuid();
    } finally {
      setLogSubmitting(false);
    }
  }

  const registerBadgeLabel =
    mode === "authenticated"
      ? `${reliabilityLogsCount} synced in cloud register`
      : `${reliabilityLogsCount} saved in local register`;

  return (
    <div className="space-y-8">
      {/* C-00: Capstone Header */}
      <DrawingSheet
        code={`C-00 · ${discipline.code} Capstone`}
        rightTag="25 min exam + 5 min log"
        ariaLabel="Practical Capstone overview"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="border border-[var(--warn)] bg-[var(--warn-tint)] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
            Part 3 · Practical capstone · {discipline.name}
          </span>
          <span className="font-mono text-xs text-[var(--fg-3)]">
            25 min exam + 5 min RICS log
          </span>
        </div>
        <h1 className="mt-3 font-display text-2xl font-bold text-[var(--fg)] sm:text-3xl">
          {exam.title}.
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[var(--fg-2)]">{exam.scenarioContext}</p>
        <div className="mt-4">
          <HumanSignOffNotice compact />
        </div>
      </DrawingSheet>

      {/* C-01: Step 1 Spot 3 Planted Traps Exam */}
      <DrawingSheet
        code="C-01 · Spot 3 Traps"
        rightTag={`${selectedIds.length} / 3 Flagged`}
        ariaLabel="Spot 3 Planted Traps Exam"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule)] pb-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
              Step 1 · Spot 3 planted traps
            </p>
            <h2 className="mt-0.5 font-display text-xl font-bold text-[var(--fg)]">
              {exam.aiDraftHeader}
            </h2>
          </div>
          <span className="border border-[var(--rule-2)] bg-[var(--surface-2)] px-3 py-1 font-mono text-xs font-semibold tabular-nums text-[var(--fg)]">
            {selectedIds.length} / 3 traps flagged
          </span>
        </div>

        {examResult ? (
          <div
            id="capstone-result-banner"
            className={`mt-4 border border-l-2 p-4 text-sm ${
              examResult.passed
                ? "border-[var(--ok)] bg-[var(--ok-tint)]"
                : "border-[var(--warn)] bg-[var(--warn-tint)]"
            }`}
          >
            <div className="flex items-start gap-2.5">
              {examResult.passed ? (
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--ok)]" />
              ) : (
                <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-[var(--warn)]" />
              )}
              <div>
                <p className="font-semibold text-[var(--fg)]">
                  {examResult.passed
                    ? `Capstone passed (3/3 planted traps identified for ${discipline.shortName}).`
                    : `You caught ${examResult.correctCount} of 3 planted traps — review the feedback below and re-submit.`}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[var(--fg-2)]">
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
                onRetry={() => void handleSubmitCapstone()}
                retrying={examSubmitting}
              />
            ) : (
              <div
                role="alert"
                className="border border-[var(--danger)] border-l-2 bg-[var(--danger-tint)] px-4 py-3 text-xs text-[var(--fg)]"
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
                className={`border p-4 transition ${
                  isSelected
                    ? "border-[var(--warn)] bg-[var(--warn-tint)]"
                    : "border-[var(--rule)] bg-[var(--bg)] hover:border-[var(--rule-2)]"
                }`}
              >
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleStatement(stmt.id)}
                    className="mt-1 h-4 w-4 shrink-0 accent-[var(--warn)]"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-[var(--fg)]">
                        {stmt.clauseRef}
                      </span>
                      {fb ? (
                        <span
                          className={`inline-flex items-center gap-1 border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                            fb.isTrap
                              ? "border-[var(--danger)] bg-[var(--danger-tint)] text-[var(--danger)]"
                              : "border-[var(--ok)] bg-[var(--ok-tint)] text-[var(--ok)]"
                          }`}
                        >
                          {fb.isTrap ? (
                            <>
                              <XCircle className="h-3 w-3" /> Planted trap
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="h-3 w-3" /> Verified statement
                            </>
                          )}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--fg-2)]">{stmt.text}</p>
                    {fb ? (
                      <p className="mt-2 border border-[var(--rule)] bg-[var(--surface-2)] px-3 py-2 text-xs leading-relaxed text-[var(--fg-2)]">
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
          <p className="mt-2 text-xs text-[var(--danger)]">{examFieldErrors.selectedTrapIds}</p>
        ) : null}

        {/* Brief Reflection Input with Redaction Reminder */}
        <div className="mt-6 space-y-3 border-t border-[var(--rule)] pt-5">
          <ConfidentialityRedactionNotice compact />
          <div>
            <label
              htmlFor="capstone-reflection"
              className="block font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
            >
              Handover &amp; verification note (min. 15 characters — redacted terms only)
            </label>
            <textarea
              id="capstone-reflection"
              rows={3}
              value={reflectionSummary}
              onChange={(e) => {
                setDraftReflection(e.target.value);
                setExamFieldErrors((p) => ({ ...p, reflectionSummary: "" }));
                examRequestIdRef.current = generateClientUuid();
              }}
              placeholder="Briefly explain what qualified sign-offs or deterministic tools you would use before handing this memo to the next discipline..."
              className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-3)] focus:border-[var(--warn)] focus:outline-none"
            />
            {examFieldErrors.reflectionSummary ? (
              <p className="mt-1 text-xs text-[var(--danger)]">
                {examFieldErrors.reflectionSummary}
              </p>
            ) : null}
          </div>

          <button
            type="button"
            id="submit-capstone-btn"
            onClick={() => void handleSubmitCapstone()}
            disabled={examSubmitting}
            className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[var(--fg)] bg-[var(--fg)] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--bg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {examSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Grading capstone exam...</span>
              </>
            ) : (
              <span>{examResult ? "Re-submit capstone exam" : "Submit capstone exam"}</span>
            )}
          </button>
        </div>
      </DrawingSheet>

      {/* C-02: Step 2 Written Reliability Decision Form */}
      <DrawingSheet
        code="C-02 · Reliability Decision"
        rightTag="RICS Governance"
        ariaLabel="Record Written Reliability Decision"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--rule)] pb-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
              Step 2 · RICS governance requirement
            </p>
            <h2 className="mt-0.5 font-display text-xl font-bold text-[var(--fg)]">
              Record your written reliability decision.
            </h2>
          </div>
          <span
            className={`border px-3 py-1 font-mono text-xs font-semibold ${
              reliabilityLogsCount > 0
                ? "border-[var(--ok)] bg-[var(--ok-tint)] text-[var(--ok)]"
                : "border-[var(--rule-2)] bg-[var(--surface-2)] text-[var(--fg-2)]"
            }`}
          >
            {registerBadgeLabel}
          </span>
        </div>

        <div className="mt-4">
          <ConfidentialityRedactionNotice />
        </div>

        {logSuccessBanner ? (
          <div className="mt-4 flex flex-col gap-3 border border-[var(--ok)] border-l-2 bg-[var(--ok-tint)] p-4 text-xs text-[var(--fg)] sm:flex-row sm:items-center sm:justify-between">
            <p className="font-medium leading-relaxed">{logSuccessBanner}</p>
            <Link
              href="/toolkit#certificates"
              className="inline-flex shrink-0 items-center gap-1.5 border border-[var(--ok)] bg-[var(--bg)] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--ok)] hover:bg-[var(--sel)]"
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
                onRetry={() => void handleSubmitReliabilityLog()}
                retrying={logSubmitting}
              />
            ) : (
              <div
                role="alert"
                className="border border-[var(--danger)] border-l-2 bg-[var(--danger-tint)] px-4 py-3 text-xs text-[var(--fg)]"
              >
                {logError}
              </div>
            )}
          </div>
        ) : null}

        <form onSubmit={handleSubmitReliabilityLog} noValidate className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="cap-log-ref"
                className="block font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
              >
                Redacted project / task reference
              </label>
              <input
                id="cap-log-ref"
                type="text"
                value={projectReference}
                onChange={(e) => {
                  setProjectReference(e.target.value);
                  setLogFieldErrors((p) => ({ ...p, projectReference: "" }));
                  logRequestIdRef.current = generateClientUuid();
                }}
                placeholder="e.g., [SITE-ALPHA] Pre-DA Controls Review"
                className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-3)] focus:border-[var(--warn)] focus:outline-none"
              />
              {logFieldErrors.projectReference ? (
                <p className="mt-1 text-xs text-[var(--danger)]">
                  {logFieldErrors.projectReference}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="cap-log-tool"
                className="block font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
              >
                Approved AI tool used
              </label>
              <input
                id="cap-log-tool"
                type="text"
                value={aiToolUsed}
                onChange={(e) => {
                  setAiToolUsed(e.target.value);
                  setLogFieldErrors((p) => ({ ...p, aiToolUsed: "" }));
                  logRequestIdRef.current = generateClientUuid();
                }}
                className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] focus:border-[var(--warn)] focus:outline-none"
              />
              {logFieldErrors.aiToolUsed ? (
                <p className="mt-1 text-xs text-[var(--danger)]">{logFieldErrors.aiToolUsed}</p>
              ) : null}
            </div>
          </div>

          <div>
            <label
              htmlFor="cap-log-task"
              className="block font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
            >
              How AI assisted the task (redacted scope only)
            </label>
            <textarea
              id="cap-log-task"
              rows={2}
              value={taskSummary}
              onChange={(e) => {
                setTaskSummary(e.target.value);
                setLogFieldErrors((p) => ({ ...p, taskSummary: "" }));
                logRequestIdRef.current = generateClientUuid();
              }}
              placeholder="e.g., Extracted planning controls and flagged conditional height triggers from redacted LEP extract..."
              className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-3)] focus:border-[var(--warn)] focus:outline-none"
            />
            {logFieldErrors.taskSummary ? (
              <p className="mt-1 text-xs text-[var(--danger)]">{logFieldErrors.taskSummary}</p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="cap-log-dip"
              className="block font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
            >
              Dip-sampling &amp; independent verification completed
            </label>
            <textarea
              id="cap-log-dip"
              rows={2}
              value={dipSampleChecks}
              onChange={(e) => {
                setDipSampleChecks(e.target.value);
                setLogFieldErrors((p) => ({ ...p, dipSampleChecks: "" }));
                logRequestIdRef.current = generateClientUuid();
              }}
              placeholder="e.g., Verified 100% of statutory agency submissions verbatim, cross-checked counts in Excel, and checked height clause on official portal..."
              className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-3)] focus:border-[var(--warn)] focus:outline-none"
            />
            {logFieldErrors.dipSampleChecks ? (
              <p className="mt-1 text-xs text-[var(--danger)]">{logFieldErrors.dipSampleChecks}</p>
            ) : null}
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="cap-log-signoff"
                className="block font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
              >
                Qualified human sign-off decision &amp; limitations
              </label>
              <input
                id="cap-log-signoff"
                type="text"
                value={humanSignOffNotes}
                onChange={(e) => {
                  setHumanSignOffNotes(e.target.value);
                  setLogFieldErrors((p) => ({ ...p, humanSignOffNotes: "" }));
                  logRequestIdRef.current = generateClientUuid();
                }}
                placeholder="e.g., Draft reliable for internal briefing after edits; formal DA sign-off by Principal Planner."
                className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-3)] focus:border-[var(--warn)] focus:outline-none"
              />
              {logFieldErrors.humanSignOffNotes ? (
                <p className="mt-1 text-xs text-[var(--danger)]">
                  {logFieldErrors.humanSignOffNotes}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="cap-log-rating"
                className="block font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
              >
                Output reliability rating
              </label>
              <select
                id="cap-log-rating"
                value={confidenceRating}
                onChange={(e) =>
                  setConfidenceRating(e.target.value as "low" | "moderate" | "high")
                }
                className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] focus:border-[var(--warn)] focus:outline-none"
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
              className="inline-flex cursor-pointer items-center justify-center gap-2 border border-[var(--fg)] bg-[var(--fg)] px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--bg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {logSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Saving reliability log...</span>
                </>
              ) : (
                <span>Save reliability log</span>
              )}
            </button>

            <Link
              href="/toolkit#certificates"
              className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-[0.04em] text-[var(--warn)] hover:underline"
            >
              <Award className="h-4 w-4" />
              <span>
                {eligibility.practitionerEligible
                  ? "CPD Practitioner ready — Issue now"
                  : "View CPD certificate status"}
              </span>
            </Link>
          </div>
        </form>
      </DrawingSheet>
    </div>
  );
}
