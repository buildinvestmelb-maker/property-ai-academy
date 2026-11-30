"use client";

import Link from "next/link";
import { ArrowLeft, Award, ShieldCheck } from "lucide-react";
import { useAcademyState } from "@/components/AcademyStateProvider";
import { BrandMark } from "@/components/BrandMark";
import { DrawingSheet } from "@/components/DrawingSheet";
import { PrintCertificateButton } from "@/components/PrintCertificateButton";
import type { CertificateRecord } from "@/data/types";

export function CertificateDetailClient({
  certificateId,
  serverCertificate,
}: {
  certificateId: string;
  serverCertificate: CertificateRecord | null;
}) {
  const { mode, hydrated, getLocalCertificateById } = useAcademyState();

  // Strict per-user isolation:
  // - Authenticated mode displays ONLY the Postgres row already verified against WHERE id=$1 AND user_id=$2.
  // - Guest mode looks up ONLY in this browser's localStorage guest store (never touches Postgres).
  const cert =
    mode === "authenticated"
      ? serverCertificate
      : hydrated
        ? getLocalCertificateById(certificateId)
        : null;

  if (mode === "guest" && !hydrated) {
    return (
      <DrawingSheet code="CERT · Loading" rightTag="Academy.lab">
        <p className="font-mono text-xs text-[var(--fg-3)]">Loading certificate record...</p>
      </DrawingSheet>
    );
  }

  if (!cert) {
    return (
      <DrawingSheet code="404 · Certificate" rightTag="Academy.lab">
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
          Certificate not available
        </p>
        <h1 className="mt-2 font-display text-2xl font-bold text-[var(--fg)]">
          We could not find that certificate record.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--fg-2)]">
          This certificate may not exist in this browser&apos;s local storage, or it belongs to a
          private account that you do not have permission to view.
        </p>
        <div className="mt-5 flex flex-wrap gap-2.5">
          <Link
            href="/toolkit#certificates"
            className="inline-flex items-center gap-1.5 border border-[var(--fg)] bg-[var(--fg)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--bg)] transition hover:opacity-90"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to AI Toolkit</span>
          </Link>
        </div>
      </DrawingSheet>
    );
  }

  const isChampion = cert.badgeTier === "practice_champion";
  const issuedDateFormatted = new Date(cert.issuedAt).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="space-y-5">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/toolkit#certificates"
          className="inline-flex items-center gap-1.5 font-mono text-xs font-medium uppercase tracking-[0.05em] text-[var(--fg-2)] hover:text-[var(--fg)]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to AI Toolkit &amp; Certificates</span>
        </Link>
        <PrintCertificateButton />
      </div>

      <section
        aria-label="CPD Completion Certificate"
        className="print-sheet da-sheet"
      >
        <span className="da-tag da-tag-tl">CERT · {cert.certificateCode}</span>
        <span className="da-tag da-tag-tr">Development Awareness. Lab</span>

        <div className="da-sheet-in p-6 sm:p-10">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[var(--rule)] pb-6">
            <div className="flex items-start gap-3">
              <BrandMark className="mt-0.5 h-6 w-6 shrink-0 text-[var(--fg)]" />
              <div>
                <p className="font-display text-lg font-bold tracking-[-0.02em] text-[var(--fg)]">
                  Academy.lab
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--fg-3)]">
                  Development Awareness. Lab · Australia
                </p>
                <p className="mt-1 font-mono text-[10px] text-[var(--fg-3)]">
                  Aligned with the March 2026 RICS Responsible Use of AI Professional Standard
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 border border-[var(--fg)] bg-[var(--fg)] px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--bg)]">
              <Award className="h-4 w-4" aria-hidden="true" />
              <span>{isChampion ? "Practice Champion" : "CPD Practitioner"}</span>
            </div>
          </div>

          <div className="py-8 sm:py-10">
            <p className="font-mono text-[11px] uppercase tracking-[0.08em] text-[var(--fg-3)]">
              Certificate of Continuing Professional Development
            </p>
            <h1 className="mt-2 font-display text-3xl font-bold text-[var(--fg)] sm:text-4xl">
              {cert.learnerName}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[var(--fg-2)]">
              Has successfully completed the self-paced, competency-assessed{" "}
              <strong className="font-semibold text-[var(--fg)]">{cert.pathwayLabel}</strong>{" "}
              curriculum in{" "}
              <strong className="font-semibold text-[var(--fg)]">{cert.disciplineLabel}</strong>,
              including Shared Industry AI Governance, progressive redacted workflow labs,
              Cross-Discipline Handover, the &ldquo;Spot 3 Planted Traps&rdquo; Practical Capstone
              Exam, and a verified RICS Written Reliability Decision.
              {isChampion
                ? " Additionally completed Part 4 Practice Champion Mastery covering shared team SKILL.md playbooks, deterministic check scripts, RAG-rated AI risk governance, and a 20-case golden evaluation suite."
                : ""}
            </p>
          </div>

          <dl className="grid gap-4 border-t border-[var(--rule)] pt-6 sm:grid-cols-4">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--fg-3)]">
                Specialist field
              </dt>
              <dd className="mt-1 text-xs font-semibold text-[var(--fg)]">
                {cert.disciplineLabel}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--fg-3)]">
                CPD hours completed
              </dt>
              <dd className="mt-1 font-mono text-sm font-semibold tabular-nums text-[var(--fg)]">
                {Number(cert.cpdHours).toFixed(1)} hours
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--fg-3)]">
                Date issued
              </dt>
              <dd className="mt-1 text-xs font-semibold text-[var(--fg)]">
                {issuedDateFormatted}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--fg-3)]">
                Certificate ID
              </dt>
              <dd className="mt-1 font-mono text-xs font-semibold text-[var(--warn)]">
                {cert.certificateCode}
              </dd>
            </div>
          </dl>

          <div className="mt-6 flex items-start gap-2.5 border border-[var(--rule)] bg-[var(--surface-2)] p-3.5 text-[11px] leading-relaxed text-[var(--fg-2)]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ok)]" aria-hidden="true" />
            <p>
              <strong className="font-semibold text-[var(--fg)]">
                Professional practice boundary:
              </strong>{" "}
              This CPD certificate records completion of structured AI literacy and responsible-use
              workflow training through Academy.lab (Development Awareness. Lab). It does not
              replace statutory registration, chartered engineering sign-off, building surveying
              accreditation, or formal API valuation licensing.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
