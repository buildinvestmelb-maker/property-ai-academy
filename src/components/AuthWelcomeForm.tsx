"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Cloud, Loader2 } from "lucide-react";
import { DISCIPLINES } from "@/data/disciplines";
import { ServiceRetryBanner } from "@/components/GuardrailBanners";
import { isEmbeddedInOs, requestHostAuth } from "@/lib/os-bridge";
import type { DisciplineSlug } from "@/data/types";

function subscribeNoop(): () => void {
  return () => {};
}

function getServerFalse(): boolean {
  return false;
}

export function AuthWelcomeForm({
  initialMode = "register",
  initialDiscipline = "town-planning",
  initialName = "",
  hasLocalGuestData = false,
  cloudConfigured = true,
  onSyncLocalProgress,
  onAuthenticated,
}: {
  initialMode?: "register" | "login";
  initialDiscipline?: DisciplineSlug;
  initialName?: string;
  hasLocalGuestData?: boolean;
  cloudConfigured?: boolean;
  onSyncLocalProgress?: () => Promise<{ ok: boolean; error?: string; syncedAny?: boolean }>;
  onAuthenticated?: () => void;
}) {
  const router = useRouter();
  const isEmbedded = useSyncExternalStore(subscribeNoop, isEmbeddedInOs, getServerFalse);
  const [mode, setMode] = useState<"register" | "login">(initialMode);
  const [fullName, setFullName] = useState(
    initialName && initialName !== "Learner" ? initialName : ""
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [primaryDiscipline, setPrimaryDiscipline] = useState<DisciplineSlug>(initialDiscipline);

  const [submitting, setSubmitting] = useState(false);
  const [syncPendingRetry, setSyncPendingRetry] = useState(false);
  const [hostAuthRequested, setHostAuthRequested] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [retryable, setRetryable] = useState(false);

  function validateLocally(): boolean {
    const errors: Record<string, string> = {};
    if (mode === "register") {
      const trimmedName = fullName.trim();
      if (trimmedName.length < 2 || !/[a-zA-Z0-9]/.test(trimmedName)) {
        errors.fullName = "Please enter your full name (at least 2 letters).";
      } else if (trimmedName.length > 100) {
        errors.fullName = "Full name must be 100 characters or fewer.";
      }
    }

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errors.email = "Please enter a valid work or personal email address.";
    }

    if (mode === "register") {
      if (password.trim().length < 8) {
        errors.password = "Please choose a password with at least 8 characters (not spaces only).";
      } else if (password.length > 128) {
        errors.password = "Password must be 128 characters or fewer.";
      }
    } else if (!password) {
      errors.password = "Please enter your password.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function runSyncAfterAuth() {
    if (!onSyncLocalProgress) {
      onAuthenticated?.();
      router.refresh();
      return;
    }

    setSubmitting(true);
    setFormError(null);
    setRetryable(false);
    try {
      const syncRes = await onSyncLocalProgress();
      if (!syncRes.ok) {
        setSyncPendingRetry(true);
        setFormError(
          syncRes.error ||
            "Signed in, but syncing local browser progress failed. Your local work is preserved—please retry."
        );
        setRetryable(true);
        return;
      }
      setSyncPendingRetry(false);
      onAuthenticated?.();
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  }

  async function submitAuth() {
    if (submitting) return;
    if (syncPendingRetry) {
      await runSyncAfterAuth();
      return;
    }

    setFormError(null);
    setRetryable(false);

    if (!validateLocally()) {
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const payload =
        mode === "register"
          ? {
              fullName: fullName.trim(),
              email: email.trim().toLowerCase(),
              password,
              primaryDiscipline,
            }
          : {
              email: email.trim().toLowerCase(),
              password,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (data.fieldErrors && typeof data.fieldErrors === "object") {
          setFieldErrors(data.fieldErrors);
        }
        setFormError(
          data.error || "We could not complete your request right now. Please try again."
        );
        setRetryable(Boolean(data.retryable) || res.status >= 500);
        return;
      }

      if (onSyncLocalProgress) {
        const syncRes = await onSyncLocalProgress();
        if (!syncRes.ok) {
          setSyncPendingRetry(true);
          setFormError(
            syncRes.error ||
              "Signed in, but syncing local browser progress failed. Your local work is preserved—please retry."
          );
          setRetryable(true);
          return;
        }
      }

      onAuthenticated?.();
      router.refresh();
    } catch {
      setFormError(
        "Unable to reach the cloud server. Your details are still here—please try again."
      );
      setRetryable(true);
    } finally {
      setSubmitting(false);
    }
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    void submitAuth();
  }

  return (
    <div className="space-y-4">
      {!cloudConfigured ? (
        <div
          role="status"
          className="border border-[var(--warn)] border-l-2 bg-[var(--warn-tint)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--fg-2)]"
        >
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
            Local browser storage active
          </p>
          <p className="mt-1">
            Cloud database storage is not yet configured on this deployment. You can continue using
            every lab, sample pack, reliability log, and printable CPD certificate locally in this
            browser without signing in.
          </p>
        </div>
      ) : null}

      {isEmbedded && cloudConfigured ? (
        <div className="border border-[var(--rule-2)] bg-[var(--surface-2)] p-3.5">
          <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.06em] text-[var(--warn)]">
            Lab Computer unified sign-in
          </p>
          <p className="mt-1 text-xs leading-relaxed text-[var(--fg-2)]">
            Use your Development Awareness Lab Account to sync progress across Academy.lab and
            companion .lab tools without creating a separate password.
          </p>
          <button
            type="button"
            onClick={() => {
              requestHostAuth("cloud_sync");
              setHostAuthRequested(true);
            }}
            className="mt-2.5 inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-[var(--warn)] bg-[var(--warn-tint)] px-3.5 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.05em] text-[var(--warn)] transition hover:bg-[var(--bg)]"
          >
            <Cloud className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Continue with Lab Account</span>
          </button>
          {hostAuthRequested ? (
            <p role="status" className="mt-2 font-mono text-[10px] text-[var(--fg-3)]">
              Sign-in request sent to Lab Computer. Your workspace will sync automatically once
              verified.
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="grid grid-cols-2 border border-[var(--rule-2)] bg-[var(--surface-2)]">
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setFieldErrors({});
            setFormError(null);
            setSyncPendingRetry(false);
          }}
          className={`cursor-pointer px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.05em] transition ${
            mode === "register"
              ? "bg-[var(--fg)] text-[var(--bg)]"
              : "text-[var(--fg-3)] hover:text-[var(--fg)]"
          }`}
        >
          Create account
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setFieldErrors({});
            setFormError(null);
            setSyncPendingRetry(false);
          }}
          className={`cursor-pointer border-l border-[var(--rule-2)] px-3 py-2 font-mono text-[11px] font-semibold uppercase tracking-[0.05em] transition ${
            mode === "login"
              ? "bg-[var(--fg)] text-[var(--bg)]"
              : "text-[var(--fg-3)] hover:text-[var(--fg)]"
          }`}
        >
          Sign in
        </button>
      </div>

      <p className="text-xs leading-relaxed text-[var(--fg-2)]">
        {mode === "register"
          ? "Optional free account for cross-device cloud sync across Academy.lab. Your progress, Written Reliability Decisions, and CPD certificates remain private to your account."
          : "Sign in to sync your private Academy.lab progress, reliability logs, and CPD certificates across desktop and mobile."}
      </p>

      {hasLocalGuestData ? (
        <div className="flex items-start gap-2 border border-[var(--rule)] bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--fg-2)]">
          <Cloud className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--warn)]" aria-hidden="true" />
          <span>
            Existing browser progress will merge automatically into your private cloud account on
            sign-in without creating duplicates.
          </span>
        </div>
      ) : null}

      {formError ? (
        <div>
          {retryable ? (
            <ServiceRetryBanner
              message={formError}
              onRetry={() => void submitAuth()}
              retrying={submitting}
            />
          ) : (
            <div
              role="alert"
              className="border border-[var(--danger)] border-l-2 bg-[var(--danger-tint)] px-3.5 py-2.5 text-xs text-[var(--fg)]"
            >
              {formError}
            </div>
          )}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {mode === "register" ? (
          <div>
            <label
              htmlFor="auth-full-name"
              className="block font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
            >
              Full name (printed on CPD certificates)
            </label>
            <input
              id="auth-full-name"
              name="fullName"
              type="text"
              autoComplete="name"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: "" }));
              }}
              placeholder="e.g., Jordan Patel"
              className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-3)] focus:border-[var(--warn)] focus:outline-none"
            />
            {fieldErrors.fullName ? (
              <p className="mt-1 text-xs text-[var(--danger)]">{fieldErrors.fullName}</p>
            ) : null}
          </div>
        ) : null}

        <div>
          <label
            htmlFor="auth-email"
            className="block font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
          >
            Email address
          </label>
          <input
            id="auth-email"
            name="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: "" }));
            }}
            placeholder="name@company.com.au"
            className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-3)] focus:border-[var(--warn)] focus:outline-none"
          />
          {fieldErrors.email ? (
            <p className="mt-1 text-xs text-[var(--danger)]">{fieldErrors.email}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="block font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
          >
            Password
          </label>
          <input
            id="auth-password"
            name="password"
            type="password"
            autoComplete={mode === "register" ? "new-password" : "current-password"}
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((p) => ({ ...p, password: "" }));
            }}
            placeholder={mode === "register" ? "Minimum 8 characters" : "Enter your password"}
            className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] placeholder:text-[var(--fg-3)] focus:border-[var(--warn)] focus:outline-none"
          />
          {fieldErrors.password ? (
            <p className="mt-1 text-xs text-[var(--danger)]">{fieldErrors.password}</p>
          ) : null}
        </div>

        {mode === "register" ? (
          <div>
            <label
              htmlFor="auth-discipline"
              className="block font-mono text-[11px] font-medium uppercase tracking-[0.05em] text-[var(--fg-3)]"
            >
              Primary specialist field
            </label>
            <select
              id="auth-discipline"
              name="primaryDiscipline"
              value={primaryDiscipline}
              onChange={(e) => setPrimaryDiscipline(e.target.value as DisciplineSlug)}
              className="mt-1.5 w-full border border-[var(--rule-2)] bg-[var(--bg)] px-3 py-2 text-sm text-[var(--fg)] focus:border-[var(--warn)] focus:outline-none"
            >
              {DISCIPLINES.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <button
          type="submit"
          id="auth-submit-button"
          disabled={submitting}
          className="inline-flex w-full cursor-pointer items-center justify-center gap-2 border border-[var(--fg)] bg-[var(--fg)] px-4 py-2.5 font-mono text-xs font-semibold uppercase tracking-[0.06em] text-[var(--bg)] transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>
                {syncPendingRetry
                  ? "Syncing local progress..."
                  : mode === "register"
                    ? "Creating account..."
                    : "Signing in..."}
              </span>
            </>
          ) : (
            <>
              <span>
                {syncPendingRetry
                  ? "Retry cloud sync"
                  : mode === "register"
                    ? "Create account & enable sync"
                    : "Sign in & sync progress"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
