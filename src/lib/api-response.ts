import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { DatabaseUnavailableError } from "@/lib/db";
import { formatZodErrors } from "@/lib/validation";

export function jsonError(
  message: string,
  status: number,
  extra: Record<string, unknown> = {}
) {
  return NextResponse.json(
    {
      error: message,
      ...extra,
    },
    { status }
  );
}

export async function parseJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new SyntaxError("Invalid request format. Please check your entries and try again.");
  }
}

export function handleApiError(error: unknown) {
  if (error instanceof SyntaxError) {
    return jsonError(error.message, 400);
  }
  if (error instanceof ZodError) {
    const formatted = formatZodErrors(error);
    return jsonError(formatted.message, 400, {
      fieldErrors: formatted.fieldErrors,
    });
  }
  if (error instanceof DatabaseUnavailableError) {
    return jsonError(error.message, 503, { retryable: true });
  }
  return jsonError(
    "Something went wrong while saving your request. Your entries are still on screen—please try again in a moment.",
    500,
    { retryable: true }
  );
}
