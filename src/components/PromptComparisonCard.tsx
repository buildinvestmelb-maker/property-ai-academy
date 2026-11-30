"use client";

import { useState } from "react";
import { Check, Copy, XCircle, CheckCircle2 } from "lucide-react";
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
      // Fallback for restricted clipboard contexts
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
    <section
      aria-label={`Prompt comparison: ${prompt.title}`}
      className="rounded-xl border border-[#e3ddd2] bg-white shadow-2xs"
    >
      <div className="flex flex-col gap-2 border-b border-[#e3ddd2] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#b84a27]">
            Side-by-Side Prompt Comparison
          </p>
          <h3 className="mt-0.5 font-display text-lg font-semibold text-[#181715]">
            {prompt.title}
          </h3>
        </div>
        <button
          type="button"
          onClick={handleCopy}
          id={`copy-prompt-${prompt.id}`}
          className={`inline-flex items-center justify-center gap-1.5 rounded-md px-3.5 py-2 text-xs font-semibold transition ${
            copied
              ? "bg-[#1e6b47] text-white"
              : "bg-[#181715] text-[#f8f6f1] hover:bg-[#b84a27]"
          }`}
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5" />
              <span>Copied Structured Prompt</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5" />
              <span>Copy Structured Prompt</span>
            </>
          )}
        </button>
      </div>

      <div className="grid gap-0 divide-y divide-[#e3ddd2] md:grid-cols-5 md:divide-x md:divide-y-0">
        {/* Weak One-Liner Column */}
        <div className="bg-[#fdf8f6] p-5 md:col-span-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#9f2525]">
            <XCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Weak One-Liner (Avoid)</span>
          </div>
          <blockquote className="mt-3 rounded-lg border border-[#e8c6c2] bg-white p-3.5 font-mono text-xs leading-relaxed text-[#4e4a43]">
            &ldquo;{prompt.weakPrompt}&rdquo;
          </blockquote>
          <p className="mt-3 text-xs leading-relaxed text-[#5c423f]">
            <strong className="font-semibold text-[#7d1b1b]">Why this fails: </strong>
            {prompt.weakReason}
          </p>
        </div>

        {/* Structured Role Project Prompt Column */}
        <div className="p-5 md:col-span-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#1e6b47]">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Structured Role Project Prompt (Copy &amp; Use)</span>
          </div>
          <pre className="mt-3 max-h-80 overflow-x-auto overflow-y-auto rounded-lg border border-[#ddd6c8] bg-[#f8f6f1] p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-[#181715]">
            {prompt.structuredPrompt}
          </pre>
          <ul className="mt-3.5 space-y-1.5 text-xs text-[#4e4a43]">
            {prompt.whyItWorks.map((point) => (
              <li key={point} className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#1e6b47]" />
                <span className="leading-relaxed">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Mandatory Built-Environment Human Sign-Off Guardrail on every prompt card */}
      <div className="border-t border-[#e3ddd2] bg-[#faf8f4] p-4">
        <HumanSignOffNotice compact />
      </div>
    </section>
  );
}
