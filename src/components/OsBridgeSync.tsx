"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { useAcademyState } from "@/components/AcademyStateProvider";
import { emitActivity } from "@/lib/activity";
import {
  APP_FOCUS_THROTTLE_MS,
  APP_ID,
  COMPANION_APPS,
  applyHostTheme,
  createWindowRateLimiter,
  exchangeOsAuthHandoff,
  formatPatchRejectedNotice,
  getCachedHostOrigin,
  getCachedSyncedProject,
  isEmbeddedInOs,
  logBridgeDrop,
  notifyAppFocus,
  notifyAppReady,
  openCompanionApp,
  parseHandoffCode,
  parseInboundHostMessage,
  requestHostAuth,
  setCachedHostOrigin,
  setCachedProjectRevision,
  setCachedSyncedProject,
  validateInboundHostMessage,
  type CompanionAppId,
  type ProjectV2,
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
  const { mode, cloudConfigured, syncGuestProgressToCloud, closeAuthModal, signOut } =
    useAcademyState();

  const isEmbedded = useSyncExternalStore(
    subscribeNoop,
    isEmbeddedInOs,
    getServerEmbeddedSnapshot
  );
  const [syncedProject, setSyncedProject] = useState<ProjectV2 | null>(() =>
    getCachedSyncedProject()
  );
  const [patchRejectedNotice, setPatchRejectedNotice] = useState<string | null>(null);
  const [ssoSyncing, setSsoSyncing] = useState(false);

  const latestRef = useRef({
    mode,
    syncGuestProgressToCloud,
    closeAuthModal,
    signOut,
    router,
  });

  useEffect(() => {
    latestRef.current = {
      mode,
      syncGuestProgressToCloud,
      closeAuthModal,
      signOut,
      router,
    };
  }, [mode, syncGuestProgressToCloud, closeAuthModal, signOut, router]);

  useEffect(() => {
    if (!isEmbedded) {
      if (!appLoadedEmitted) {
        appLoadedEmitted = true;
        emitActivity("app_loaded", "standalone", { embedded: false });
      }
      return;
    }

    let cancelled = false;
    let readySent = false;
    let lastFocusSentAt = 0;
    const rateLimiter = createWindowRateLimiter();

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
      const now = Date.now();
      if (now - lastFocusSentAt < APP_FOCUS_THROTTLE_MS) return;
      lastFocusSentAt = now;
      notifyAppFocus();
    };

    const onMessage = (event: MessageEvent) => {
      const verdict = validateInboundHostMessage({ event, rateLimiter });
      if (!verdict.ok) {
        if (!verdict.silent) {
          logBridgeDrop(verdict.reason, verdict.detail);
        }
        return;
      }

      const parsed = parseInboundHostMessage(verdict.data, verdict.origin);
      if (!parsed.ok) {
        if (parsed.reason !== "unsupported_protocol_version") {
          logBridgeDrop(parsed.reason, { origin: verdict.origin });
        }
        return;
      }

      setCachedHostOrigin(verdict.origin);

      const msg = parsed.message;
      if (msg.type === "OS_INIT") {
        if (!readySent) {
          readySent = notifyAppReady();
        }
        if (msg.theme) {
          applyHostTheme(msg.theme);
        }
        if (msg.project) {
          setCachedSyncedProject(msg.project);
          setSyncedProject(msg.project);
          setPatchRejectedNotice(null);
        }
        if (msg.handoffCode) {
          void handleAuthHandoff(msg.handoffCode);
        }
      } else if (msg.type === "OS_THEME_SYNC") {
        applyHostTheme(msg.theme);
      } else if (msg.type === "OS_PROJECT_SYNC") {
        if (msg.sourceAppId === APP_ID) {
          // Commit ack for own patch: update known revision only (no rehydration, notice, or patch).
          const ackRev = msg.revision ?? msg.project?.identity.revision ?? null;
          if (ackRev !== null) {
            setCachedProjectRevision(ackRev);
          }
          return;
        }
        if (msg.project) {
          setCachedSyncedProject(msg.project);
          setSyncedProject(msg.project);
        } else if (msg.revision !== null) {
          setCachedProjectRevision(msg.revision);
        }
      } else if (msg.type === "OS_AUTH_HANDOFF") {
        void handleAuthHandoff(msg.handoffCode);
      } else if (msg.type === "OS_AUTH_SIGN_OUT") {
        if (latestRef.current.mode === "authenticated") {
          void latestRef.current.signOut();
        }
      } else if (msg.type === "OS_PATCH_REJECTED") {
        setCachedProjectRevision(msg.message.revision);
        setPatchRejectedNotice(formatPatchRejectedNotice(msg.message));
      }
    };

    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("message", onMessage);
    if (getCachedHostOrigin()) {
      readySent = notifyAppReady();
    }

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

  if (!isEmbedded || (!syncedProject && !patchRejectedNotice)) {
    return null;
  }

  const projectName = syncedProject?.identity.name ?? "Active site";
  const projectState = syncedProject?.site.state;
  const projectLabel = projectState ? `${projectName} (${projectState})` : projectName;
  const gfaSqm = syncedProject?.design.gfaSqm ?? null;
  const marginPct = syncedProject?.feasibility.marginPct ?? null;

  return (
    <div
      role="region"
      aria-label="Lab Computer project context"
      className="no-print border-b border-[var(--rule)] bg-[var(--bg-2)] px-3 py-1.5 font-mono text-[10px] leading-snug text-[var(--fg-2)] sm:px-4 lg:px-6"
    >
      {syncedProject ? (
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
            {gfaSqm !== null && gfaSqm > 0 ? (
              <>
                <span className="text-[var(--rule-2)]" aria-hidden="true">
                  ·
                </span>
                <span className="shrink-0 tabular-nums text-[var(--fg-3)]">
                  {Math.round(gfaSqm).toLocaleString("en-AU")} m² GFA
                </span>
              </>
            ) : null}
            {marginPct !== null ? (
              <>
                <span className="text-[var(--rule-2)]" aria-hidden="true">
                  ·
                </span>
                <span className="shrink-0 tabular-nums text-[var(--fg-3)]">
                  {marginPct.toFixed(1)}% margin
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
      ) : null}

      {patchRejectedNotice ? (
        <div
          role="status"
          aria-live="polite"
          className="mt-1.5 flex flex-wrap items-center justify-between gap-2 border border-[var(--warn)] bg-[var(--warn-tint)] px-2.5 py-1 text-[11px] text-[var(--warn)]"
        >
          <span>{patchRejectedNotice}</span>
          <button
            type="button"
            onClick={() => setPatchRejectedNotice(null)}
            className="cursor-pointer border border-[var(--warn)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--warn)] hover:bg-[var(--bg)]"
          >
            Dismiss
          </button>
        </div>
      ) : null}
    </div>
  );
}
