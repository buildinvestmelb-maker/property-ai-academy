"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useAcademyState } from "@/components/AcademyStateProvider";
import { emitActivity } from "@/lib/activity";
import {
  APP_ID,
  COMPANION_APPS,
  applyHostTheme,
  exchangeOsAuthHandoff,
  getCachedSyncedProject,
  isEmbeddedInOs,
  isHostToChildMessage,
  notifyAppFocus,
  notifyAppReady,
  openCompanionApp,
  parseHandoffCode,
  parseSyncedProject,
  parseTheme,
  requestHostAuth,
  setCachedHostOrigin,
  setCachedSyncedProject,
  type CompanionAppId,
  type SyncedOsProject,
} from "@/lib/os-bridge";

let appLoadedEmitted = false;

function subscribeNoop(): () => void {
  return () => {};
}

function getServerEmbeddedSnapshot(): boolean {
  return false;
}

export function OsBridgeSync() {
  const router = useRouter();
  const { mode, cloudConfigured, syncGuestProgressToCloud, closeAuthModal } = useAcademyState();

  const isEmbedded = useSyncExternalStore(
    subscribeNoop,
    isEmbeddedInOs,
    getServerEmbeddedSnapshot
  );
  const [syncedProject, setSyncedProject] = useState<SyncedOsProject | null>(() =>
    getCachedSyncedProject()
  );
  const [ssoSyncing, setSsoSyncing] = useState(false);

  const latestRef = useRef({
    mode,
    syncGuestProgressToCloud,
    closeAuthModal,
    router,
  });

  useEffect(() => {
    latestRef.current = {
      mode,
      syncGuestProgressToCloud,
      closeAuthModal,
      router,
    };
  }, [mode, syncGuestProgressToCloud, closeAuthModal, router]);

  useEffect(() => {
    if (!isEmbedded) {
      if (!appLoadedEmitted) {
        appLoadedEmitted = true;
        emitActivity("app_loaded", "standalone", { embedded: false });
      }
      return;
    }

    let cancelled = false;

    const handleAuthHandoff = async (rawCode: unknown) => {
      const code = parseHandoffCode(rawCode);
      if (!code) return;

      if (!cancelled) {
        setSsoSyncing(true);
      }

      try {
        const result = await exchangeOsAuthHandoff(code);
        if (!result.ok || result.deduplicated) {
          return;
        }

        // Only merge browser guest progress when transitioning from guest mode into cloud sync,
        // preserving strict per-user isolation if an authenticated user switches Lab Accounts.
        if (latestRef.current.mode === "guest") {
          await latestRef.current.syncGuestProgressToCloud();
        }

        latestRef.current.closeAuthModal();
        latestRef.current.router.refresh();
      } finally {
        if (!cancelled) {
          setSsoSyncing(false);
        }
      }
    };

    const onPointerDown = () => {
      notifyAppFocus();
    };

    const onMessage = (event: MessageEvent) => {
      if (event.source && event.source !== window.parent && event.source !== window) {
        return;
      }
      if (!isHostToChildMessage(event.data)) return;

      if (event.origin && event.origin !== "null") {
        setCachedHostOrigin(event.origin);
      }

      const msg = event.data;
      if (msg.type === "OS_INIT") {
        const nextTheme = parseTheme(msg.theme);
        if (nextTheme) {
          applyHostTheme(nextTheme);
        }
        const nextProject = parseSyncedProject(msg.project);
        if (nextProject) {
          setCachedSyncedProject(nextProject);
          setSyncedProject(nextProject);
        }
        if (msg.handoffCode !== undefined) {
          void handleAuthHandoff(msg.handoffCode);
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
          setCachedSyncedProject(nextProject);
          setSyncedProject(nextProject);
        }
      } else if (msg.type === "OS_AUTH_HANDOFF") {
        void handleAuthHandoff(msg.handoffCode ?? msg.code);
      }
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("message", onMessage);
    notifyAppReady();

    if (!appLoadedEmitted) {
      appLoadedEmitted = true;
      emitActivity("app_loaded", "embedded", { embedded: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("message", onMessage);
    };
  }, [isEmbedded]);

  const handleOpenCompanion = useCallback((targetAppId: CompanionAppId) => {
    openCompanionApp(targetAppId);
  }, []);

  const handleRequestAuth = useCallback(() => {
    requestHostAuth("lab_bar");
  }, []);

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
            <span>{ssoSyncing ? "SYNCING ACCOUNT" : "LAB OS SYNC"}</span>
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
          {mode === "guest" && cloudConfigured ? (
            <button
              type="button"
              onClick={handleRequestAuth}
              disabled={ssoSyncing}
              className="inline-flex cursor-pointer items-center border border-[var(--warn)] bg-[var(--warn-tint)] px-2 py-0.5 font-mono text-[10px] font-medium tracking-[0.03em] text-[var(--warn)] transition hover:bg-[var(--bg)] disabled:opacity-50"
            >
              Lab Account
            </button>
          ) : null}
          {COMPANION_APPS.map((app) => (
            <button
              key={app.id}
              type="button"
              onClick={() => handleOpenCompanion(app.id)}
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
