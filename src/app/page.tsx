import type { Metadata } from "next";
import { loadOptionalPageState } from "@/lib/page-auth";
import { AppShell } from "@/components/AppShell";
import { AcademyDashboardClient } from "@/components/AcademyDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Academy.lab · Development Awareness. Lab",
};

export default async function HomePage() {
  const initialState = await loadOptionalPageState();

  return (
    <AppShell initialState={initialState}>
      <AcademyDashboardClient />
    </AppShell>
  );
}
