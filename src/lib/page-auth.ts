import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { DatabaseUnavailableError } from "@/lib/db";
import { getLearnerProgressSummary } from "@/lib/progress";
import type { LearnerProgressSummary } from "@/data/types";

export type ProtectedPageResult =
  | { ok: true; summary: LearnerProgressSummary }
  | { ok: false; outageMessage: string };

export async function loadProtectedPage(nextPath: string): Promise<ProtectedPageResult> {
  try {
    const user = await getCurrentUser();
    if (!user) {
      redirect(`/?next=${encodeURIComponent(nextPath)}`);
    }
    const summary = await getLearnerProgressSummary(user);
    return { ok: true, summary };
  } catch (error) {
    if (error instanceof DatabaseUnavailableError) {
      return { ok: false, outageMessage: error.message };
    }
    // Re-throw Next.js internal redirect errors untouched
    throw error;
  }
}
