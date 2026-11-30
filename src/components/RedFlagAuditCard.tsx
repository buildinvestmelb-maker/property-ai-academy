"use client";

import { useState } from "react";
import { AlertOctagon, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";
import type { RedFlagItem } from "@/data/types";

export function RedFlagAuditCard({ items }: { items: RedFlagItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section
      aria-label="Interactive Red-Flag Audit"
      className="rounded-xl border border-[#e6cba0] bg-[#fdfaf3] p-5"
    >
      <div className="flex items-start gap-2.5">
        <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0 text-[#8c4f08]" aria-hidden="true" />
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#8c4f08]">
            Interactive Red-Flag Audit
          </p>
          <h3 className="mt-0.5 font-display text-lg font-semibold text-[#181715]">
            Common AI Traps in This Workflow &amp; How to Catch Them
          </h3>
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.trapTitle}
              className="overflow-hidden rounded-lg border border-[#e6d5b8] bg-white"
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[#faf6ec]"
              >
                <span className="text-sm font-semibold text-[#181715]">
                  Trap {idx + 1}: {item.trapTitle}
                </span>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-[#746e64]" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-[#746e64]" />
                )}
              </button>
              {isOpen ? (
                <div className="space-y-2.5 border-t border-[#efe4cf] px-4 py-3.5 text-xs leading-relaxed">
                  <p className="text-[#6d1818]">
                    <strong className="font-semibold">What AI gets wrong: </strong>
                    {item.aiFailureMode}
                  </p>
                  <p className="flex items-start gap-2 text-[#1e6b47]">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                      <strong className="font-semibold">Human verification step: </strong>
                      {item.humanVerificationStep}
                    </span>
                  </p>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </section>
  );
}
