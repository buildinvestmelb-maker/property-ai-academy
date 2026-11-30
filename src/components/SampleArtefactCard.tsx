"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Download,
  FileSpreadsheet,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { DrawingSheet } from "@/components/DrawingSheet";
import type { SampleArtefact } from "@/data/types";

export function SampleArtefactCard({ artefact }: { artefact: SampleArtefact }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <DrawingSheet
      code={`L-SP · ${artefact.format} Sample Pack`}
      rightTag="Redacted · Zero API Key"
      ariaLabel={`Sample pack: ${artefact.title}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center border border-[var(--rule-2)] bg-[var(--surface-2)] text-[var(--warn)]">
            {artefact.format === "CSV" ? (
              <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
            ) : (
              <FileText className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="border border-[var(--rule-2)] bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--fg)]">
                {artefact.format} sample pack
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[var(--ok)]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Redacted · Zero API key required
              </span>
            </div>
            <h3 className="mt-1.5 font-display text-base font-bold text-[var(--fg)]">
              {artefact.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[var(--fg-2)]">
              {artefact.description}
            </p>
            <p className="mt-1.5 font-mono text-[11px] text-[var(--fg-3)]">
              File: {artefact.filename} — {artefact.redactionNote}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <a
            href={`/samples/${artefact.filename}`}
            download={artefact.filename}
            className="inline-flex items-center justify-center gap-1.5 border border-[var(--fg)] bg-[var(--fg)] px-3.5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.05em] text-[var(--bg)] transition hover:opacity-90"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download {artefact.format}</span>
          </a>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex cursor-pointer items-center justify-center gap-1 border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-2 font-mono text-xs font-medium uppercase tracking-[0.05em] text-[var(--fg)] transition hover:border-[var(--fg)]"
          >
            <span>{expanded ? "Hide preview" : "Preview sample"}</span>
            {expanded ? (
              <ChevronUp className="h-3.5 w-3.5" />
            ) : (
              <ChevronDown className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>

      {expanded ? (
        <div className="mt-4 overflow-x-auto border border-[var(--rule)] bg-[var(--bg)] p-3.5">
          <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap text-[var(--fg-2)]">
            {artefact.preview}
          </pre>
        </div>
      ) : null}
    </DrawingSheet>
  );
}
