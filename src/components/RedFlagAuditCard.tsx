"use client";

import { useState } from "react";
import { AlertOctagon, CheckCircle2, ChevronDown, ChevronUp } from "lucide-react";
import { DrawingSheet } from "@/components/DrawingSheet";
import type { RedFlagItem } from "@/data/types";

export function RedFlagAuditCard({ items }: { items: RedFlagItem[] }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <DrawingSheet
      code="L-RF · Red-Flag Audit"
      rightTag="Verification Traps"
      ariaLabel="Interactive Red-Flag Audit"
    >
      <div className="flex items-start gap-2.5">
        <AlertOctagon className="mt-0.5 h-5 w-5 shrink-0 text-[var(--warn)]" aria-hidden="true" />
        <div>
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
            Interactive red-flag audit
          </p>
          <h3 className="mt-0.5 font-display text-lg font-bold text-[var(--fg)]">
            Common AI traps in this workflow.
          </h3>
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {items.map((item, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div
              key={item.trapTitle}
              className={`border bg-[var(--bg)] ${
                isOpen ? "border-[var(--warn)]" : "border-[var(--rule)]"
              }`}
            >
              <button
                type="button"
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                aria-expanded={isOpen}
                className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[var(--sel)]"
              >
                <span className="text-sm font-semibold text-[var(--fg)]">
                  <span className="mr-2 font-mono text-xs text-[var(--warn)]">
                    0{idx + 1}
                  </span>
                  {item.trapTitle}
                </span>
                {isOpen ? (
                  <ChevronUp className="h-4 w-4 shrink-0 text-[var(--fg-3)]" />
                ) : (
                  <ChevronDown className="h-4 w-4 shrink-0 text-[var(--fg-3)]" />
                )}
              </button>
              {isOpen ? (
                <div className="space-y-2.5 border-t border-[var(--rule)] bg-[var(--surface-2)] px-4 py-3.5 text-xs leading-relaxed">
                  <p className="text-[var(--fg-2)]">
                    <strong className="font-semibold text-[var(--danger)]">
                      What AI gets wrong:{" "}
                    </strong>
                    {item.aiFailureMode}
                  </p>
                  <p className="flex items-start gap-2 text-[var(--fg-2)]">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-[var(--ok)]"
                      aria-hidden="true"
                    />
                    <span>
                      <strong className="font-semibold text-[var(--ok)]">
                        Human verification step:{" "}
                      </strong>
                      {item.humanVerificationStep}
                    </span>
                  </p>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </DrawingSheet>
  );
}
