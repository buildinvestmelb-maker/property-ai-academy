"use client";

import { Printer } from "lucide-react";

export function PrintCertificateButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 rounded-md bg-[#181715] px-4 py-2 text-xs font-semibold text-[#f8f6f1] transition hover:bg-[#b84a27]"
    >
      <Printer className="h-4 w-4" />
      <span>Print / Save as PDF</span>
    </button>
  );
}
