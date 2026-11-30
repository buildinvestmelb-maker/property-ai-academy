"use client";

import { Printer } from "lucide-react";

export function PrintCertificateButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex cursor-pointer items-center gap-2 border border-[var(--fg)] bg-[var(--fg)] px-4 py-2 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--bg)] transition hover:opacity-90"
    >
      <Printer className="h-4 w-4" />
      <span>Print / Save as PDF</span>
    </button>
  );
}
