"use client";

import { useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Loader2,
  Lock,
  Sparkles,
  Trash2,
} from "lucide-react";
import { DISCIPLINES, getDisciplineInfo } from "@/data/disciplines";
import {
  ConfidentialityRedactionNotice,
  HumanSignOffNotice,
  ServiceRetryBanner,
} from "@/components/GuardrailBanners";
import type {
  BadgeTier,
  CertificateEligibility,
  CertificateRecord,
  DisciplineSlug,
  PromptComparison,
  ReliabilityLogRecord,
} from "@/data/types";

interface ToolkitPromptItem extends PromptComparison {
  lessonTitle: string;
  lessonCode: string;
  part: string;
}

function makeRequestId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function escapeCsvCell(value: string): string {
  const safe = value.replace(/"/g, '""');
  return `"${safe}"`;
}

export function ToolkitClient({
  activeDiscipline,
  prompts,
  initialLogs,
  initialCertificates,
  eligibility,
}: {
  activeDiscipline: DisciplineSlug;
  prompts: ToolkitPromptItem[];
  initialLogs: ReliabilityLogRecord[];
  initialCertificates: CertificateRecord[];
  eligibility: CertificateEligibility;
}) {
  const router = useRouter();
  const activeDisciplineInfo = getDisciplineInfo(activeDiscipline);

  // Prompt Library Filter & Copy
  const [promptFilter, setPromptFilter] = useState<string>(activeDiscipline);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Reliability Register State
  const [logs, setLogs] = useState<ReliabilityLogRecord[]>(initialLogs);
  const [projectReference, setProjectReference] = useState("");
  const [disciplineSlug, setDisciplineSlug] = useState<DisciplineSlug>(activeDiscipline);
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

  const logRequestIdRef = useRef<string>(makeRequestId());

  // Certificates State
  const [certificates, setCertificates] = useState<CertificateRecord[]>(initialCertificates);
  const [issuingTier, setIssuingTier] = useState<BadgeTier | null>(null);
  const [certError, setCertError] = useState<string | null>(null);
  const [certRetryable, setCertRetryable] = useState(false);
  const certRequestIdRef = useRef<Record<BadgeTier, string>>({
    practitioner: makeRequestId(),
    practice_champion: makeRequestId(),
  });

  const filteredPrompts = prompts.filter((p) => {
    if (promptFilter === "all") return true;
    if (promptFilter === "shared") return p.disciplineSlug === "shared";
    return p.disciplineSlug === promptFilter || p.disciplineSlug === "shared";
  });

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
      const res = await fetch("/api/reliability-logs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          projectReference: projectReference.trim(),
          disciplineSlug,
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

      if (data.log) {
        setLogs((prev) =>
          prev.some((item) => item.id === data.log.id) ? prev : [data.log, ...prev]
        );
      }
      setLogSavedNotice("Written Reliability Decision saved to your personal cloud register.");
      setProjectReference("");
      setTaskSummary("");
      setDipSampleChecks("");
      setHumanSignOffNotes("");
      logRequestIdRef.current = makeRequestId();
      router.refresh();
    } catch {
      setLogError(
        "Unable to reach the cloud database. Your typed entry is preserved on screen—please retry."
      );
      setLogRetryable(true);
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
      const res = await fetch(`/api/reliability-logs/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setLogError(
          data.error || "Could not delete that reliability log right now. Please try again."
        );
        setLogRetryable(res.status >= 500 || Boolean(data.retryable));
        return;
      }
      setLogs((prev) => prev.filter((item) => item.id !== id));
      router.refresh();
    } catch {
      setLogError(
        "Unable to reach the cloud database while deleting your entry. Please try again."
      );
      setLogRetryable(true);
    } finally {
      setDeletingLogId(null);
    }
  }

  function exportLogs(format: "csv" | "md") {
    if (logs.length === 0) return;
    let content = "";
    let mime = "text/plain;charset=utf-8";
    let filename = `property-ai-reliability-register.${format}`;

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
      filename = "property-ai-reliability-register.md";
      content =
        "# Personal Written Reliability Decision Register (RICS AI Standard Aligned)\n\n" +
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
      const res = await fetch("/api/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          badgeTier: tier,
          disciplineSlug: activeDiscipline,
          clientRequestId: certRequestIdRef.current[tier],
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setCertError(
          data.error || "Could not issue your CPD certificate right now. Please try again."
        );
        setCertRetryable(res.status >= 500 || Boolean(data.retryable));
        return;
      }

      if (data.certificate) {
        setCertificates((prev) =>
          prev.some((c) => c.id === data.certificate.id)
            ? prev
            : [data.certificate, ...prev]
        );
      }
      router.refresh();
    } catch {
      setCertError(
        "Unable to reach the cloud database while issuing your certificate. Please retry."
      );
      setCertRetryable(true);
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
      {/* Header */}
      <div className="rounded-xl border border-[#e3ddd2] bg-white p-6 shadow-2xs">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#b84a27]">
          Screen 4 · Personal Workspace
        </p>
        <h1 className="mt-1 font-display text-2xl font-semibold text-[#181715] sm:text-3xl">
          Personal AI Toolkit, Reliability Register &amp; CPD Certificates
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#504c45]">
          Copy structured Role Project Prompts for{" "}
          <strong className="text-[#181715]">{activeDisciplineInfo.name}</strong>, record and
          export your private RICS Written Reliability Decision logs, and issue or print your
          named, dated, role-tagged CPD completion certificates.
        </p>
        <div className="mt-4 flex flex-wrap gap-2 text-xs">
          <a
            href="#certificates"
            className="rounded-md border border-[#cfc7b8] bg-[#f8f6f1] px-3 py-1.5 font-semibold text-[#181715] hover:border-[#b84a27]"
          >
            CPD Certificates ({certificates.length})
          </a>
          <a
            href="#reliability-register"
            className="rounded-md border border-[#cfc7b8] bg-[#f8f6f1] px-3 py-1.5 font-semibold text-[#181715] hover:border-[#b84a27]"
          >
            Reliability Register ({logs.length})
          </a>
          <a
            href="#prompt-library"
            className="rounded-md border border-[#cfc7b8] bg-[#f8f6f1] px-3 py-1.5 font-semibold text-[#181715] hover:border-[#b84a27]"
          >
            Role Prompt Library ({filteredPrompts.length})
          </a>
        </div>
      </div>

      {/* SECTION 1: CPD COMPLETION CERTIFICATES (LOCKED VS UNLOCKED GATES) */}
      <section
        id="certificates"
        aria-label="CPD Completion Certificates"
        className="rounded-xl border border-[#e3ddd2] bg-white p-6 shadow-2xs"
      >
        <div className="border-b border-[#e3ddd2] pb-4">
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#b84a27]">
            Named, Dated &amp; Role-Tagged Credentials
          </p>
          <h2 className="mt-0.5 font-display text-xl font-semibold text-[#181715]">
            CPD Completion Certificates ({activeDisciplineInfo.shortName})
          </h2>
        </div>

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
                className="rounded-lg border border-[#e5b7b7] bg-[#fdf0f0] px-4 py-3 text-xs text-[#6d1818]"
              >
                {certError}
              </div>
            )}
          </div>
        ) : null}

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          {/* Practitioner Certificate Card */}
          <div className="flex flex-col justify-between rounded-xl border border-[#e3ddd2] bg-[#faf8f4] p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#181715]">
                  Parts 1–3 · Practitioner Badge
                </span>
                {practitionerCert ? (
                  <span className="inline-flex items-center gap-1 rounded bg-[#eef7f2] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#1e6b47]">
                    <CheckCircle2 className="h-3 w-3" /> Issued
                  </span>
                ) : eligibility.practitionerEligible ? (
                  <span className="inline-flex items-center gap-1 rounded bg-[#fbf1ec] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#b84a27]">
                    <Sparkles className="h-3 w-3" /> Ready to Issue
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded bg-[#ede8dd] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#666056]">
                    <Lock className="h-3 w-3" /> Locked
                  </span>
                )}
              </div>

              <h3 className="mt-2 font-display text-lg font-semibold text-[#181715]">
                CPD Practitioner Certificate
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#504c45]">
                4.0–4.5 CPD hours · {activeDisciplineInfo.name} · RICS Responsible Use of AI
                Governance &amp; Capstone verified.
              </p>

              {!eligibility.practitionerEligible && !practitionerCert ? (
                <ul className="mt-3 space-y-1.5 text-xs text-[#666056]">
                  {eligibility.practitionerMissing.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8c4f08]" />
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
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#1e6b47] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#175538]"
                >
                  <Award className="h-4 w-4" />
                  <span>View &amp; Print Certificate ({practitionerCert.certificateCode})</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <button
                  type="button"
                  id="issue-practitioner-cert-btn"
                  disabled={!eligibility.practitionerEligible || issuingTier !== null}
                  onClick={() => void handleIssueCertificate("practitioner")}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#b84a27] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#97391b] disabled:cursor-not-allowed disabled:bg-[#cfc7b8] disabled:text-[#666056]"
                >
                  {issuingTier === "practitioner" ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Issuing Certificate...</span>
                    </>
                  ) : eligibility.practitionerEligible ? (
                    <>
                      <Award className="h-4 w-4" />
                      <span>Issue Practitioner CPD Certificate</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      <span>Complete Remaining Steps to Unlock</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Practice Champion Certificate Card */}
          <div className="flex flex-col justify-between rounded-xl border border-[#e3ddd2] bg-[#faf8f4] p-5">
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#181715]">
                  Part 4 · Practice Champion Badge
                </span>
                {championCert ? (
                  <span className="inline-flex items-center gap-1 rounded bg-[#eef7f2] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#1e6b47]">
                    <CheckCircle2 className="h-3 w-3" /> Issued
                  </span>
                ) : eligibility.practiceChampionEligible ? (
                  <span className="inline-flex items-center gap-1 rounded bg-[#fbf1ec] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#b84a27]">
                    <Sparkles className="h-3 w-3" /> Ready to Issue
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded bg-[#ede8dd] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#666056]">
                    <Lock className="h-3 w-3" /> Locked
                  </span>
                )}
              </div>

              <h3 className="mt-2 font-display text-lg font-semibold text-[#181715]">
                Practice Champion Certificate
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[#504c45]">
                5.5–6.0 CPD hours · Covers shared <code className="font-mono">SKILL.md</code>{" "}
                playbooks, deterministic check scripts, RAG risk registers, and 20-case golden
                evaluation suites.
              </p>

              {!eligibility.practiceChampionEligible && !championCert ? (
                <ul className="mt-3 space-y-1.5 text-xs text-[#666056]">
                  {eligibility.practiceChampionMissing.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8c4f08]" />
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
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#181715] px-4 py-2.5 text-xs font-semibold text-[#f8f6f1] transition hover:bg-[#b84a27]"
                >
                  <Award className="h-4 w-4" />
                  <span>View &amp; Print Champion Cert ({championCert.certificateCode})</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <button
                  type="button"
                  id="issue-champion-cert-btn"
                  disabled={!eligibility.practiceChampionEligible || issuingTier !== null}
                  onClick={() => void handleIssueCertificate("practice_champion")}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#181715] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#b84a27] disabled:cursor-not-allowed disabled:bg-[#cfc7b8] disabled:text-[#666056]"
                >
                  {issuingTier === "practice_champion" ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>Issuing Champion Badge...</span>
                    </>
                  ) : eligibility.practiceChampionEligible ? (
                    <>
                      <Award className="h-4 w-4" />
                      <span>Issue Practice Champion Certificate</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-3.5 w-3.5" />
                      <span>Complete Part 4 to Unlock</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* All Previously Issued Certificates across other disciplines */}
        {certificates.length > 0 ? (
          <div className="mt-5 border-t border-[#e3ddd2] pt-4">
            <h3 className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#666056]">
              Your Issued Certificates ({certificates.length})
            </h3>
            <div className="mt-2.5 space-y-2">
              {certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="flex flex-col gap-2 rounded-lg border border-[#e3ddd2] bg-white px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#181715]">
                      {cert.badgeTier === "practice_champion"
                        ? "Practice Champion"
                        : "CPD Practitioner"}{" "}
                      · {cert.disciplineLabel}
                    </p>
                    <p className="font-mono text-[11px] text-[#746e64]">
                      {cert.certificateCode} · {cert.cpdHours.toFixed(1)} CPD hrs · Issued{" "}
                      {new Date(cert.issuedAt).toLocaleDateString("en-AU")}
                    </p>
                  </div>
                  <Link
                    href={`/certificates/${cert.id}`}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#cfc7b8] bg-[#f8f6f1] px-3 py-1.5 text-xs font-semibold text-[#181715] hover:border-[#b84a27] hover:text-[#b84a27]"
                  >
                    <span>Open Printable View</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </Link>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      {/* SECTION 2: WRITTEN RELIABILITY DECISION REGISTER */}
      <section
        id="reliability-register"
        aria-label="Written Reliability Decision Register"
        className="rounded-xl border border-[#e3ddd2] bg-white p-6 shadow-2xs"
      >
        <div className="flex flex-col gap-3 border-b border-[#e3ddd2] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#b84a27]">
              March 2026 RICS Responsible Use of AI Log
            </p>
            <h2 className="mt-0.5 font-display text-xl font-semibold text-[#181715]">
              Personal Written Reliability Decision Register
            </h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => exportLogs("md")}
              disabled={logs.length === 0}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#cfc7b8] bg-[#f8f6f1] px-3 py-1.5 text-xs font-semibold text-[#181715] transition hover:border-[#181715] disabled:opacity-45"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export Markdown</span>
            </button>
            <button
              type="button"
              onClick={() => exportLogs("csv")}
              disabled={logs.length === 0}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#cfc7b8] bg-[#f8f6f1] px-3 py-1.5 text-xs font-semibold text-[#181715] transition hover:border-[#181715] disabled:opacity-45"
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
          <div className="mt-4 rounded-lg border border-[#bddbc9] bg-[#eef7f2] px-4 py-3 text-xs font-medium text-[#1e6b47]">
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
                className="rounded-lg border border-[#e5b7b7] bg-[#fdf0f0] px-4 py-3 text-xs text-[#6d1818]"
              >
                {logError}
              </div>
            )}
          </div>
        ) : null}

        <form onSubmit={handleSaveLog} noValidate className="mt-5 space-y-4 rounded-lg border border-[#eae4d8] bg-[#faf8f4] p-4">
          <p className="text-xs font-semibold text-[#181715]">Log a New Written Reliability Decision</p>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="tk-log-ref" className="block text-xs font-semibold text-[#181715]">
                Redacted Reference
              </label>
              <input
                id="tk-log-ref"
                type="text"
                value={projectReference}
                onChange={(e) => {
                  setProjectReference(e.target.value);
                  setLogFieldErrors((p) => ({ ...p, projectReference: "" }));
                  logRequestIdRef.current = makeRequestId();
                }}
                placeholder="[SITE-ALPHA] Tender Review"
                className="mt-1 w-full rounded-md border border-[#cfc7b8] bg-white px-3 py-2 text-sm text-[#181715] focus:border-[#b84a27] focus:outline-none"
              />
              {logFieldErrors.projectReference ? (
                <p className="mt-1 text-xs text-[#9f2525]">{logFieldErrors.projectReference}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="tk-log-disc" className="block text-xs font-semibold text-[#181715]">
                Discipline
              </label>
              <select
                id="tk-log-disc"
                value={disciplineSlug}
                onChange={(e) => setDisciplineSlug(e.target.value as DisciplineSlug)}
                className="mt-1 w-full rounded-md border border-[#cfc7b8] bg-white px-3 py-2 text-sm text-[#181715] focus:border-[#b84a27] focus:outline-none"
              >
                {DISCIPLINES.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="tk-log-tool" className="block text-xs font-semibold text-[#181715]">
                Approved AI Tool Used
              </label>
              <input
                id="tk-log-tool"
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="tk-log-task" className="block text-xs font-semibold text-[#181715]">
                How AI Assisted the Task
              </label>
              <textarea
                id="tk-log-task"
                rows={2}
                value={taskSummary}
                onChange={(e) => {
                  setTaskSummary(e.target.value);
                  setLogFieldErrors((p) => ({ ...p, taskSummary: "" }));
                  logRequestIdRef.current = makeRequestId();
                }}
                placeholder="Describe the redacted drafting or extraction step..."
                className="mt-1 w-full rounded-md border border-[#cfc7b8] bg-white px-3 py-2 text-sm text-[#181715] focus:border-[#b84a27] focus:outline-none"
              />
              {logFieldErrors.taskSummary ? (
                <p className="mt-1 text-xs text-[#9f2525]">{logFieldErrors.taskSummary}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="tk-log-dip" className="block text-xs font-semibold text-[#181715]">
                Dip-Sampling &amp; Independent Checks
              </label>
              <textarea
                id="tk-log-dip"
                rows={2}
                value={dipSampleChecks}
                onChange={(e) => {
                  setDipSampleChecks(e.target.value);
                  setLogFieldErrors((p) => ({ ...p, dipSampleChecks: "" }));
                  logRequestIdRef.current = makeRequestId();
                }}
                placeholder="Record sample rate and deterministic/source checks..."
                className="mt-1 w-full rounded-md border border-[#cfc7b8] bg-white px-3 py-2 text-sm text-[#181715] focus:border-[#b84a27] focus:outline-none"
              />
              {logFieldErrors.dipSampleChecks ? (
                <p className="mt-1 text-xs text-[#9f2525]">{logFieldErrors.dipSampleChecks}</p>
              ) : null}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label
                htmlFor="tk-log-signoff"
                className="block text-xs font-semibold text-[#181715]"
              >
                Qualified Human Sign-Off Decision &amp; Limitations
              </label>
              <input
                id="tk-log-signoff"
                type="text"
                value={humanSignOffNotes}
                onChange={(e) => {
                  setHumanSignOffNotes(e.target.value);
                  setLogFieldErrors((p) => ({ ...p, humanSignOffNotes: "" }));
                  logRequestIdRef.current = makeRequestId();
                }}
                placeholder="e.g., Approved for internal review after Excel verification; final valuation by API Valuer."
                className="mt-1 w-full rounded-md border border-[#cfc7b8] bg-white px-3 py-2 text-sm text-[#181715] focus:border-[#b84a27] focus:outline-none"
              />
              {logFieldErrors.humanSignOffNotes ? (
                <p className="mt-1 text-xs text-[#9f2525]">{logFieldErrors.humanSignOffNotes}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="tk-log-rating" className="block text-xs font-semibold text-[#181715]">
                Reliability Rating
              </label>
              <select
                id="tk-log-rating"
                value={confidenceRating}
                onChange={(e) =>
                  setConfidenceRating(e.target.value as "low" | "moderate" | "high")
                }
                className="mt-1 w-full rounded-md border border-[#cfc7b8] bg-white px-3 py-2 text-sm text-[#181715] focus:border-[#b84a27] focus:outline-none"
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
            className="inline-flex items-center gap-2 rounded-md bg-[#b84a27] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#97391b] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {savingLog ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Saving Reliability Log...</span>
              </>
            ) : (
              <span>Save Reliability Log</span>
            )}
          </button>
        </form>

        {/* Saved Cloud Logs List */}
        <div className="mt-5 space-y-3">
          {logs.length === 0 ? (
            <p className="rounded-lg border border-dashed border-[#cfc7b8] p-5 text-center text-xs text-[#666056]">
              No Written Reliability Decisions logged yet. Save your first redacted decision above
              to start your RICS-aligned personal audit trail.
            </p>
          ) : (
            logs.map((log) => (
              <article
                key={log.id}
                className="rounded-lg border border-[#e3ddd2] bg-white p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-semibold text-[#181715]">
                        {log.projectReference}
                      </h3>
                      <span className="rounded bg-[#f1ede4] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#504c45]">
                        {getDisciplineInfo(log.disciplineSlug).shortName}
                      </span>
                      <span className="rounded bg-[#eef7f2] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#1e6b47]">
                        {log.confidenceRating}
                      </span>
                    </div>
                    <p className="mt-0.5 font-mono text-[11px] text-[#746e64]">
                      {log.aiToolUsed} · Logged{" "}
                      {new Date(log.createdAt).toLocaleDateString("en-AU")}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleDeleteLog(log.id)}
                    disabled={deletingLogId === log.id}
                    aria-label={`Delete log ${log.projectReference}`}
                    className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs text-[#746e64] transition hover:bg-[#fdf0f0] hover:text-[#9f2525] disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
                <dl className="mt-3 grid gap-2 text-xs text-[#47433c] sm:grid-cols-3">
                  <div>
                    <dt className="font-semibold text-[#181715]">AI Scope</dt>
                    <dd className="mt-0.5 leading-relaxed">{log.taskSummary}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#181715]">Dip-Sampling &amp; Checks</dt>
                    <dd className="mt-0.5 leading-relaxed">{log.dipSampleChecks}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-[#181715]">Human Sign-Off</dt>
                    <dd className="mt-0.5 leading-relaxed">{log.humanSignOffNotes}</dd>
                  </div>
                </dl>
              </article>
            ))
          )}
        </div>
      </section>

      {/* SECTION 3: ROLE-SPECIFIC COPYABLE PROJECT PROMPTS */}
      <section
        id="prompt-library"
        aria-label="Personal Role Prompt Library"
        className="rounded-xl border border-[#e3ddd2] bg-white p-6 shadow-2xs"
      >
        <div className="flex flex-col gap-3 border-b border-[#e3ddd2] pb-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#b84a27]">
              Copy &amp; Run in Your Approved Workplace AI Tool
            </p>
            <h2 className="mt-0.5 font-display text-xl font-semibold text-[#181715]">
              Role-Specific Structured Project Prompts
            </h2>
          </div>
          <select
            aria-label="Filter prompt library by discipline"
            value={promptFilter}
            onChange={(e) => setPromptFilter(e.target.value)}
            className="rounded-md border border-[#cfc7b8] bg-[#f8f6f1] px-3 py-2 text-xs font-semibold text-[#181715] focus:border-[#b84a27] focus:outline-none"
          >
            <option value={activeDiscipline}>
              Active Field: {activeDisciplineInfo.shortName} + Shared Core
            </option>
            <option value="all">All 7 Disciplines + Shared Core ({prompts.length})</option>
            <option value="shared">Shared Core &amp; Practice Champion Only</option>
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
              className="rounded-xl border border-[#e3ddd2] bg-[#faf8f4] p-4"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#b84a27]">
                    {p.lessonCode} ·{" "}
                    {p.disciplineSlug === "shared"
                      ? "Shared Core"
                      : getDisciplineInfo(p.disciplineSlug).shortName}
                  </span>
                  <h3 className="font-display text-base font-semibold text-[#181715]">
                    {p.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => void copyPrompt(p.id, p.structuredPrompt)}
                  className={`inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition ${
                    copiedId === p.id
                      ? "bg-[#1e6b47] text-white"
                      : "bg-[#181715] text-[#f8f6f1] hover:bg-[#b84a27]"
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
                      <span>Copy Prompt</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="mt-3 max-h-56 overflow-x-auto overflow-y-auto rounded-lg border border-[#ddd6c8] bg-white p-3 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#181715]">
                {p.structuredPrompt}
              </pre>
              <div className="mt-3">
                <HumanSignOffNotice compact />
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
