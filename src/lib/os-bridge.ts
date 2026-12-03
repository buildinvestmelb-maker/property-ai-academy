import {
  APP_FOCUS_THROTTLE_MS,
  createWindowRateLimiter,
  isAllowedHostOrigin,
  logBridgeDrop,
  resolveInitialHostOrigin,
  validateInboundHostMessage,
} from "./bridge-guard";

export {
  APP_FOCUS_THROTTLE_MS,
  createWindowRateLimiter,
  isAllowedHostOrigin,
  logBridgeDrop,
  resolveInitialHostOrigin,
  validateInboundHostMessage,
};

export const APP_ID = "property-ai-academy" as const;
export const APP_VERSION = "1.0.0" as const;
export const THEME_STORAGE_KEY = "da-f-theme";

export type ThemeMode = "dark" | "light";
export type CompanionAppId = "feasolab-au" | "homelab-au" | "cutsheet-au";

export interface SyncedOsProject {
  name: string;
  state?: string;
  devMarginPct?: number;
  grossFloorAreaSqm?: number;
}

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

export type ChildToHostMessage =
  | { type: "APP_READY"; appId: typeof APP_ID; version: typeof APP_VERSION }
  | { type: "APP_FOCUS"; appId: typeof APP_ID }
  | {
      type: "OPEN_APP";
      targetAppId: CompanionAppId;
      appId: CompanionAppId;
      sourceAppId: typeof APP_ID;
    }
  | {
      type: "REQUEST_AUTH";
      appId: typeof APP_ID;
      reason?: string;
    }
  | ({
      type: "APP_ACTIVITY";
      appId: typeof APP_ID;
    } & AppActivityPayload);

export interface OsInitMessage {
  type: "OS_INIT";
  theme?: unknown;
  project?: unknown;
  handoffCode?: unknown;
}

export interface OsThemeSyncMessage {
  type: "OS_THEME_SYNC";
  theme?: unknown;
}

export interface OsProjectSyncMessage {
  type: "OS_PROJECT_SYNC";
  project?: unknown;
  sourceAppId?: unknown;
}

export interface OsAuthHandoffMessage {
  type: "OS_AUTH_HANDOFF";
  handoffCode?: unknown;
  code?: unknown;
}

export type HostToChildMessage =
  | OsInitMessage
  | OsThemeSyncMessage
  | OsProjectSyncMessage
  | OsAuthHandoffMessage;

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
let cachedSyncedProject: SyncedOsProject | null = null;
const inFlightHandoffs = new Map<string, Promise<ExchangeHandoffResult>>();
const processedHandoffs = new Set<string>();

export function __resetOsBridgeForTests(): void {
  cachedHostOrigin = null;
  cachedSyncedProject = null;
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

export function getCachedSyncedProject(): SyncedOsProject | null {
  return cachedSyncedProject;
}

export function setCachedSyncedProject(project: SyncedOsProject | null): void {
  cachedSyncedProject = project;
}

export function postToHost(message: ChildToHostMessage): boolean {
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
  return postToHost({ type: "APP_READY", appId: APP_ID, version: APP_VERSION });
}

export function notifyAppFocus(): boolean {
  return postToHost({ type: "APP_FOCUS", appId: APP_ID });
}

export function openCompanionApp(targetAppId: CompanionAppId): boolean {
  return postToHost({
    type: "OPEN_APP",
    targetAppId,
    appId: targetAppId,
    sourceAppId: APP_ID,
  });
}

export function requestHostAuth(reason?: string): boolean {
  return postToHost({
    type: "REQUEST_AUTH",
    appId: APP_ID,
    ...(reason ? { reason } : {}),
  });
}

export function relayHostActivity(payload: AppActivityPayload): boolean {
  return postToHost({
    type: "APP_ACTIVITY",
    appId: APP_ID,
    ...payload,
  });
}

export function isHostToChildMessage(data: unknown): data is HostToChildMessage {
  if (!data || typeof data !== "object") return false;
  const type = (data as Record<string, unknown>).type;
  return (
    type === "OS_INIT" ||
    type === "OS_THEME_SYNC" ||
    type === "OS_PROJECT_SYNC" ||
    type === "OS_AUTH_HANDOFF"
  );
}

export function parseTheme(value: unknown): ThemeMode | null {
  return value === "dark" || value === "light" ? value : null;
}

export function parseHandoffCode(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length < 32 || trimmed.length > 128 || /\s/.test(trimmed)) {
    return null;
  }
  return trimmed;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

export function parseSyncedProject(raw: unknown): SyncedOsProject | null {
  const obj = asRecord(raw);
  if (!obj) return null;

  const rawName = typeof obj.name === "string" ? obj.name.trim().slice(0, 120) : "";
  const location = asRecord(obj.location);
  const rawState =
    location && typeof location.state === "string" ? location.state.trim().slice(0, 24) : "";

  const feasibility = asRecord(obj.feasibility);
  const rawMargin = feasibility?.devMarginPct;
  const devMarginPct =
    typeof rawMargin === "number" && Number.isFinite(rawMargin) ? rawMargin : undefined;

  const massing = asRecord(obj.massing);
  const rawGfa = massing?.grossFloorAreaSqm;
  const grossFloorAreaSqm =
    typeof rawGfa === "number" && Number.isFinite(rawGfa) && rawGfa >= 0 ? rawGfa : undefined;

  if (!rawName && !rawState && devMarginPct === undefined && grossFloorAreaSqm === undefined) {
    return null;
  }

  return {
    name: rawName || "Active site",
    state: rawState || undefined,
    devMarginPct,
    grossFloorAreaSqm,
  };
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
