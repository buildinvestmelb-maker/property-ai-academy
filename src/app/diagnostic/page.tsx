import type { Metadata } from "next";
import { loadOptionalPageState } from "@/lib/page-auth";
import { AppShell } from "@/components/AppShell";
import { DiagnosticClient } from "@/components/DiagnosticClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "5-Question Placement Diagnostic",
};

export default async function DiagnosticPage() {
  const initialState = await loadOptionalPageState();

  return (
    <AppShell initialState={initialState}>
      <DiagnosticClient />
    </AppShell>
  );
}
