"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Download, FileSpreadsheet, FileText, ShieldCheck } from "lucide-react";
import type { SampleArtefact } from "@/data/types";

export function SampleArtefactCard({ artefact }: { artefact: SampleArtefact }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="rounded-xl border border-[#e3ddd2] bg-white p-5 shadow-2xs">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#f3efe6] text-[#b84a27]">
            {artefact.format === "CSV" ? (
              <FileSpreadsheet className="h-5 w-5" aria-hidden="true" />
            ) : (
              <FileText className="h-5 w-5" aria-hidden="true" />
            )}
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-[#f1ede4] px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#4e4a43]">
                {artefact.format} Sample Pack
              </span>
              <span className="inline-flex items-center gap-1 font-mono text-[11px] text-[#1e6b47]">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Redacted · Zero API Key Needed
              </span>
            </div>
            <h3 className="mt-1 font-display text-base font-semibold text-[#181715]">
              {artefact.title}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#504c45]">
              {artefact.description}
            </p>
            <p className="mt-1 font-mono text-[11px] text-[#746e64]">
              File: {artefact.filename} — {artefact.redactionNote}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <a
            href={`/samples/${artefact.filename}`}
            download={artefact.filename}
            className="inline-flex items-center justify-center gap-1.5 rounded-md bg-[#b84a27] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#97391b]"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download {artefact.format}</span>
          </a>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="inline-flex items-center justify-center gap-1 rounded-md border border-[#cfc7b8] bg-[#f8f6f1] px-3 py-2 text-xs font-medium text-[#181715] transition hover:border-[#181715]"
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
        <div className="mt-4 overflow-x-auto rounded-lg border border-[#ddd6c8] bg-[#f8f6f1] p-3.5">
          <pre className="font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#2b2824]">
            {artefact.preview}
          </pre>
        </div>
      ) : null}
    </div>
  );
}
