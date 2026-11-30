import type { Metadata } from "next";
import { loadProtectedPage } from "@/lib/page-auth";
import { dbQuery, DatabaseUnavailableError } from "@/lib/db";
import { getAllPromptCards } from "@/data/curriculum";
import { AppShell } from "@/components/AppShell";
import { ToolkitClient } from "@/components/ToolkitClient";
import { ServiceRetryBanner } from "@/components/GuardrailBanners";
import type { DisciplineSlug, ReliabilityLogRecord } from "@/data/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Personal AI Toolkit, Reliability Register & CPD Certificates",
};

interface LogRow {
  id: string;
  project_reference: string;
  discipline_slug: DisciplineSlug;
  ai_tool_used: string;
  task_summary: string;
  dip_sample_checks: string;
  human_sign_off_notes: string;
  confidence_rating: "low" | "moderate" | "high";
  created_at: string;
}

export default async function ToolkitPage() {
  const loaded = await loadProtectedPage("/toolkit");
  if (!loaded.ok) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-14">
        <ServiceRetryBanner message={loaded.outageMessage} />
      </main>
    );
  }

  const { summary } = loaded;
  let logs: ReliabilityLogRecord[] = [];
  let outageMessage: string | null = null;

  try {
    const res = await dbQuery<LogRow>(
      `SELECT id, project_reference, discipline_slug, ai_tool_used, task_summary, dip_sample_checks, human_sign_off_notes, confidence_rating, created_at
       FROM reliability_logs
       WHERE user_id = $1
       ORDER BY created_at DESC`,
      [summary.user.id]
    );
    logs = res.rows.map((r) => ({
      id: r.id,
      projectReference: r.project_reference,
      disciplineSlug: r.discipline_slug,
      aiToolUsed: r.ai_tool_used,
      taskSummary: r.task_summary,
      dipSampleChecks: r.dip_sample_checks,
      humanSignOffNotes: r.human_sign_off_notes,
      confidenceRating: r.confidence_rating,
      createdAt: new Date(r.created_at).toISOString(),
    }));
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) {
      outageMessage = error.message;
    } else {
      throw error;
    }
  }

  const prompts = getAllPromptCards();

  return (
    <AppShell summary={summary}>
      {outageMessage ? (
        <div className="mb-6">
          <ServiceRetryBanner message={outageMessage} />
        </div>
      ) : null}
      <ToolkitClient
        activeDiscipline={summary.user.primaryDiscipline}
        prompts={prompts}
        initialLogs={logs}
        initialCertificates={summary.certificates}
        eligibility={summary.eligibility}
      />
    </AppShell>
  );
}
