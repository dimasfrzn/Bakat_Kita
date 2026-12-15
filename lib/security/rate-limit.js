import "server-only";

import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import {
  enforceRateLimitWithExecutor,
  extractTrustedClientIp,
} from "@/lib/security/rate-limit-core";

export { extractTrustedClientIp };

export async function checkRateLimit({ scope, identifier, limit, windowSeconds }) {
  return enforceRateLimitWithExecutor({
    executor: pool,
    scope,
    identifier,
    limit,
    windowSeconds,
  });
}

export function rateLimitErrorResponse(result) {
  const headers = {
    "Cache-Control": "no-store",
    "Retry-After": String(result.retryAfterSeconds || 60),
  };
  return NextResponse.json(
    {
      success: false,
      code: result.unavailable ? "RATE_LIMIT_UNAVAILABLE" : "RATE_LIMIT_EXCEEDED",
      message: result.message,
    },
    { status: result.status || 429, headers }
  );
}
