import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { loadOptionalPageState } from "@/lib/page-auth";
import { dbQuery, DatabaseUnavailableError } from "@/lib/db";
import { AppShell } from "@/components/AppShell";
import { CertificateDetailClient } from "@/components/CertificateDetailClient";
import { ServiceRetryBanner } from "@/components/GuardrailBanners";
import type { CertificateRecord, DisciplineSlug } from "@/data/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "CPD Completion Certificate",
};

interface CertificateRow {
  id: string;
  certificate_code: string;
  learner_name: string;
  discipline_slug: DisciplineSlug;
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
  const initialState = await loadOptionalPageState();

  let serverCertificate: CertificateRecord | null = null;

  // STRICT PER-USER ISOLATION:
  // Only query PostgreSQL when authenticated, and ALWAYS filter by id AND user_id.
  // Guest visitors never query Postgres and can ONLY read certificates from their own localStorage.
  if (initialState.mode === "authenticated") {
    try {
      const res = await dbQuery<CertificateRow>(
        `SELECT id, certificate_code, learner_name, discipline_slug, discipline_label, badge_tier, cpd_hours, pathway_label, issued_at
         FROM certificates
         WHERE id = $1 AND user_id = $2
         LIMIT 1`,
        [id, initialState.summary.user.id]
      );
      const row = res.rows[0];
      if (!row) {
        notFound();
      }
      serverCertificate = {
        id: row.id,
        certificateCode: row.certificate_code,
        learnerName: row.learner_name,
        disciplineSlug: row.discipline_slug,
        disciplineLabel: row.discipline_label,
        badgeTier: row.badge_tier,
        cpdHours: Number(row.cpd_hours),
        pathwayLabel: row.pathway_label,
        issuedAt: new Date(row.issued_at).toISOString(),
      };
    } catch (error) {
      if (error instanceof DatabaseUnavailableError) {
        return (
          <AppShell initialState={initialState}>
            <ServiceRetryBanner message={error.message} />
          </AppShell>
        );
      }
      throw error;
    }
  }

  return (
    <AppShell initialState={initialState}>
      <CertificateDetailClient
        certificateId={id}
        serverCertificate={serverCertificate}
      />
    </AppShell>
  );
}
