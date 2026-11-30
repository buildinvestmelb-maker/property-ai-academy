import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Award, ShieldCheck } from "lucide-react";
import { loadProtectedPage } from "@/lib/page-auth";
import { dbQuery, DatabaseUnavailableError } from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { PrintCertificateButton } from "@/components/PrintCertificateButton";
import { ServiceRetryBanner } from "@/components/GuardrailBanners";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "CPD Completion Certificate",
};

interface CertificateRow {
  id: string;
  certificate_code: string;
  learner_name: string;
  discipline_slug: string;
  discipline_label: string;
  badge_tier: "practitioner" | "practice_champion";
  cpd_hours: string | number;
  pathway_label: string;
  issued_at: string;
}

export default async function CertificateDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const loaded = await loadProtectedPage(`/certificates/${id}`);

  if (!loaded.ok) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-14">
        <ServiceRetryBanner message={loaded.outageMessage} />
      </main>
    );
  }

  let cert: CertificateRow | undefined;
  try {
    // STRICT PER-USER OWNERSHIP CHECK: never expose another learner's certificate by URL/ID
    const res = await dbQuery<CertificateRow>(
      `SELECT id, certificate_code, learner_name, discipline_slug, discipline_label, badge_tier, cpd_hours, pathway_label, issued_at
       FROM certificates
       WHERE id = $1 AND user_id = $2
       LIMIT 1`,
      [id, loaded.summary.user.id]
    );
    cert = res.rows[0];
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) {
      return (
        <AppShell summary={loaded.summary}>
          <ServiceRetryBanner message={error.message} />
        </AppShell>
      );
    }
    throw error;
  }

  if (!cert) {
    notFound();
  }

  const isChampion = cert.badge_tier === "practice_champion";
  const issuedDateFormatted = new Date(cert.issued_at).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <AppShell summary={loaded.summary}>
      <div className="space-y-5">
        <div className="no-print flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/toolkit#certificates"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#504c45] hover:text-[#181715]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to AI Toolkit &amp; Certificates</span>
          </Link>
          <PrintCertificateButton />
        </div>

        <section
          aria-label="CPD Completion Certificate"
          className="print-sheet relative overflow-hidden rounded-xl border-2 border-[#181715] bg-white p-7 shadow-sm sm:p-12"
        >
          <div className="border border-[#d8d0c2] p-6 sm:p-10">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#e3ddd2] pb-6">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#b84a27]">
                  Property AI Academy · Australia
                </p>
                <p className="mt-1 font-mono text-[11px] text-[#746e64]">
                  Aligned with the March 2026 RICS Responsible Use of AI Professional Standard
                </p>
              </div>
              <div className="flex items-center gap-2 rounded-md border border-[#181715] bg-[#181715] px-3 py-1.5 font-mono text-xs font-semibold text-[#f8f6f1]">
                <Award className="h-4 w-4 text-[#e8a68e]" />
                <span>{isChampion ? "Practice Champion Badge" : "CPD Practitioner Badge"}</span>
              </div>
            </div>

            <div className="py-8 sm:py-10">
              <p className="font-mono text-xs uppercase tracking-widest text-[#746e64]">
                Certificate of Continuing Professional Development
              </p>
              <h1 className="mt-2 font-display text-3xl font-semibold text-[#181715] sm:text-4xl">
                {cert.learner_name}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#47433c]">
                Has successfully completed the self-paced, competency-assessed{" "}
                <strong className="font-semibold text-[#181715]">{cert.pathway_label}</strong>{" "}
                curriculum in{" "}
                <strong className="font-semibold text-[#181715]">{cert.discipline_label}</strong>,
                including Shared Industry AI Governance, progressive redacted workflow labs,
                Cross-Discipline Handover, the &ldquo;Spot 3 Planted Traps&rdquo; Practical
                Capstone Exam, and a verified RICS Written Reliability Decision.
                {isChampion
                  ? " Additionally completed Part 4 Practice Champion Mastery covering shared team SKILL.md playbooks, deterministic check scripts, RAG-rated AI risk governance, and a 20-case golden evaluation suite."
                  : ""}
              </p>
            </div>

            <dl className="grid gap-4 border-t border-[#e3ddd2] pt-6 sm:grid-cols-4">
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-[#746e64]">
                  Specialist Field
                </dt>
                <dd className="mt-1 text-xs font-semibold text-[#181715]">
                  {cert.discipline_label}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-[#746e64]">
                  CPD Hours Completed
                </dt>
                <dd className="mt-1 font-mono text-sm font-semibold tabular-nums text-[#181715]">
                  {Number(cert.cpd_hours).toFixed(1)} Hours
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-[#746e64]">
                  Date Issued
                </dt>
                <dd className="mt-1 text-xs font-semibold text-[#181715]">
                  {issuedDateFormatted}
                </dd>
              </div>
              <div>
                <dt className="font-mono text-[10px] uppercase tracking-wider text-[#746e64]">
                  Certificate ID
                </dt>
                <dd className="mt-1 font-mono text-xs font-semibold text-[#b84a27]">
                  {cert.certificate_code}
                </dd>
              </div>
            </dl>

            <div className="mt-6 flex items-start gap-2 rounded-lg border border-[#e3ddd2] bg-[#faf8f4] p-3.5 text-[11px] leading-relaxed text-[#504c45]">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1e6b47]" />
              <p>
                <strong>Professional Practice Boundary:</strong> This CPD certificate records
                completion of structured AI literacy and responsible-use workflow training. It
                does not replace statutory registration, chartered engineering sign-off, building
                surveying accreditation, or formal API valuation licensing.
              </p>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
