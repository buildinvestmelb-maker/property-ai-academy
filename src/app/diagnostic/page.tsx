import type { Metadata } from "next";
import { loadProtectedPage } from "@/lib/page-auth";
import { AppShell } from "@/components/AppShell";
import { DiagnosticClient } from "@/components/DiagnosticClient";
import { ServiceRetryBanner } from "@/components/GuardrailBanners";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "5-Question Placement Diagnostic",
};

export default async function DiagnosticPage() {
  const loaded = await loadProtectedPage("/diagnostic");

  if (!loaded.ok) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-14">
        <ServiceRetryBanner message={loaded.outageMessage} />
      </main>
    );
  }

  return (
    <AppShell summary={loaded.summary}>
      <DiagnosticClient existingDiagnostic={loaded.summary.diagnostic} />
    </AppShell>
  );
}
