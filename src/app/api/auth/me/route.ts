import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { getLearnerProgressSummary } from "@/lib/progress";
import { handleApiError, jsonError } from "@/lib/api-response";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return jsonError("Please sign in to view your learning progress.", 401);
    }
    const summary = await getLearnerProgressSummary(user);
    return NextResponse.json(summary);
  } catch (error) {
    return handleApiError(error);
  }
}
