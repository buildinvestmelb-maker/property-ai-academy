import { NextResponse } from "next/server";
import { isAuthSecretConfigured, isDatabaseConfigured } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "property-ai-academy",
    databaseConfigured: isDatabaseConfigured(),
    authSecretConfigured: isAuthSecretConfigured(),
  });
}
