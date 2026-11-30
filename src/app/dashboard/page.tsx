import type { Metadata } from "next";
import { loadOptionalPageState } from "@/lib/page-auth";
import { AppShell } from "@/components/AppShell";
import { AcademyDashboardClient } from "@/components/AcademyDashboardClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Workspace",
};

export default async function DashboardPage() {
  const initialState = await loadOptionalPageState();

  return (
    <AppShell initialState={initialState}>
      <AcademyDashboardClient />
    </AppShell>
  );
}
