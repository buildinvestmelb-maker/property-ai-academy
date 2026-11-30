import type { Metadata } from "next";
import { loadOptionalPageState } from "@/lib/page-auth";
import { getAllPromptCards } from "@/data/curriculum";
import { AppShell } from "@/components/AppShell";
import { ToolkitClient } from "@/components/ToolkitClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "AI Toolkit, Reliability Register & CPD Certificates",
};

export default async function ToolkitPage() {
  const initialState = await loadOptionalPageState({ includeLogs: true });
  const prompts = getAllPromptCards();

  return (
    <AppShell initialState={initialState}>
      <ToolkitClient prompts={prompts} />
    </AppShell>
  );
}
