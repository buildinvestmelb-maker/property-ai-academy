import {
  CURRENT_PROTOCOL_MAJOR,
  CURRENT_PROTOCOL_VERSION,
  PREVIOUS_PROTOCOL_MAJOR,
  createAppActivityMessage,
  createAppFocusMessage,
  createAppReadyMessage,
  createOpenAppMessage,
  createProjectPatchMessage,
  createRequestAuthMessage,
  logUnsupportedProtocolError,
  projectV1ToV2,
  validateChildToHostMessage,
  validateHostToChildMessage,
  validateProjectPatchV2,
  validateProtocolVersion,
  type AppActivityMessageV2,
  type AppFocusMessageV2,
  type AppReadyMessageV2,
  type ChildToHostMessageV2,
  type HostToChildMessageV2,
  type OpenAppMessageV2,
  type OpenAppTargetId,
  type OsPatchRejectedMessageV2,
  type ProjectCompletedSkill,
  type ProjectPatchForWriter,
  type ProjectPatchMessageV2,
  type ProjectV2,
  type RequestAuthMessageV2,
  type ThemeMode,
} from "@development-awareness/lab-contract";

export const APP_ID = "property-ai-academy" as const;
export const APP_VERSION = "1.0.0" as const;
export const BRIDGE_PROTOCOL_VERSION = CURRENT_PROTOCOL_VERSION;

export type CompanionAppId = Extract<
  OpenAppTargetId,
  "feasolab-au" | "homelab-au" | "cutsheet-au"
>;

export type AcademyOutboundMessage = ChildToHostMessageV2<typeof APP_ID>;

export type NormalizedHostMessage =
  | {
      type: "OS_INIT";
      protocolMajor: 1 | 2;
      theme: ThemeMode | null;
      project: ProjectV2 | null;
      handoffCode: string | null;
      active: boolean | null;
    }
  | {
      type: "OS_PROJECT_SYNC";
      protocolMajor: 1 | 2;
      sourceAppId: string | null;
      project: ProjectV2 | null;
      revision: number | null;
    }
  | {
      type: "OS_THEME_SYNC";
      protocolMajor: 1 | 2;
      theme: ThemeMode;
    }
  | {
      type: "OS_AUTH_HANDOFF";
      protocolMajor: 1 | 2;
      handoffCode: string;
    }
  | {
      type: "OS_AUTH_SIGN_OUT";
      protocolMajor: 1 | 2;
      appId: string | null;
    }
  | {
      type: "OS_RENDER_STATE";
      protocolMajor: 1 | 2;
      active: boolean;
    }
  | {
      type: "OS_PATCH_REJECTED";
      protocolMajor: 2;
      message: OsPatchRejectedMessageV2;
    };

export type InboundHostParseResult =
  | { ok: true; message: NormalizedHostMessage }
  | {
      ok: false;
      reason:
        | "invalid_shape"
        | "unsupported_protocol_version"
        | "removed_message_type"
        | "validation_failed"
        | "unknown_message_type";
      logLine?: string;
    };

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

export function normalizeLegacyOrV2Project(raw: unknown): ProjectV2 | null {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const v2Check = validateHostToChildMessage(
    {
      protocolVersion: CURRENT_PROTOCOL_VERSION,
      type: "OS_PROJECT_SYNC",
      sourceAppId: "lab-os",
      revision: 1,
      updatedAt: "2026-12-01T00:00:00.000Z",
      project: raw,
    },
    { appId: APP_ID }
  );
  if (v2Check.ok && v2Check.value.type === "OS_PROJECT_SYNC") {
    return v2Check.value.project;
  }
  const migrated = projectV1ToV2(raw, {
    actorId: "lab-os",
    source: "academy-v1-host-compat",
  });
  return migrated.ok ? migrated.value : null;
}

/**
 * Parses a desktop -> Academy.lab message, supporting Protocol 2.x (canonical, additive-tolerant)
 * and Protocol 1.x (including proactive 1.0 OS_INIT before APP_READY or legacy unversioned hosts),
 * while dropping unsupported protocol versions (e.g. 3.0, 0.9, malformed) with the contract's
 * exact deterministic error log line.
 */
export function parseInboundHostMessage(
  raw: unknown,
  origin = "unknown",
  logger: { error?: (line: string) => void; warn?: (line: string) => void } = console
): InboundHostParseResult {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, reason: "invalid_shape" };
  }
  const msg = raw as Record<string, unknown>;
  const msgType = typeof msg.type === "string" ? msg.type.trim() : "";
  if (!msgType) {
    return { ok: false, reason: "invalid_shape" };
  }
  if (msgType === "OS_PAYLOAD") {
    return { ok: false, reason: "removed_message_type" };
  }

  // Handle explicit protocolVersion first; unversioned host messages are accepted as 1.0 fallback.
  if (msg.protocolVersion !== undefined) {
    const versionCheck = validateProtocolVersion(msg.protocolVersion, {
      appId: APP_ID,
      type: msgType,
      origin,
    });
    if (!versionCheck.ok) {
      const logLine = logUnsupportedProtocolError(versionCheck, logger);
      return { ok: false, reason: "unsupported_protocol_version", logLine };
    }

    if (versionCheck.major === CURRENT_PROTOCOL_MAJOR) {
      const checked = validateHostToChildMessage(raw, { appId: APP_ID, origin });
      if (!checked.ok) {
        return {
          ok: false,
          reason:
            checked.reason === "unknown_message_type"
              ? "unknown_message_type"
              : "validation_failed",
        };
      }
      return { ok: true, message: mapValidatedV2HostMessage(checked.value) };
    }

    if (versionCheck.major !== PREVIOUS_PROTOCOL_MAJOR) {
      const logLine = logUnsupportedProtocolError(
        { received: msg.protocolVersion, appId: APP_ID, type: msgType, origin },
        logger
      );
      return { ok: false, reason: "unsupported_protocol_version", logLine };
    }
  }

  // Protocol 1.x (including desktop's proactive pre-APP_READY 1.0 OS_INIT) or legacy unversioned host.
  return parseLegacyV1HostMessage(msg);
}

function mapValidatedV2HostMessage(msg: HostToChildMessageV2): NormalizedHostMessage {
  switch (msg.type) {
    case "OS_INIT":
      return {
        type: "OS_INIT",
        protocolMajor: 2,
        theme: msg.theme,
        project: msg.project,
        handoffCode: null,
        active: msg.active,
      };
    case "OS_PROJECT_SYNC":
      return {
        type: "OS_PROJECT_SYNC",
        protocolMajor: 2,
        sourceAppId: msg.sourceAppId,
        project: msg.project,
        revision: msg.revision,
      };
    case "OS_THEME_SYNC":
      return {
        type: "OS_THEME_SYNC",
        protocolMajor: 2,
        theme: msg.theme,
      };
    case "OS_AUTH_HANDOFF":
      return {
        type: "OS_AUTH_HANDOFF",
        protocolMajor: 2,
        handoffCode: msg.handoffCode,
      };
    case "OS_AUTH_SIGN_OUT":
      return {
        type: "OS_AUTH_SIGN_OUT",
        protocolMajor: 2,
        appId: msg.appId,
      };
    case "OS_RENDER_STATE":
      return {
        type: "OS_RENDER_STATE",
        protocolMajor: 2,
        active: msg.active,
      };
    case "OS_PATCH_REJECTED":
      return {
        type: "OS_PATCH_REJECTED",
        protocolMajor: 2,
        message: msg,
      };
  }
}

function parseLegacyV1HostMessage(msg: Record<string, unknown>): InboundHostParseResult {
  switch (msg.type) {
    case "OS_INIT": {
      const project = msg.project ? normalizeLegacyOrV2Project(msg.project) : null;
      return {
        ok: true,
        message: {
          type: "OS_INIT",
          protocolMajor: 1,
          theme: parseTheme(msg.theme),
          project,
          handoffCode: parseHandoffCode(msg.handoffCode),
          active: typeof msg.active === "boolean" ? msg.active : null,
        },
      };
    }
    case "OS_PROJECT_SYNC": {
      const project = msg.project ? normalizeLegacyOrV2Project(msg.project) : null;
      return {
        ok: true,
        message: {
          type: "OS_PROJECT_SYNC",
          protocolMajor: 1,
          sourceAppId: typeof msg.sourceAppId === "string" ? msg.sourceAppId : null,
          project,
          revision:
            typeof msg.revision === "number" && Number.isInteger(msg.revision)
              ? msg.revision
              : project?.identity.revision ?? null,
        },
      };
    }
    case "OS_THEME_SYNC": {
      const theme = parseTheme(msg.theme);
      if (!theme) return { ok: false, reason: "validation_failed" };
      return { ok: true, message: { type: "OS_THEME_SYNC", protocolMajor: 1, theme } };
    }
    case "OS_AUTH_HANDOFF": {
      const handoffCode = parseHandoffCode(msg.handoffCode ?? msg.code);
      if (!handoffCode) return { ok: false, reason: "validation_failed" };
      return { ok: true, message: { type: "OS_AUTH_HANDOFF", protocolMajor: 1, handoffCode } };
    }
    case "OS_AUTH_SIGN_OUT":
      return {
        ok: true,
        message: {
          type: "OS_AUTH_SIGN_OUT",
          protocolMajor: 1,
          appId: typeof msg.appId === "string" ? msg.appId : null,
        },
      };
    case "OS_RENDER_STATE":
      if (typeof msg.active !== "boolean") return { ok: false, reason: "validation_failed" };
      return {
        ok: true,
        message: { type: "OS_RENDER_STATE", protocolMajor: 1, active: msg.active },
      };
    default:
      return { ok: false, reason: "unknown_message_type" };
  }
}

export function buildAppReadyMessage(): AppReadyMessageV2<typeof APP_ID> {
  return createAppReadyMessage({
    appId: APP_ID,
    appVersion: APP_VERSION,
  });
}

export function buildAppFocusMessage(): AppFocusMessageV2<typeof APP_ID> {
  return createAppFocusMessage({ appId: APP_ID });
}

export function buildOpenAppMessage(
  targetAppId: CompanionAppId,
  context?: Record<string, string | number | boolean | null>
): OpenAppMessageV2<typeof APP_ID> {
  return createOpenAppMessage({
    targetAppId,
    sourceAppId: APP_ID,
    ...(context ? { context } : {}),
  });
}

export function buildRequestAuthMessage(reason?: string): RequestAuthMessageV2<typeof APP_ID> {
  const cleaned = typeof reason === "string" ? reason.trim().slice(0, 120) : "";
  return createRequestAuthMessage({
    appId: APP_ID,
    ...(cleaned ? { reason: cleaned } : {}),
  });
}

export function buildAppActivityMessage(params: {
  event: string;
  target?: string;
  meta?: Record<string, string | number | boolean>;
}): AppActivityMessageV2<typeof APP_ID> | null {
  const cleanEvent = params.event.trim().slice(0, 48);
  if (!cleanEvent) return null;
  const cleanTarget =
    typeof params.target === "string" && params.target.trim()
      ? params.target.trim().slice(0, 80)
      : undefined;
  const cleanMeta =
    params.meta && Object.keys(params.meta).length > 0 ? params.meta : undefined;

  const message = createAppActivityMessage({
    event: cleanEvent,
    appId: APP_ID,
    ...(cleanTarget ? { target: cleanTarget } : {}),
    ...(cleanMeta ? { meta: cleanMeta } : {}),
  });
  const checked = validateChildToHostMessage(message, { senderId: APP_ID });
  return checked.ok && checked.value.type === "APP_ACTIVITY"
    ? (checked.value as AppActivityMessageV2<typeof APP_ID>)
    : null;
}

/**
 * Typed, self-validated Schema v2 `learning`-only patch builder ready for future desktop
 * learning-section integration. Academy.lab stays read-only on project state in DA-17.
 */
export function buildLearningPatchMessage(params: {
  projectId: string;
  completedSkills: ProjectCompletedSkill[];
  baseRevision?: number;
  nowIso?: string;
}): ProjectPatchMessageV2<typeof APP_ID> | null {
  const nowIso = params.nowIso ?? new Date().toISOString();
  const patch: ProjectPatchForWriter<typeof APP_ID> = {
    learning: {
      completedSkills: params.completedSkills,
    },
    provenance: {
      "learning.completedSkills": {
        actorKind: "app",
        actorId: APP_ID,
        at: nowIso,
        source: "property-ai-academy completed skills",
        confidence: "verified",
      },
    },
  };

  const patchCheck = validateProjectPatchV2(patch, {
    writerId: APP_ID,
    strict: true,
  });
  if (!patchCheck.ok) return null;

  const msg = createProjectPatchMessage({
    projectId: params.projectId,
    patch: patchCheck.value,
    ...(params.baseRevision !== undefined ? { baseRevision: params.baseRevision } : {}),
    sourceAppId: APP_ID,
  });
  const msgCheck = validateChildToHostMessage(msg, { senderId: APP_ID });
  return msgCheck.ok && msgCheck.value.type === "PROJECT_PATCH"
    ? (msgCheck.value as ProjectPatchMessageV2<typeof APP_ID>)
    : null;
}

export function formatPatchRejectedNotice(msg: OsPatchRejectedMessageV2): string {
  const paths = msg.rejectedPaths.length > 0 ? msg.rejectedPaths.join(", ") : "project";
  if (msg.reason === "stale_revision") {
    return `Lab Computer updated the project to revision ${msg.revision} before this change arrived. Local progress remains intact.`;
  }
  if (msg.reason === "unauthorised_section") {
    return `Lab Computer declined a project update to ${paths} because Academy.lab can only update the learning section. Local progress remains intact.`;
  }
  return `Lab Computer could not apply the project update (${paths}). Local progress remains intact.`;
}
