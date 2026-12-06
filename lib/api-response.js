import { NextResponse } from "next/server";

/**
 * Create a standardized JSON error response without leaking internal stack traces.
 */
export function apiError(message, status = 500, details = undefined) {
  const payload = { error: message };
  if (details !== undefined && process.env.NODE_ENV !== "production") {
    payload.details = details;
  }
  return NextResponse.json(payload, { status });
}

/**
 * Create a standardized JSON success response.
 */
export function apiSuccess(data, status = 200, headers = undefined) {
  return NextResponse.json(data, { status, headers });
}
