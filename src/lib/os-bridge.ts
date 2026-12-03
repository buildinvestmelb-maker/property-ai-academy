import type {
  OsPatchRejectedMessageV2,
  ProjectV2,
  ThemeMode,
} from "@development-awareness/lab-contract";
import {
  APP_FOCUS_THROTTLE_MS,
  createWindowRateLimiter,
  isAllowedHostOrigin,
  logBridgeDrop,
  resolveInitialHostOrigin,
  validateInboundHostMessage,
} from "./bridge-guard";
import {
  APP_ID,
  APP_VERSION,
  BRIDGE_PROTOCOL_VERSION,
  buildAppActivityMessage,
  buildAppFocusMessage,
  buildAppReadyMessage,
  buildLearningPatchMessage,
  buildOpenAppMessage,
  buildRequestAuthMessage,
  formatPatchRejectedNotice,
  normalizeLegacyOrV2Project,
  parseHandoffCode,
  parseInboundHostMessage,
  parseTheme,
  type AcademyOutboundMessage,
  type CompanionAppId,
  type InboundHostParseResult,
  type NormalizedHostMessage,
} from "./os-bridge-contract";

export {
  APP_FOCUS_THROTTLE_MS,
  APP_ID,
  APP_VERSION,
  BRIDGE_PROTOCOL_VERSION,
  buildAppActivityMessage,
  buildAppFocusMessage,
  buildAppReadyMessage,
  buildLearningPatchMessage,
  buildOpenAppMessage,
  buildRequestAuthMessage,
  createWindowRateLimiter,
  formatPatchRejectedNotice,
  isAllowedHostOrigin,
  logBridgeDrop,
  normalizeLegacyOrV2Project,
  parseHandoffCode,
  parseInboundHostMessage,
  parseTheme,
  resolveInitialHostOrigin,
  validateInboundHostMessage,
  type AcademyOutboundMessage,
  type CompanionAppId,
  type InboundHostParseResult,
  type NormalizedHostMessage,
  type OsPatchRejectedMessageV2,
  type ProjectV2,
  type ThemeMode,
};

export const THEME_STORAGE_KEY = "da-f-theme";

export interface AppActivityPayload {
  sessionId: string;
  source: "academy";
  event: string;
  path: string;
  target: string;
  theme: ThemeMode;
  viewport: "mobile" | "tablet" | "desktop";
  meta: Record<string, string | number | boolean>;
}

export interface ExchangedUser {
  id: string;
  email: string;
  fullName: string;
  discipline: string;
}

export type ExchangeHandoffResult =
  | { ok: true; deduplicated?: boolean; user?: ExchangedUser }
  | { ok: false; status: number; error: string };

export const COMPANION_APPS: ReadonlyArray<{ id: CompanionAppId; label: string }> = [
  { id: "feasolab-au", label: "Feaso.lab" },
  { id: "homelab-au", label: "Home.lab" },
  { id: "cutsheet-au", label: "CutSheet.lab" },
];

// Client-only module caches so synced context & single-use handoff dedup survive App Router transitions
let cachedHostOrigin: string | null = null;
let cachedSyncedProject: ProjectV2 | null = null;
let cachedProjectRevision: number | null = null;
const inFlightHandoffs = new Map<string, Promise<ExchangeHandoffResult>>();
const processedHandoffs = new Set<string>();

export function __resetOsBridgeForTests(): void {
  cachedHostOrigin = null;
  cachedSyncedProject = null;
  cachedProjectRevision = null;
  inFlightHandoffs.clear();
  processedHandoffs.clear();
}

export function isEmbeddedInOs(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.parent !== window;
  } catch {
    return true;
  }
}

export function getCachedHostOrigin(): string | null {
  if (cachedHostOrigin && isAllowedHostOrigin(cachedHostOrigin)) {
    return cachedHostOrigin;
  }
  const initial = resolveInitialHostOrigin();
  if (initial) {
    cachedHostOrigin = initial;
    return initial;
  }
  return null;
}

export function setCachedHostOrigin(origin: string): boolean {
  if (isAllowedHostOrigin(origin)) {
    cachedHostOrigin = origin;
    return true;
  }
  return false;
}

export function getCachedSyncedProject(): ProjectV2 | null {
  return cachedSyncedProject;
}

export function setCachedSyncedProject(project: ProjectV2 | null): void {
  cachedSyncedProject = project;
  if (project) {
    cachedProjectRevision = project.identity.revision;
  }
}

export function getCachedProjectRevision(): number | null {
  return cachedProjectRevision;
}

export function setCachedProjectRevision(revision: number | null): void {
  cachedProjectRevision = revision;
}

export function postToHost(message: AcademyOutboundMessage): boolean {
  if (typeof window === "undefined" || !window.parent || window.parent === window) {
    return false;
  }
  const targetOrigin = getCachedHostOrigin();
  if (!targetOrigin || !isAllowedHostOrigin(targetOrigin)) {
    return false;
  }
  try {
    window.parent.postMessage(message, targetOrigin);
    return true;
  } catch {
    return false;
  }
}

export function notifyAppReady(): boolean {
  return postToHost(buildAppReadyMessage());
}

export function notifyAppFocus(): boolean {
  return postToHost(buildAppFocusMessage());
}

export function openCompanionApp(targetAppId: CompanionAppId): boolean {
  return postToHost(buildOpenAppMessage(targetAppId));
}

export function requestHostAuth(reason?: string): boolean {
  return postToHost(buildRequestAuthMessage(reason));
}

export function relayHostActivity(payload: {
  event: string;
  target?: string;
  meta?: Record<string, string | number | boolean>;
}): boolean {
  const msg = buildAppActivityMessage(payload);
  if (!msg) return false;
  return postToHost(msg);
}

export function applyHostTheme(theme: ThemeMode): void {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  document.documentElement.setAttribute("data-theme", theme);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore restricted storage contexts inside cross-origin iframes
  }
  window.dispatchEvent(new CustomEvent("da:theme", { detail: { theme } }));
}

/**
 * Exchanges a single-use Lab Computer OS Bridge handoff code for an Academy HttpOnly session.
 * Deduplicates in-flight and already-processed codes so React re-mounts or duplicate postMessages
 * never trigger duplicate /api/auth/exchange requests.
 */
export async function exchangeOsAuthHandoff(rawCode: unknown): Promise<ExchangeHandoffResult> {
  const handoffCode = parseHandoffCode(rawCode);
  if (!handoffCode) {
    return { ok: false, status: 400, error: "Invalid handoff code." };
  }

  if (processedHandoffs.has(handoffCode)) {
    return { ok: true, deduplicated: true };
  }

  const existingPromise = inFlightHandoffs.get(handoffCode);
  if (existingPromise) {
    return existingPromise;
  }

  const task: Promise<ExchangeHandoffResult> = (async () => {
    try {
      const res = await fetch("/api/auth/exchange", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ handoffCode }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        user?: ExchangedUser;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        return {
          ok: false,
          status: res.status,
          error: data.error || "Could not complete Lab Account sign-in right now.",
        };
      }

      processedHandoffs.add(handoffCode);
      if (processedHandoffs.size > 32) {
        const oldest = processedHandoffs.values().next().value;
        if (oldest) processedHandoffs.delete(oldest);
      }

      return {
        ok: true,
        deduplicated: false,
        user: data.user,
      };
    } catch {
      return {
        ok: false,
        status: 0,
        error: "Network interrupted while completing Lab Account sign-in.",
      };
    } finally {
      inFlightHandoffs.delete(handoffCode);
    }
  })();

  inFlightHandoffs.set(handoffCode, task);
  return task;
}
