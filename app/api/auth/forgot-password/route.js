import { NextResponse } from "next/server";
import { directResetPassword, requestPasswordReset } from "@/lib/auth/password-reset-service";
import {
  checkRateLimit,
  extractTrustedClientIp,
  rateLimitErrorResponse,
} from "@/lib/security/rate-limit";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function POST(request) {
  const rate = await checkRateLimit({
    scope: "auth_forgot_password",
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
    const isDirectReset =
      body.fullName !== undefined ||
      body.newPassword !== undefined ||
      body.confirmNewPassword !== undefined;
    const result = isDirectReset
      ? await directResetPassword(body)
      : await requestPasswordReset({ email: body?.email });
    if (!result.ok) {
      return respond(
        { success: false, code: result.code, message: result.message },
        result.status
      );
    }
    return respond(
      {
        success: true,
        message: result.message,
        ...(result.resetToken ? { resetToken: result.resetToken } : {}),
        ...(result.redirectTo ? { redirectTo: result.redirectTo } : {}),
      },
      200
    );
  } catch (error) {
    console.error("[auth.forgot-password.post] failed", error?.code || error?.name || "Error");
    return respond(
      { success: false, message: "Permintaan reset password belum dapat diproses." },
      500
    );
  }
}
