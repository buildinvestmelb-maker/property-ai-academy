"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

const APP_ID = "property-ai-academy" as const;
const APP_VERSION = "1.0.0" as const;
const THEME_STORAGE_KEY = "da-f-theme";

type ThemeMode = "dark" | "light";
type CompanionAppId = "feasolab-au" | "homelab-au" | "cutsheet-au";

interface SyncedOsProject {
  name: string;
  state?: string;
  devMarginPct?: number;
  grossFloorAreaSqm?: number;
}

type ChildToHostMessage =
  | { type: "APP_READY"; appId: typeof APP_ID; version: typeof APP_VERSION }
  | { type: "APP_FOCUS"; appId: typeof APP_ID }
  | {
      type: "OPEN_APP";
      targetAppId: CompanionAppId;
      appId: CompanionAppId;
      sourceAppId: typeof APP_ID;
    };

interface OsInitMessage {
  type: "OS_INIT";
  theme?: unknown;
  project?: unknown;
}

interface OsThemeSyncMessage {
  type: "OS_THEME_SYNC";
  theme?: unknown;
}

interface OsProjectSyncMessage {
  type: "OS_PROJECT_SYNC";
  project?: unknown;
  sourceAppId?: unknown;
}

type HostToChildMessage = OsInitMessage | OsThemeSyncMessage | OsProjectSyncMessage;

const COMPANION_APPS: ReadonlyArray<{ id: CompanionAppId; label: string }> = [
  { id: "feasolab-au", label: "Feaso.lab" },
  { id: "homelab-au", label: "Home.lab" },
  { id: "cutsheet-au", label: "CutSheet.lab" },
];

// Client-only module cache so synced site context survives App Router page transitions inside an iframe
let cachedHostOrigin = "*";
let cachedSyncedProject: SyncedOsProject | null = null;

function subscribeNoop(): () => void {
  return () => {};
}

function getClientEmbeddedSnapshot(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.parent !== window;
  } catch {
    return true;
  }
}

function getServerEmbeddedSnapshot(): boolean {
  return false;
}

function isHostToChildMessage(data: unknown): data is HostToChildMessage {
  if (!data || typeof data !== "object") return false;
  const type = (data as Record<string, unknown>).type;
  return type === "OS_INIT" || type === "OS_THEME_SYNC" || type === "OS_PROJECT_SYNC";
}

function parseTheme(value: unknown): ThemeMode | null {
  return value === "dark" || value === "light" ? value : null;
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function parseSyncedProject(raw: unknown): SyncedOsProject | null {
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

function applyHostTheme(theme: ThemeMode) {
  if (typeof document === "undefined" || typeof window === "undefined") return;
  document.documentElement.setAttribute("data-theme", theme);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore restricted storage contexts inside cross-origin iframes
  }
  window.dispatchEvent(new CustomEvent("da:theme", { detail: { theme } }));
}

export function OsBridgeSync() {
  const isEmbedded = useSyncExternalStore(
    subscribeNoop,
    getClientEmbeddedSnapshot,
    getServerEmbeddedSnapshot
  );
  const hostOriginRef = useRef<string>(cachedHostOrigin);
  const [syncedProject, setSyncedProject] = useState<SyncedOsProject | null>(
    () => cachedSyncedProject
  );

  const postToParent = useCallback((message: ChildToHostMessage) => {
    if (typeof window === "undefined" || !window.parent || window.parent === window) {
      return;
    }
    try {
      window.parent.postMessage(message, hostOriginRef.current || "*");
    } catch {
      try {
        window.parent.postMessage(message, "*");
      } catch {
        // Standalone or restricted parent no-op
      }
    }
  }, []);

  useEffect(() => {
    if (!isEmbedded) return;

    const onPointerDown = () => {
      postToParent({ type: "APP_FOCUS", appId: APP_ID });
    };

    const onMessage = (event: MessageEvent) => {
      if (event.source && event.source !== window.parent && event.source !== window) {
        return;
      }
      if (!isHostToChildMessage(event.data)) return;

      if (event.origin && event.origin !== "null") {
        hostOriginRef.current = event.origin;
        cachedHostOrigin = event.origin;
      }

      const msg = event.data;
      if (msg.type === "OS_INIT") {
        const nextTheme = parseTheme(msg.theme);
        if (nextTheme) {
          applyHostTheme(nextTheme);
        }
        const nextProject = parseSyncedProject(msg.project);
        if (nextProject) {
          cachedSyncedProject = nextProject;
          setSyncedProject(nextProject);
        }
      } else if (msg.type === "OS_THEME_SYNC") {
        const nextTheme = parseTheme(msg.theme);
        if (nextTheme) {
          applyHostTheme(nextTheme);
        }
      } else if (msg.type === "OS_PROJECT_SYNC") {
        if (msg.sourceAppId === APP_ID) return;
        const nextProject = parseSyncedProject(msg.project);
        if (nextProject) {
          cachedSyncedProject = nextProject;
          setSyncedProject(nextProject);
        }
      }
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("message", onMessage);
    postToParent({ type: "APP_READY", appId: APP_ID, version: APP_VERSION });

    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("message", onMessage);
    };
  }, [isEmbedded, postToParent]);

  const openCompanionApp = useCallback(
    (targetAppId: CompanionAppId) => {
      postToParent({
        type: "OPEN_APP",
        targetAppId,
        appId: targetAppId,
        sourceAppId: APP_ID,
      });
    },
    [postToParent]
  );

  if (!isEmbedded || !syncedProject) {
    return null;
  }

  const projectLabel = syncedProject.state
    ? `${syncedProject.name} (${syncedProject.state})`
    : syncedProject.name;

  return (
    <div
      role="region"
      aria-label="Lab Computer project context"
      className="no-print border-b border-[var(--rule)] bg-[var(--bg-2)] px-3 py-1.5 font-mono text-[10px] leading-snug text-[var(--fg-2)] sm:px-4 lg:px-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5">
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
          <span className="inline-flex shrink-0 items-center gap-1.5 uppercase tracking-[0.06em] text-[var(--fg-3)]">
            <span
              className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ok)]"
              aria-hidden="true"
            />
            <span>LAB OS SYNC</span>
          </span>
          <span className="text-[var(--rule-2)]" aria-hidden="true">
            ·
          </span>
          <span className="max-w-[260px] truncate font-medium text-[var(--fg)] sm:max-w-xs">
            {projectLabel}
          </span>
          {syncedProject.grossFloorAreaSqm !== undefined && syncedProject.grossFloorAreaSqm > 0 ? (
            <>
              <span className="text-[var(--rule-2)]" aria-hidden="true">
                ·
              </span>
              <span className="shrink-0 tabular-nums text-[var(--fg-3)]">
                {Math.round(syncedProject.grossFloorAreaSqm).toLocaleString("en-AU")} m² GFA
              </span>
            </>
          ) : null}
          {syncedProject.devMarginPct !== undefined ? (
            <>
              <span className="text-[var(--rule-2)]" aria-hidden="true">
                ·
              </span>
              <span className="shrink-0 tabular-nums text-[var(--fg-3)]">
                {syncedProject.devMarginPct.toFixed(1)}% margin
              </span>
            </>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-1.5">
          {COMPANION_APPS.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => openCompanionApp(app.id)}
              className="inline-flex cursor-pointer items-center border border-[var(--rule-2)] bg-[var(--bg)] px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.03em] text-[var(--fg-2)] transition hover:border-[var(--warn)] hover:text-[var(--warn)]"
            >
              {app.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
