import { AlertTriangle, RefreshCw, ShieldAlert } from "lucide-react";

export function HumanSignOffNotice({ compact = false }: { compact?: boolean }) {
  return (
    <div
      role="note"
      aria-label="Qualified human sign-off requirement"
      className={`border border-[var(--warn)] border-l-2 bg-[var(--warn-tint)] text-[var(--fg-2)] ${
        compact ? "px-3.5 py-2.5 text-xs" : "px-4 py-3.5 text-sm"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <AlertTriangle
          className={`shrink-0 text-[var(--warn)] ${compact ? "mt-0.5 h-4 w-4" : "mt-0.5 h-4.5 w-4.5"}`}
          aria-hidden="true"
        />
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
            Qualified human sign-off required
          </p>
          <p className="mt-1 leading-relaxed text-[var(--fg-2)]">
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
      className={`border border-[var(--danger)] border-l-2 bg-[var(--danger-tint)] text-[var(--fg-2)] ${
        compact ? "px-3.5 py-2.5 text-xs" : "px-4 py-3.5 text-sm"
      }`}
    >
      <div className="flex items-start gap-2.5">
        <ShieldAlert
          className={`shrink-0 text-[var(--danger)] ${compact ? "mt-0.5 h-4 w-4" : "mt-0.5 h-4.5 w-4.5"}`}
          aria-hidden="true"
        />
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--danger)]">
            Confidentiality &amp; redaction hygiene
          </p>
          <p className="mt-1 leading-relaxed text-[var(--fg-2)]">
            Do not paste unredacted client personal data, off-market acquisition bids, unlodged
            architectural schemes, or confidential subcontractor tender pricing here. Always use
            anonymised project codes (for example,{" "}
            <code className="font-mono text-[var(--fg)]">[SITE-ALPHA]</code>).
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
      className="flex flex-col gap-3 border border-[var(--danger)] border-l-2 bg-[var(--danger-tint)] px-4 py-3.5 text-sm text-[var(--fg)] sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-start gap-2.5">
        <ShieldAlert
          className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[var(--danger)]"
          aria-hidden="true"
        />
        <p className="leading-relaxed text-[var(--fg-2)]">{message}</p>
      </div>
      {onRetry ? (
        <button
          type="button"
          onClick={onRetry}
          disabled={retrying}
          className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 border border-[var(--danger)] bg-[var(--bg-2)] px-3 py-1.5 font-mono text-xs font-semibold uppercase tracking-[0.04em] text-[var(--fg)] transition hover:bg-[var(--sel)] disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${retrying ? "animate-spin" : ""}`} />
          {retrying ? "Retrying..." : "Retry"}
        </button>
      ) : null}
    </div>
  );
}
