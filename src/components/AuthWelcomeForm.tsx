"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import { DISCIPLINES } from "@/data/disciplines";
import { ServiceRetryBanner } from "@/components/GuardrailBanners";
import type { DisciplineSlug } from "@/data/types";

export function AuthWelcomeForm({
  initialMode = "register",
  nextPath,
}: {
  initialMode?: "register" | "login";
  nextPath?: string;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"register" | "login">(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [primaryDiscipline, setPrimaryDiscipline] = useState<DisciplineSlug>("town-planning");

  const [submitting, setSubmitting] = useState(false);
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

  async function submitAuth() {
    if (submitting) return;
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

      const safeNext =
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : data.nextUrl || "/diagnostic";
      router.push(safeNext);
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
    <div className="rounded-xl border border-[#ddd6c8] bg-white p-6 shadow-sm sm:p-7">
      <div className="flex rounded-lg border border-[#e3ddd2] bg-[#f8f6f1] p-1">
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setFieldErrors({});
            setFormError(null);
          }}
          className={`flex-1 rounded-md px-3 py-2 text-xs font-semibold transition ${
            mode === "register"
              ? "bg-[#181715] text-[#f8f6f1] shadow-2xs"
              : "text-[#504c45] hover:text-[#181715]"
          }`}
        >
          Create Free Account
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setFieldErrors({});
            setFormError(null);
          }}
          className={`flex-1 rounded-md px-3 py-2 text-xs font-semibold transition ${
            mode === "login"
              ? "bg-[#181715] text-[#f8f6f1] shadow-2xs"
              : "text-[#504c45] hover:text-[#181715]"
          }`}
        >
          Sign In
        </button>
      </div>

      <p className="mt-4 text-xs leading-relaxed text-[#504c45]">
        {mode === "register"
          ? "Free enrolment with cloud progress sync, saved RICS reliability logs, and role-tagged CPD certificates. Zero AI API keys required."
          : "Sign back in to continue your pathway, review saved reliability logs, or print your CPD certificates."}
      </p>

      {formError ? (
        <div className="mt-4">
          {retryable ? (
            <ServiceRetryBanner
              message={formError}
              onRetry={() => void submitAuth()}
              retrying={submitting}
            />
          ) : (
            <div
              role="alert"
              className="rounded-lg border border-[#e5b7b7] bg-[#fdf0f0] px-3.5 py-2.5 text-xs text-[#6d1818]"
            >
              {formError}
            </div>
          )}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        {mode === "register" ? (
          <div>
            <label
              htmlFor="auth-full-name"
              className="block text-xs font-semibold text-[#181715]"
            >
              Full Name (appears on your CPD Certificate)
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
              className="mt-1 w-full rounded-md border border-[#cfc7b8] bg-white px-3 py-2 text-sm text-[#181715] placeholder:text-[#9c9487] focus:border-[#b84a27] focus:outline-none"
            />
            {fieldErrors.fullName ? (
              <p className="mt-1 text-xs text-[#9f2525]">{fieldErrors.fullName}</p>
            ) : null}
          </div>
        ) : null}

        <div>
          <label htmlFor="auth-email" className="block text-xs font-semibold text-[#181715]">
            Email Address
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
            className="mt-1 w-full rounded-md border border-[#cfc7b8] bg-white px-3 py-2 text-sm text-[#181715] placeholder:text-[#9c9487] focus:border-[#b84a27] focus:outline-none"
          />
          {fieldErrors.email ? (
            <p className="mt-1 text-xs text-[#9f2525]">{fieldErrors.email}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="auth-password"
            className="block text-xs font-semibold text-[#181715]"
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
            className="mt-1 w-full rounded-md border border-[#cfc7b8] bg-white px-3 py-2 text-sm text-[#181715] placeholder:text-[#9c9487] focus:border-[#b84a27] focus:outline-none"
          />
          {fieldErrors.password ? (
            <p className="mt-1 text-xs text-[#9f2525]">{fieldErrors.password}</p>
          ) : null}
        </div>

        {mode === "register" ? (
          <div>
            <label
              htmlFor="auth-discipline"
              className="block text-xs font-semibold text-[#181715]"
            >
              Primary Built-Environment Discipline (switchable anytime)
            </label>
            <select
              id="auth-discipline"
              name="primaryDiscipline"
              value={primaryDiscipline}
              onChange={(e) => setPrimaryDiscipline(e.target.value as DisciplineSlug)}
              className="mt-1 w-full rounded-md border border-[#cfc7b8] bg-white px-3 py-2 text-sm text-[#181715] focus:border-[#b84a27] focus:outline-none"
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
          className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#b84a27] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#97391b] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{mode === "register" ? "Creating Account..." : "Signing In..."}</span>
            </>
          ) : (
            <>
              <span>
                {mode === "register"
                  ? "Start 5-Question Placement Check"
                  : "Sign In to Academy"}
              </span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
