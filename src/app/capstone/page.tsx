import type { Metadata } from "next";
import { loadOptionalPageState } from "@/lib/page-auth";
import { AppShell } from "@/components/AppShell";
import { CapstoneClient } from "@/components/CapstoneClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Part 3 Capstone Exam & Reliability Decision",
};

export default async function CapstonePage() {
  const initialState = await loadOptionalPageState();

  return (
    <AppShell initialState={initialState}>
      <CapstoneClient />
    </AppShell>
  );
}
