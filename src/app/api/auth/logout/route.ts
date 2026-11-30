import { NextResponse } from "next/server";
import { clearCurrentSession } from "@/lib/auth";
import { handleApiError } from "@/lib/api-response";

export const dynamic = "force-dynamic";

export async function POST() {
  try {
    await clearCurrentSession();
    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleApiError(error);
  }
}
