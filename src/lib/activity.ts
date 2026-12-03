import { isEmbeddedInOs, relayHostActivity, type AppActivityPayload } from "@/lib/os-bridge";

export const ACTIVITY_ENDPOINT = "https://development-awareness-website.vercel.app/api/activity";
export const ACTIVITY_SOURCE = "academy" as const;

const ANON_SESSION_STORAGE_KEY = "da_academy_anon_session_v1";
const MAX_PAYLOAD_BYTES = 1024;

export type AcademyActivityEvent =
  | "app_loaded"
  | "diagnostic_completed"
  | "track_selected"
  | "lesson_completed"
  | "quiz_submitted"
  | "capstone_submitted"
  | "reliability_log_saved"
  | "certificate_issued";

export type ActivityMetaInput = Record<string, string | number | boolean | undefined>;

const FORBIDDEN_META_KEYS = new Set([
  "email",
  "name",
  "fullname",
  "full_name",
  "phone",
  "mobile",
  "address",
  "message",
  "note",
  "notes",
  "filename",
  "file_name",
  "token",
  "password",
  "secret",
  "ip",
  "cookie",
  "content",
  "text",
  "body",
  "client",
  "dealname",
  "projectname",
]);

let memorySessionId: string | null = null;

function generateAnonUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  const hex = () => Math.floor(Math.random() * 0x10000).toString(16).padStart(4, "0");
  return `${hex()}${hex()}-${hex()}-4${hex().slice(1)}-8${hex().slice(1)}-${hex()}${hex()}${hex()}`;
}

export function getAnonymousSessionId(): string {
  if (typeof window === "undefined") {
    return "";
  }
  try {
    const existing = window.sessionStorage.getItem(ANON_SESSION_STORAGE_KEY);
    if (existing && /^[a-zA-Z0-9._:/-]{8,64}$/.test(existing)) {
      memorySessionId = existing;
      return existing;
    }
    const created = memorySessionId ?? generateAnonUuid();
    memorySessionId = created;
    window.sessionStorage.setItem(ANON_SESSION_STORAGE_KEY, created);
    return created;
  } catch {
    if (!memorySessionId) {
      memorySessionId = generateAnonUuid();
    }
    return memorySessionId;
  }
}

function sanitizeToken(raw: string | undefined, maxLen: number): string {
  if (!raw) return "";
  const trimmed = raw.trim().slice(0, maxLen);
  if (!trimmed || trimmed.includes("@") || /[<>"'`]/.test(trimmed)) {
    return "";
  }
  return trimmed;
}

function sanitizeMeta(meta?: ActivityMetaInput): Record<string, string | number | boolean> {
  const clean: Record<string, string | number | boolean> = {};
  if (!meta || typeof meta !== "object" || Array.isArray(meta)) {
    return clean;
  }

  let count = 0;
  for (const [rawKey, rawVal] of Object.entries(meta)) {
    if (count >= 6) break;
    if (rawVal === undefined || rawVal === null) continue;

    const key = rawKey.trim();
    const lower = key.toLowerCase();
    if (!key || key.length > 32 || !/^[a-zA-Z0-9_-]+$/.test(key) || FORBIDDEN_META_KEYS.has(lower)) {
      continue;
    }

    if (typeof rawVal === "boolean") {
      clean[key] = rawVal;
      count += 1;
    } else if (typeof rawVal === "number" && Number.isFinite(rawVal)) {
      clean[key] = Math.round(rawVal * 100) / 100;
      count += 1;
    } else if (typeof rawVal === "string") {
      const safe = sanitizeToken(rawVal, 64);
      if (safe) {
        clean[key] = safe;
        count += 1;
      }
    }
  }

  return clean;
}

function detectTheme(): "dark" | "light" {
  if (typeof document === "undefined") return "dark";
  return document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
}

function detectViewport(): "mobile" | "tablet" | "desktop" {
  if (typeof window === "undefined") return "desktop";
  if (window.innerWidth < 768) return "mobile";
  if (window.innerWidth < 1024) return "tablet";
  return "desktop";
}

/**
 * Emits a strictly zero-PII product milestone event.
 * - Embedded inside Lab Computer OS: relays to the host via APP_ACTIVITY bridge message.
 * - Standalone: dispatches via navigator.sendBeacon (text/plain CORS-safelisted JSON body)
 *   with a non-blocking keepalive fetch fallback.
 * Never sends emails, names, free-text reflections, or reliability log entries.
 */
export function emitActivity(
  event: AcademyActivityEvent,
  target?: string,
  meta?: ActivityMetaInput
): void {
  if (typeof window === "undefined") return;

  try {
    const sessionId = getAnonymousSessionId();
    if (!sessionId) return;

    const cleanTarget = sanitizeToken(target, 80);
    const cleanMeta = sanitizeMeta(meta);

    if (isEmbeddedInOs()) {
      relayHostActivity({
        event,
        ...(cleanTarget ? { target: cleanTarget } : {}),
        ...(Object.keys(cleanMeta).length > 0 ? { meta: cleanMeta } : {}),
      });
      return;
    }

    const payload: AppActivityPayload = {
      sessionId,
      source: ACTIVITY_SOURCE,
      event,
      path: sanitizeToken(window.location.pathname, 120),
      target: cleanTarget,
      theme: detectTheme(),
      viewport: detectViewport(),
      meta: cleanMeta,
    };

    const serialized = JSON.stringify(payload);
    if (serialized.length > MAX_PAYLOAD_BYTES) {
      return;
    }

    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      // text/plain;charset=UTF-8 avoids credentialed CORS preflight drops on sendBeacon
      // while the receiving endpoint parses raw JSON strings directly.
      const blob = new Blob([serialized], { type: "text/plain;charset=UTF-8" });
      const queued = navigator.sendBeacon(ACTIVITY_ENDPOINT, blob);
      if (queued) {
        return;
      }
    }

    if (typeof fetch === "function") {
      void fetch(ACTIVITY_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: serialized,
        keepalive: true,
        mode: "cors",
        credentials: "omit",
      }).catch(() => {
        // Non-blocking telemetry: ignore network or offline errors silently
      });
    }
  } catch {
    // Telemetry must never disrupt learner interactions
  }
}
