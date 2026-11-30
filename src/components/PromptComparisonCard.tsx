"use client";

import { useState } from "react";
import { Check, CheckCircle2, Copy, XCircle } from "lucide-react";
import { DrawingSheet } from "@/components/DrawingSheet";
import { HumanSignOffNotice } from "@/components/GuardrailBanners";
import type { PromptComparison } from "@/data/types";

export function PromptComparisonCard({ prompt }: { prompt: PromptComparison }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(prompt.structuredPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = prompt.structuredPrompt;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  }

  return (
    <DrawingSheet
      code="L-PR · Prompt Comparison"
      rightTag="Copy & Use"
      ariaLabel={`Prompt comparison: ${prompt.title}`}
      innerClassName="p-0 sm:p-0"
    >
      <div className="flex flex-col gap-3 border-b border-[var(--rule)] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
            Side-by-side prompt comparison
          </p>
          <h3 className="mt-0.5 font-display text-lg font-bold text-[var(--fg)]">
            {prompt.title}
          </h3>
        </div>
        <button
          type="button"
          onClick={() => void handleCopy()}
          id={`copy-prompt-${prompt.id}`}
          className={`inline-flex cursor-pointer items-center justify-center gap-1.5 border px-3.5 py-2 font-mono text-xs font-semibold uppercase tracking-[0.05em] transition ${
            copied
              ? "border-[var(--ok)] bg-[var(--ok-tint)] text-[var(--ok)]"
              : "border-[var(--fg)] bg-[var(--fg)] text-[var(--bg)] hover:opacity-90"
          }`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Copied prompt</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy structured prompt</span>
            </>
          )}
        </button>
      </div>

      <div className="grid gap-0 divide-y divide-[var(--rule)] md:grid-cols-5 md:divide-x md:divide-y-0">
        {/* Weak One-Liner Column */}
        <div className="bg-[var(--surface-2)] p-5 md:col-span-2">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--danger)]">
            <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Weak one-liner (avoid)</span>
          </div>
          <blockquote className="mt-3 border border-[var(--danger)] bg-[var(--bg)] p-3.5 font-mono text-xs leading-relaxed text-[var(--fg-2)]">
            &ldquo;{prompt.weakPrompt}&rdquo;
          </blockquote>
          <p className="mt-3 text-xs leading-relaxed text-[var(--fg-2)]">
            <strong className="font-semibold text-[var(--danger)]">Why this fails: </strong>
            {prompt.weakReason}
          </p>
        </div>

        {/* Structured Role Project Prompt Column */}
        <div className="bg-[var(--bg-2)] p-5 md:col-span-3">
          <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--ok)]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Structured Role Project Prompt</span>
          </div>
          <pre className="mt-3 max-h-80 overflow-x-auto overflow-y-auto border border-[var(--rule)] bg-[var(--bg)] p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[var(--fg)]">
            {prompt.structuredPrompt}
          </pre>
          <ul className="mt-3.5 space-y-1.5 text-xs text-[var(--fg-2)]">
            {prompt.whyItWorks.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 bg-[var(--ok)]" />
                <span className="leading-relaxed">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Mandatory Built-Environment Human Sign-Off Guardrail on every prompt card */}
      <div className="border-t border-[var(--rule)] bg-[var(--surface-2)] p-4">
        <HumanSignOffNotice compact />
      </div>
    </DrawingSheet>
  );
}
