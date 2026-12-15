import { NextResponse } from "next/server";
import {
  completePasswordReset,
  verifyPasswordResetToken,
} from "@/lib/auth/password-reset-service";
import {
  checkRateLimit,
  extractTrustedClientIp,
  rateLimitErrorResponse,
} from "@/lib/security/rate-limit";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request) {
  const rate = await checkRateLimit({
    scope: "auth_reset_password_verify",
    identifier: extractTrustedClientIp(request),
    limit: 15,
    windowSeconds: 900,
  });
  if (!rate.allowed) return rateLimitErrorResponse(rate);

  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token") || "";

  try {
    const result = await verifyPasswordResetToken(token);
    return respond({ success: true, data: result }, 200);
  } catch (error) {
    console.error("[auth.reset-password.get] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Token tidak dapat diverifikasi." }, 500);
  }
}

export async function POST(request) {
  const rate = await checkRateLimit({
    scope: "auth_reset_password",
    identifier: extractTrustedClientIp(request),
    limit: 5,
    windowSeconds: 900,
  });
  if (!rate.allowed) return rateLimitErrorResponse(rate);

  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Format payload tidak valid." }, 400);
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return respond({ success: false, message: "Format payload tidak valid." }, 400);
  }

  try {
    const result = await completePasswordReset(body);
    if (!result.ok) {
      return respond({ success: false, message: result.message }, result.status);
    }
    return respond({ success: true, message: result.message }, 200);
  } catch (error) {
    console.error("[auth.reset-password.post] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Reset password belum dapat diproses." }, 500);
  }
}
