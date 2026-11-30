import type { Metadata } from "next";
import { loadProtectedPage } from "@/lib/page-auth";
import { getCapstoneExam } from "@/data/curriculum";
import { getDisciplineInfo } from "@/data/disciplines";
import { AppShell } from "@/components/AppShell";
import { CapstoneClient } from "@/components/CapstoneClient";
import { ServiceRetryBanner } from "@/components/GuardrailBanners";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Part 3 Capstone Exam & Reliability Decision",
};

export default async function CapstonePage() {
  const loaded = await loadProtectedPage("/capstone");
  if (!loaded.ok) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-14">
        <ServiceRetryBanner message={loaded.outageMessage} />
      </main>
    );
  }

  const { summary } = loaded;
  const disciplineSlug = summary.user.primaryDiscipline;
  const discipline = getDisciplineInfo(disciplineSlug);
  const exam = getCapstoneExam(disciplineSlug);
  const existingCapstone = summary.capstones[disciplineSlug] ?? null;

  return (
    <AppShell summary={summary}>
      <CapstoneClient
        exam={exam}
        discipline={discipline}
        existingCapstone={existingCapstone}
        reliabilityLogsCount={summary.reliabilityLogsCount}
        eligibility={summary.eligibility}
      />
    </AppShell>
  );
}
