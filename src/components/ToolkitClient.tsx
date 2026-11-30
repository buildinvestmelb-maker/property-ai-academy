"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  Award,
  Check,
  CheckCircle2,
  Cloud,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Lock,
  Trash2,
} from "lucide-react";
import { DISCIPLINES, getDisciplineInfo } from "@/data/disciplines";
import { generateClientUuid } from "@/lib/progress-core";
import { useAcademyState } from "@/components/AcademyStateProvider";
import { DrawingSheet } from "@/components/DrawingSheet";
import {
  ConfidentialityRedactionNotice,
  HumanSignOffNotice,
  ServiceRetryBanner,
} from "@/components/GuardrailBanners";
import type { BadgeTier, DisciplineSlug, PromptComparison } from "@/data/types";

export interface ToolkitPromptItem extends PromptComparison {
  lessonTitle: string;
  lessonCode: string;
  part: string;
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function ToolkitClient({ prompts }: { prompts: ToolkitPromptItem[] }) {
  const {
    mode,
    summary,
    logs,
    saveReliabilityLog,
    deleteReliabilityLog,
    issueCertificate,
    updateLearnerName,
    openAuthModal,
  } = useAcademyState();

  const activeDiscipline = summary.user.primaryDiscipline;
  const activeDisciplineInfo = getDisciplineInfo(activeDiscipline);
  const certificates = summary.certificates;
  const eligibility = summary.eligibility;

  // Learner display name inline editor (for printed CPD certificates)
  const [draftName, setDraftName] = useState<string | null>(null);
  const [savingName, setSavingName] = useState(false);
  const [nameError, setNameError] = useState<string | null>(null);
  const [nameSavedNotice, setNameSavedNotice] = useState<string | null>(null);
  const nameInput = draftName ?? summary.user.fullName;

  // Prompt Library Filter & Copy (auto-resets cleanly when activeDiscipline changes)
  const [promptFilterOverride, setPromptFilterOverride] = useState<{
    base: DisciplineSlug;
    value: string;
  } | null>(null);
  const promptFilter =
    promptFilterOverride?.base === activeDiscipline
      ? promptFilterOverride.value
      : activeDiscipline;
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Reliability Register State
  const [projectReference, setProjectReference] = useState("");
  const [logDisciplineOverride, setLogDisciplineOverride] = useState<{
    base: DisciplineSlug;
    value: DisciplineSlug;
  } | null>(null);
  const disciplineSlug =
    logDisciplineOverride?.base === activeDiscipline
      ? logDisciplineOverride.value
      : activeDiscipline;
  const [aiToolUsed, setAiToolUsed] = useState("Approved Enterprise AI Workspace");
  const [taskSummary, setTaskSummary] = useState("");
  const [dipSampleChecks, setDipSampleChecks] = useState("");
  const [humanSignOffNotes, setHumanSignOffNotes] = useState("");
  const [confidenceRating, setConfidenceRating] = useState<"low" | "moderate" | "high">("high");
  const [savingLog, setSavingLog] = useState(false);
  const [logError, setLogError] = useState<string | null>(null);
  const [logRetryable, setLogRetryable] = useState(false);
  const [logFieldErrors, setLogFieldErrors] = useState<Record<string, string>>({});
  const [logSavedNotice, setLogSavedNotice] = useState<string | null>(null);
  const [deletingLogId, setDeletingLogId] = useState<string | null>(null);

  const logRequestIdRef = useRef<string>(generateClientUuid());

  // Certificates State
  const [issuingTier, setIssuingTier] = useState<BadgeTier | null>(null);
  const [certError, setCertError] = useState<string | null>(null);
  const [certRetryable, setCertRetryable] = useState(false);
  const certRequestIdRef = useRef<Record<BadgeTier, string>>({
    practitioner: generateClientUuid(),
    practice_champion: generateClientUuid(),
  });

  const filteredPrompts = prompts.filter((p) => {
    if (promptFilter === "all") return true;
    if (promptFilter === "shared") return p.disciplineSlug === "shared";
    return p.disciplineSlug === promptFilter || p.disciplineSlug === "shared";
  });

  async function handleSaveLearnerName(e: FormEvent) {
    e.preventDefault();
    if (savingName) return;
    setNameError(null);
    setNameSavedNotice(null);

    const trimmed = nameInput.trim();
    if (trimmed.length < 2 || !/[a-zA-Z0-9]/.test(trimmed)) {
      setNameError("Please enter a learner name with at least 2 readable characters.");
      return;
    }
    if (trimmed.length > 100) {
      setNameError("Learner name must be 100 characters or fewer.");
      return;
    }

    setSavingName(true);
    try {
      const res = await updateLearnerName(trimmed);
      if (!res.ok) {
        setNameError(res.error || "Could not update learner name right now. Please retry.");
        return;
      }
      setDraftName(null);
      setNameSavedNotice(`Certificate display name saved as "${trimmed}".`);
    } finally {
      setSavingName(false);
    }
  }

  async function copyPrompt(id: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const el = document.createElement("textarea");
      el.value = text;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
    }
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2200);
  }

  async function handleSaveLog(e?: FormEvent) {
    e?.preventDefault();
    if (savingLog) return;
    setLogError(null);
    setLogRetryable(false);
    setLogSavedNotice(null);

    const errors: Record<string, string> = {};
    if (projectReference.trim().length < 3 || !/[a-zA-Z0-9]/.test(projectReference)) {
      errors.projectReference =
        "Please enter a redacted project or task reference (minimum 3 characters).";
    }
    if (aiToolUsed.trim().length < 2) {
      errors.aiToolUsed = "Please state which approved AI tool was used.";
    }
    if (taskSummary.trim().length < 15) {
      errors.taskSummary = "Please describe how AI assisted the task (minimum 15 characters).";
    }
    if (dipSampleChecks.trim().length < 15) {
      errors.dipSampleChecks =
        "Please describe the dip-sampling or independent checks performed (minimum 15 characters).";
    }
    if (humanSignOffNotes.trim().length < 10) {
      errors.humanSignOffNotes =
        "Please record the human sign-off decision and any limitations (minimum 10 characters).";
    }

    setLogFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSavingLog(true);
    try {
      const res = await saveReliabilityLog({
        projectReference: projectReference.trim(),
        disciplineSlug,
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

      setLogSavedNotice(
        mode === "authenticated"
          ? "Written Reliability Decision synced to your private cloud register."
          : "Written Reliability Decision saved locally in this browser. Optional Cloud Sync is available anytime."
      );
      setProjectReference("");
      setTaskSummary("");
      setDipSampleChecks("");
      setHumanSignOffNotes("");
      logRequestIdRef.current = generateClientUuid();
    } finally {
      setSavingLog(false);
    }
  }

  async function handleDeleteLog(id: string) {
    if (deletingLogId) return;
    setDeletingLogId(id);
    setLogError(null);
    setLogRetryable(false);
    try {
      const res = await deleteReliabilityLog(id);
      if (!res.ok) {
        setLogError(res.error);
        setLogRetryable(Boolean(res.retryable));
      }
    } finally {
      setDeletingLogId(null);
    }
  }

  function exportLogs(format: "csv" | "md") {
    if (logs.length === 0) return;
    let content = "";
    let mime = "text/plain;charset=utf-8";
    let filename = `academy-lab-reliability-register.${format}`;

    if (format === "csv") {
      mime = "text/csv;charset=utf-8";
      const header =
        "Date,Redacted Reference,Discipline,AI Tool Used,Confidence Rating,Task Summary,Dip-Sample Checks,Human Sign-Off Notes";
      const rows = logs.map((l) =>
        [
          new Date(l.createdAt).toISOString().slice(0, 10),
          l.projectReference,
          getDisciplineInfo(l.disciplineSlug).name,
          l.aiToolUsed,
          l.confidenceRating,
          l.taskSummary,
          l.dipSampleChecks,
          l.humanSignOffNotes,
        ]
          .map(escapeCsvCell)
          .join(",")
      );
      content = [header, ...rows].join("\n");
    } else {
      mime = "text/markdown;charset=utf-8";
      filename = "academy-lab-reliability-register.md";
      content =
        "# Written Reliability Decision Register — Academy.lab (RICS AI Standard Aligned)\n\n" +
        logs
          .map(
            (l) =>
              `## ${l.projectReference} (${new Date(l.createdAt).toISOString().slice(0, 10)})\n` +
              `- **Discipline:** ${getDisciplineInfo(l.disciplineSlug).name}\n` +
              `- **Approved AI Tool:** ${l.aiToolUsed}\n` +
              `- **Reliability Rating:** ${l.confidenceRating}\n` +
              `- **Task Summary:** ${l.taskSummary}\n` +
              `- **Dip-Sampling & Checks:** ${l.dipSampleChecks}\n` +
              `- **Qualified Human Sign-Off & Limitations:** ${l.humanSignOffNotes}\n`
          )
          .join("\n---\n\n");
    }

    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  async function handleIssueCertificate(tier: BadgeTier) {
    if (issuingTier) return;
    setIssuingTier(tier);
    setCertError(null);
    setCertRetryable(false);
    try {
      const res = await issueCertificate(tier, activeDiscipline, certRequestIdRef.current[tier]);
      if (!res.ok) {
        setCertError(res.error);
        setCertRetryable(Boolean(res.retryable));
      }
    } finally {
      setIssuingTier(null);
    }
  }

  const practitionerCert = certificates.find(
    (c) => c.badgeTier === "practitioner" && c.disciplineSlug === activeDiscipline
  );
  const championCert = certificates.find(
    (c) => c.badgeTier === "practice_champion" && c.disciplineSlug === activeDiscipline
  );

  return (
    <div className="space-y-8">
      {/* T-00: Toolkit Header */}
      <DrawingSheet
        code="T-00 · Personal Workspace"
        rightTag={mode === "authenticated" ? "Cloud Synced" : "Local Storage"}
        ariaLabel="Personal AI Toolkit header"
      >
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
          Academy.lab · AI toolkit &amp; governance register
        </p>
        <h1 className="mt-1 font-display text-2xl font-bold text-[var(--fg)] sm:text-3xl">
          Personal AI toolkit, reliability register and CPD certificates.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--fg-2)]">
          Copy structured Role Project Prompts for{" "}
          <strong className="font-semibold text-[var(--fg)]">{activeDisciplineInfo.name}</strong>,
          record and export your RICS Written Reliability Decision logs, and issue or print your
          named, dated, role-tagged CPD completion certificates.
        </p>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--rule)] pt-4">
          <div className="flex flex-wrap gap-2 text-xs">
            <a
              href="#certificates"
              className="border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--fg)] hover:border-[var(--warn)] hover:text-[var(--warn)]"
            >
              CPD Certificates ({certificates.length})
            </a>
            <a
              href="#reliability-register"
              className="border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--fg)] hover:border-[var(--warn)] hover:text-[var(--warn)]"
            >
              Reliability Register ({logs.length})
            </a>
            <a
              href="#prompt-library"
              className="border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--fg)] hover:border-[var(--warn)] hover:text-[var(--warn)]"
            >
              Prompt Library ({filteredPrompts.length})
            </a>
          </div>

          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.04em] text-[var(--fg-3)]">
            <span>
              {mode === "authenticated"
                ? "Synced to your private cloud account"
                : "Saved locally in this browser · optional Cloud Sync available"}
            </span>
            {mode === "guest" ? (
              <button
                type="button"
                onClick={() => openAuthModal("register")}
                className="inline-flex cursor-pointer items-center gap-1 border border-[var(--rule-2)] px-2 py-1 text-[var(--fg)] hover:border-[var(--warn)] hover:text-[var(--warn)]"
              >
                <Cloud className="h-3 w-3 text-[var(--warn)]" aria-hidden="true" />
                <span>Sync</span>
              </button>
            ) : null}
          </div>
        </div>
      </DrawingSheet>

      {/* T-01: CPD Completion Certificates */}
      <DrawingSheet
        id="certificates"
        code="T-01 · CPD Certificates"
        rightTag={activeDisciplineInfo.code}
        ariaLabel="CPD Completion Certificates"
      >
        <div className="border-b border-[var(--rule)] pb-4">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
            Named, dated &amp; role-tagged credentials
          </p>
          <h2 className="mt-0.5 font-display text-xl font-bold text-[var(--fg)]">
            CPD completion certificates ({activeDisciplineInfo.shortName}).
          </h2>
        </div>

        {/* Inline Learner Display Name Editor */}
        <form
          onSubmit={handleSaveLearnerName}
          noValidate
          className="mt-4 border border-[var(--rule)] bg-[var(--bg)] p-4"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="min-w-0 flex-1">
              <label
                htmlFor="learner-cert-name"
                className="block font-mono text-[10px] font-medium uppercase tracking-[0.06em] text-[var(--fg-3)]"
              >
                Learner name printed on CPD certificates
              </label>
              <input
                id="learner-cert-name"
                type="text"
                value={nameInput}
                onChange={(e) => {
                  setDraftName(e.target.value);
                  setNameError(null);
                  setNameSavedNotice(null);
                }}
                placeholder="Enter your name before issuing a certificate"
                className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg-2)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-3)] focus:border-[var(--warn)] focus:outline-none"
              />
            </div>
            <button
              type="submit"
              id="save-learner-name-btn"
              disabled={savingName}
              className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 border border-[var(--rule-2)] bg-[var(--surface-2)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--fg)] transition hover:border-[var(--fg)] disabled:opacity-50"
            >
              {savingName ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
              <span>Save name</span>
            </button>
          </div>
          {nameError ? (
            <p className="mt-1.5 text-xs text-[var(--danger)]">{nameError}</p>
          ) : null}
          {nameSavedNotice ? (
            <p className="mt-1.5 text-xs text-[var(--ok)]">{nameSavedNotice}</p>
          ) : null}
        </form>

        {certError ? (
          <div className="mt-4">
            {certRetryable ? (
              <ServiceRetryBanner
                message={certError}
                onRetry={() => void handleIssueCertificate("practitioner")}
                retrying={issuingTier !== null}
              />
            ) : (
              <div
                role="alert"
                className="border border-[var(--danger)] border-l-2 bg-[var(--danger-tint)] px-4 py-3 text-xs text-[var(--fg)]"
              >
                {certError}
              </div>
            )}
          </div>
        ) : null}

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {/* Practitioner Certificate Card */}
          <div className="flex flex-col justify-between border border-[var(--rule)] bg-[var(--bg)] p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--fg)]">
                  Parts 1–3 · Practitioner badge
                </span>
                {practitionerCert ? (
                  <span className="inline-flex items-center gap-1 border border-[var(--ok)] bg-[var(--ok-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--ok)]">
                    <CheckCircle2 className="h-3 w-3" /> Issued
                  </span>
                ) : eligibility.practitionerEligible ? (
                  <span className="inline-flex items-center gap-1 border border-[var(--warn)] bg-[var(--warn-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--warn)]">
                    Ready to issue
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 border border-[var(--rule-2)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[10px] font-medium uppercase text-[var(--fg-3)]">
                    <Lock className="h-3 w-3" /> Locked
                  </span>
                )}
              </div>

              <h3 className="mt-2 font-display text-lg font-bold text-[var(--fg)]">
                CPD Practitioner Certificate
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--fg-2)]">
                4.0–4.5 CPD hours · {activeDisciplineInfo.name} · RICS Responsible Use of AI
                governance and capstone verified.
              </p>

              {!eligibility.practitionerEligible && !practitionerCert ? (
                <ul className="mt-3 space-y-1.5 text-xs text-[var(--fg-2)]">
                  {eligibility.practitionerMissing.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--warn)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <div className="mt-5">
              {practitionerCert ? (
                <Link
                  href={`/certificates/${practitionerCert.id}`}
                  className="inline-flex w-full items-center justify-center gap-2 border border-[var(--ok)] bg-[var(--ok-tint)] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--ok)] transition hover:bg-[var(--sel)]"
                >
                  <Award className="h-4 w-4" />
                  <span>View &amp; print ({practitionerCert.certificateCode})</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <button
                  type="button"
                  id="issue-practitioner-cert-btn"
                  disabled={!eligibility.practitionerEligible || issuingTier !== null}
                  onClick={() => void handleIssueCertificate("practitioner")}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-[var(--fg)] bg-[var(--fg)] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--bg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:border-[var(--rule-2)] disabled:bg-[var(--surface-2)] disabled:text-[var(--fg-3)]"
                >
                  {issuingTier === "practitioner" ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Issuing certificate...</span>
                    </>
                  ) : eligibility.practitionerEligible ? (
                    <>
                      <Award className="h-4 w-4" />
                      <span>Issue Practitioner CPD Certificate</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      <span>Complete remaining steps</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Practice Champion Certificate Card */}
          <div className="flex flex-col justify-between border border-[var(--rule)] bg-[var(--bg)] p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--fg)]">
                  Part 4 · Practice Champion badge
                </span>
                {championCert ? (
                  <span className="inline-flex items-center gap-1 border border-[var(--ok)] bg-[var(--ok-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--ok)]">
                    <CheckCircle2 className="h-3 w-3" /> Issued
                  </span>
                ) : eligibility.practiceChampionEligible ? (
                  <span className="inline-flex items-center gap-1 border border-[var(--warn)] bg-[var(--warn-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--warn)]">
                    Ready to issue
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 border border-[var(--rule-2)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[10px] font-medium uppercase text-[var(--fg-3)]">
                    <Lock className="h-3 w-3" /> Locked
                  </span>
                )}
              </div>

              <h3 className="mt-2 font-display text-lg font-bold text-[var(--fg)]">
                Practice Champion Certificate
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--fg-2)]">
                5.5–6.0 CPD hours · Covers shared <code className="font-mono text-[var(--fg)]">SKILL.md</code>{" "}
                playbooks, deterministic check scripts, RAG risk registers, and 20-case golden
                evaluation suites.
              </p>

              {!eligibility.practiceChampionEligible && !championCert ? (
                <ul className="mt-3 space-y-1.5 text-xs text-[var(--fg-2)]">
                  {eligibility.practiceChampionMissing.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--warn)]" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            <div className="mt-5">
              {championCert ? (
                <Link
                  href={`/certificates/${championCert.id}`}
                  className="inline-flex w-full items-center justify-center gap-2 border border-[var(--fg)] bg-[var(--fg)] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--bg)] transition hover:opacity-90"
                >
                  <Award className="h-4 w-4" />
                  <span>View &amp; print ({championCert.certificateCode})</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <button
                  type="button"
                  id="issue-champion-cert-btn"
                  disabled={!eligibility.practiceChampionEligible || issuingTier !== null}
                  onClick={() => void handleIssueCertificate("practice_champion")}
                  className="inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-[var(--fg)] bg-[var(--fg)] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--bg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:border-[var(--rule-2)] disabled:bg-[var(--surface-2)] disabled:text-[var(--fg-3)]"
                >
                  {issuingTier === "practice_champion" ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Issuing champion badge...</span>
                    </>
                  ) : eligibility.practiceChampionEligible ? (
                    <>
                      <Award className="h-4 w-4" />
                      <span>Issue Practice Champion Certificate</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      <span>Complete Part 4 to unlock</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* All Previously Issued Certificates */}
        {certificates.length > 0 ? (
          <div className="mt-5 border-t border-[var(--rule)] pt-4">
            <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--fg-3)]">
              Issued certificates ({certificates.length})
            </h3>
            <div className="mt-2.5 space-y-2">
              {certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="flex flex-col gap-2 border border-[var(--rule)] bg-[var(--bg)] px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--fg)]">
                      {cert.badgeTier === "practice_champion"
                        ? "Practice Champion"
                        : "CPD Practitioner"}{" "}
                      · {cert.disciplineLabel}
                    </p>
                    <p className="font-mono text-[11px] text-[var(--fg-3)]">
                      {cert.certificateCode} · {cert.learnerName} · {cert.cpdHours.toFixed(1)} CPD
                      hrs · Issued {new Date(cert.issuedAt).toLocaleDateString("en-AU")}
                    </p>
                  </div>
                  <Link
                    href={`/certificates/${cert.id}`}
                    className="inline-flex items-center gap-1.5 border border-[var(--rule-2)] bg-[var(--bg-2)] px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--fg)] hover:border-[var(--warn)] hover:text-[var(--warn)]"
                  >
                    <span>Open printable view</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </DrawingSheet>

      {/* T-02: Written Reliability Decision Register */}
      <DrawingSheet
        id="reliability-register"
        code="T-02 · Reliability Register"
        rightTag="RICS AI Log"
        ariaLabel="Written Reliability Decision Register"
      >
        <div className="flex flex-col gap-3 border-b border-[var(--rule)] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
              March 2026 RICS Responsible Use of AI log
            </p>
            <h2 className="mt-0.5 font-display text-xl font-bold text-[var(--fg)]">
              Written reliability decision register.
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => exportLogs("md")}
              disabled={logs.length === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--fg)] transition hover:border-[var(--fg)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Markdown</span>
            </button>
            <button
              type="button"
              onClick={() => exportLogs("csv")}
              disabled={logs.length === 0}
              className="inline-flex cursor-pointer items-center gap-1.5 border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.04em] text-[var(--fg)] transition hover:border-[var(--fg)] disabled:cursor-not-allowed disabled:opacity-45"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="mt-4">
          <ConfidentialityRedactionNotice />
        </div>

        {logSavedNotice ? (
          <div className="mt-4 border border-[var(--ok)] border-l-2 bg-[var(--ok-tint)] px-4 py-3 text-xs font-medium text-[var(--ok)]">
            {logSavedNotice}
          </div>
        ) : null}

        {logError ? (
          <div className="mt-4">
            {logRetryable ? (
              <ServiceRetryBanner
                message={logError}
                onRetry={() => void handleSaveLog()}
                retrying={savingLog}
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

        <form
          onSubmit={handleSaveLog}
          noValidate
          className="mt-5 space-y-4 border border-[var(--rule)] bg-[var(--bg)] p-4"
        >
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--fg)]">
            Log a new written reliability decision
          </p>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label
                htmlFor="tk-log-ref"
                className="block font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
              >
                Redacted reference
              </label>
              <input
                id="tk-log-ref"
                type="text"
                value={projectReference}
                onChange={(e) => {
                  setProjectReference(e.target.value);
                  setLogFieldErrors((p) => ({ ...p, projectReference: "" }));
                  logRequestIdRef.current = generateClientUuid();
                }}
                placeholder="[SITE-ALPHA] Tender Review"
                className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg-2)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-3)] focus:border-[var(--warn)] focus:outline-none"
              />
              {logFieldErrors.projectReference ? (
                <p className="mt-1 text-xs text-[var(--danger)]">
                  {logFieldErrors.projectReference}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="tk-log-disc"
                className="block font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
              >
                Discipline
              </label>
              <select
                id="tk-log-disc"
                value={disciplineSlug}
                onChange={(e) =>
                  setLogDisciplineOverride({
                    base: activeDiscipline,
                    value: e.target.value as DisciplineSlug,
                  })
                }
                className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg-2)] px-3 py-2 text-sm text-[var(--fg)] focus:border-[var(--warn)] focus:outline-none"
              >
                {DISCIPLINES.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="tk-log-tool"
                className="block font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
              >
                Approved AI tool used
              </label>
              <input
                id="tk-log-tool"
                type="text"
                value={aiToolUsed}
                onChange={(e) => {
                  setAiToolUsed(e.target.value);
                  setLogFieldErrors((p) => ({ ...p, aiToolUsed: "" }));
                  logRequestIdRef.current = generateClientUuid();
                }}
                className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg-2)] px-3 py-2 text-sm text-[var(--fg)] focus:border-[var(--warn)] focus:outline-none"
              />
              {logFieldErrors.aiToolUsed ? (
                <p className="mt-1 text-xs text-[var(--danger)]">{logFieldErrors.aiToolUsed}</p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="tk-log-task"
                className="block font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
              >
                How AI assisted the task
              </label>
              <textarea
                id="tk-log-task"
                rows={2}
                value={taskSummary}
                onChange={(e) => {
                  setTaskSummary(e.target.value);
                  setLogFieldErrors((p) => ({ ...p, taskSummary: "" }));
                  logRequestIdRef.current = generateClientUuid();
                }}
                placeholder="Describe the redacted drafting or extraction step..."
                className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg-2)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-3)] focus:border-[var(--warn)] focus:outline-none"
              />
              {logFieldErrors.taskSummary ? (
                <p className="mt-1 text-xs text-[var(--danger)]">{logFieldErrors.taskSummary}</p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="tk-log-dip"
                className="block font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
              >
                Dip-sampling &amp; independent checks
              </label>
              <textarea
                id="tk-log-dip"
                rows={2}
                value={dipSampleChecks}
                onChange={(e) => {
                  setDipSampleChecks(e.target.value);
                  setLogFieldErrors((p) => ({ ...p, dipSampleChecks: "" }));
                  logRequestIdRef.current = generateClientUuid();
                }}
                placeholder="Record sample rate and deterministic/source checks..."
                className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg-2)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-3)] focus:border-[var(--warn)] focus:outline-none"
              />
              {logFieldErrors.dipSampleChecks ? (
                <p className="mt-1 text-xs text-[var(--danger)]">
                  {logFieldErrors.dipSampleChecks}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="tk-log-signoff"
                className="block font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
              >
                Qualified human sign-off decision &amp; limitations
              </label>
              <input
                id="tk-log-signoff"
                type="text"
                value={humanSignOffNotes}
                onChange={(e) => {
                  setHumanSignOffNotes(e.target.value);
                  setLogFieldErrors((p) => ({ ...p, humanSignOffNotes: "" }));
                  logRequestIdRef.current = generateClientUuid();
                }}
                placeholder="e.g., Approved for internal review after Excel verification; final valuation by API Valuer."
                className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg-2)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-3)] focus:border-[var(--warn)] focus:outline-none"
              />
              {logFieldErrors.humanSignOffNotes ? (
                <p className="mt-1 text-xs text-[var(--danger)]">
                  {logFieldErrors.humanSignOffNotes}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="tk-log-rating"
                className="block font-mono text-[10px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
              >
                Reliability rating
              </label>
              <select
                id="tk-log-rating"
                value={confidenceRating}
                onChange={(e) =>
                  setConfidenceRating(e.target.value as "low" | "moderate" | "high")
                }
                className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg-2)] px-3 py-2 text-sm text-[var(--fg)] focus:border-[var(--warn)] focus:outline-none"
              >
                <option value="high">High — Verified with edits</option>
                <option value="moderate">Moderate — Specialist follow-up</option>
                <option value="low">Low — Rejected / Re-run manually</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            id="toolkit-save-log-btn"
            disabled={savingLog}
            className="inline-flex cursor-pointer items-center gap-2 border border-[var(--fg)] bg-[var(--fg)] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--bg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {savingLog ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Saving reliability log...</span>
              </>
            ) : (
              <span>Save reliability log</span>
            )}
          </button>
        </form>

        {/* Saved Logs List */}
        <div className="mt-5 space-y-3">
          {logs.length === 0 ? (
            <p className="border border-dashed border-[var(--rule-2)] p-5 text-center text-xs text-[var(--fg-3)]">
              No Written Reliability Decisions logged yet. Save your first redacted decision above
              to start your RICS-aligned audit trail.
            </p>
          ) : (
            logs.map((log) => (
              <article
                key={log.id}
                className="border border-[var(--rule)] bg-[var(--bg)] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-[var(--fg)]">
                        {log.projectReference}
                      </h3>
                      <span className="border border-[var(--rule-2)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[10px] font-medium text-[var(--fg-2)]">
                        {getDisciplineInfo(log.disciplineSlug).shortName}
                      </span>
                      <span className="border border-[var(--ok)] bg-[var(--ok-tint)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[var(--ok)]">
                        {log.confidenceRating}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-[var(--fg-3)]">
                      {log.aiToolUsed} · Logged{" "}
                      {new Date(log.createdAt).toLocaleDateString("en-AU")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteLog(log.id)}
                    disabled={deletingLogId === log.id}
                    aria-label={`Delete log ${log.projectReference}`}
                    className="inline-flex cursor-pointer items-center gap-1 border border-transparent px-2 py-1 font-mono text-[11px] text-[var(--fg-3)] transition hover:border-[var(--danger)] hover:text-[var(--danger)] disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
                <dl className="mt-3 grid gap-3 border-t border-[var(--rule)] pt-3 text-xs text-[var(--fg-2)] sm:grid-cols-3">
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.05em] text-[var(--fg-3)]">
                      AI scope
                    </dt>
                    <dd className="mt-1 leading-relaxed">{log.taskSummary}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.05em] text-[var(--fg-3)]">
                      Dip-sampling &amp; checks
                    </dt>
                    <dd className="mt-1 leading-relaxed">{log.dipSampleChecks}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[10px] uppercase tracking-[0.05em] text-[var(--fg-3)]">
                      Human sign-off
                    </dt>
                    <dd className="mt-1 leading-relaxed">{log.humanSignOffNotes}</dd>
                  </div>
                </dl>
              </article>
            ))
          )}
        </div>
      </DrawingSheet>

      {/* T-03: Role-Specific Copyable Project Prompts */}
      <DrawingSheet
        id="prompt-library"
        code="T-03 · Prompt Library"
        rightTag={`${filteredPrompts.length} Templates`}
        ariaLabel="Role Prompt Library"
      >
        <div className="flex flex-col gap-3 border-b border-[var(--rule)] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
              Copy &amp; run in your approved workplace AI tool
            </p>
            <h2 className="mt-0.5 font-display text-xl font-bold text-[var(--fg)]">
              Role-specific structured project prompts.
            </h2>
          </div>
          <select
            aria-label="Filter prompt library by discipline"
            value={promptFilter}
            onChange={(e) =>
              setPromptFilterOverride({
                base: activeDiscipline,
                value: e.target.value,
              })
            }
            className="border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-2 text-xs font-medium text-[var(--fg)] focus:border-[var(--warn)] focus:outline-none"
          >
            <option value={activeDiscipline}>
              Active field: {activeDisciplineInfo.shortName} + Shared Core
            </option>
            <option value="all">All 7 disciplines + Shared Core ({prompts.length})</option>
            <option value="shared">Shared Core &amp; Practice Champion only</option>
            {DISCIPLINES.filter((d) => d.slug !== activeDiscipline).map((d) => (
              <option key={d.slug} value={d.slug}>
                {d.name} + Shared Core
              </option>
            ))}
          </select>
        </div>

        <div className="mt-5 space-y-4">
          {filteredPrompts.map((p) => (
            <article
              key={p.id}
              className="border border-[var(--rule)] bg-[var(--bg)] p-4"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
                    {p.lessonCode} ·{" "}
                    {p.disciplineSlug === "shared"
                      ? "Shared Core"
                      : getDisciplineInfo(p.disciplineSlug).shortName}
                  </span>
                  <h3 className="font-display text-base font-bold text-[var(--fg)]">{p.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => void copyPrompt(p.id, p.structuredPrompt)}
                  className={`inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.05em] transition ${
                    copiedId === p.id
                      ? "border-[var(--ok)] bg-[var(--ok-tint)] text-[var(--ok)]"
                      : "border-[var(--fg)] bg-[var(--fg)] text-[var(--bg)] hover:opacity-90"
                  }`}
                >
                  {copiedId === p.id ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy prompt</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-3 max-h-56 overflow-x-auto overflow-y-auto border border-[var(--rule)] bg-[var(--bg-2)] p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[var(--fg)]">
                {p.structuredPrompt}
              </pre>
              <div className="mt-3">
                <HumanSignOffNotice compact />
              </div>
            </article>
          ))}
        </div>
      </DrawingSheet>
    </div>
  );
}
