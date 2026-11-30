import { AlertTriangle, RefreshCw, ShieldAlert } from "lucide-react";

export function HumanSignOffNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div
      role="note"
      aria-label="Qualified human sign-off requirement"
      className={`rounded-lg border border-[#e6cba0] bg-[#fdf6e9] text-[#5c3305] ${
        compact ? "px-3.5 py-2.5 text-xs" : "px-4 py-3.5 text-sm"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle
          className={`shrink-0 text-[#8c4f08] ${compact ? "mt-0.5 h-4 w-4" : "mt-0.5 h-4.5 w-4.5"}`}
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold text-[#6e3d05]">
            Qualified Human Sign-Off Required
          </p>
          <p className="mt-0.5 leading-relaxed text-[#5c3305]">
            AI outputs are working drafts only. Statutory planning timeframes, structural
            engineering math, $/sqm construction pricing, and formal API valuations always
            require independent verification and qualified human sign-off before external issue.
          </p>
        </div>
      </div>
    </div>
  );
}

export function ConfidentialityRedactionNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div
      role="note"
      aria-label="Confidentiality and redaction reminder"
      className={`rounded-lg border border-[#e5b7b7] bg-[#fdf0f0] text-[#6d1818] ${
        compact ? "px-3.5 py-2.5 text-xs" : "px-4 py-3.5 text-sm"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <ShieldAlert
          className={`shrink-0 text-[#9f2525] ${compact ? "mt-0.5 h-4 w-4" : "mt-0.5 h-4.5 w-4.5"}`}
          aria-hidden="true"
        />
        <div>
          <p className="font-semibold text-[#7d1b1b]">
            Confidentiality &amp; Redaction Hygiene Reminder
          </p>
          <p className="mt-0.5 leading-relaxed text-[#6d1818]">
            Do not paste unredacted client personal data, off-market acquisition bids, unlodged
            architectural schemes, or confidential subcontractor tender pricing here. Always use
            anonymised project codes (for example, <code className="font-mono">[SITE-ALPHA]</code>).
          </p>
        </div>
      </div>
    </div>
  );
}

export function ServiceRetryBanner({
  message,
  onRetry,
  retrying = false,
}: {
  message: string;
  onRetry?: () => void;
  retrying?: boolean;
}) {
  return (
    <div
      role="alert"
      className="flex flex-col gap-3 rounded-lg border border-[#e5b7b7] bg-[#fdf0f0] px-4 py-3.5 text-sm text-[#6d1818] sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-2.5">
        <ShieldAlert className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#9f2525]" aria-hidden="true" />
        <p className="leading-relaxed">{message}</p>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-[#9f2525] bg-white px-3 py-1.5 text-xs font-semibold text-[#9f2525] transition hover:bg-[#fdf0f0] disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${retrying ? "animate-spin" : ""}`} />
          {retrying ? "Retrying..." : "Retry"}
        </button>
      ) : null}
    </div>
  );
}
