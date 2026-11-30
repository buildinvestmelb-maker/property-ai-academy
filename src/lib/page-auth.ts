import { getCurrentUser } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/db";
import { getLearnerProgressSummary, getLearnerReliabilityLogs } from "@/lib/progress";
import { buildDefaultGuestSummary } from "@/lib/progress-core";
import type { LearnerProgressSummary, ReliabilityLogRecord } from "@/data/types";

export type OptionalPageState =
  | {
      mode: "authenticated";
      summary: LearnerProgressSummary;
      logs: ReliabilityLogRecord[];
      cloudConfigured: boolean;
    }
  | {
      mode: "guest";
      summary: LearnerProgressSummary;
      logs: ReliabilityLogRecord[];
      cloudConfigured: boolean;
      cloudNotice?: string;
    };

/**
 * Loads optional authenticated learner state without ever forcing a login redirect.
 * If the visitor is signed out, or if DATABASE_URL is unconfigured / temporarily unreachable,
 * returns guest mode cleanly so the full Academy.lab workspace works immediately with local persistence.
 */
export async function loadOptionalPageState(options?: {
  includeLogs?: boolean;
}): Promise<OptionalPageState> {
  const cloudConfigured = isDatabaseConfigured();
  const includeLogs = options?.includeLogs ?? false;

  if (!cloudConfigured) {
    return {
      mode: "guest",
      summary: buildDefaultGuestSummary(),
      logs: [],
      cloudConfigured: false,
    };
  }

  try {
    const user = await getCurrentUser();
    if (!user) {
      return {
        mode: "guest",
        summary: buildDefaultGuestSummary(),
        logs: [],
        cloudConfigured: true,
      };
    }

    const [summary, logs] = await Promise.all([
      getLearnerProgressSummary(user),
      includeLogs ? getLearnerReliabilityLogs(user.id) : Promise.resolve([]),
    ]);

    return {
      mode: "authenticated",
      summary,
      logs,
      cloudConfigured: true,
    };
  } catch {
    return {
      mode: "guest",
      summary: buildDefaultGuestSummary(),
      logs: [],
      cloudConfigured,
      cloudNotice:
        "Cloud sync is temporarily unavailable. Your workspace remains active with local browser storage.",
    };
  }
}
