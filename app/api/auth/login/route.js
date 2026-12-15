import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth/session";
import { verifyLoginCredentials } from "@/lib/auth/login";
import { loginSchema } from "@/lib/validations/auth";
import { sanitizeInternalRedirect } from "@/lib/auth/login-redirect";
import { recordUserActivity } from "@/lib/activity/log-activity";
import { logAdminAudit } from "@/lib/admin/audit-service";
import {
  checkRateLimit,
  extractTrustedClientIp,
  rateLimitErrorResponse,
} from "@/lib/security/rate-limit";

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Body request tidak valid." },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json(
      { success: false, message: "Body request tidak valid." },
      { status: 400 }
    );
  }

  if (typeof body.email !== "string" || !body.email.trim()) {
    const rate = await checkRateLimit({
      scope: "auth_login",
      identifier: `${extractTrustedClientIp(request)}:_empty`,
      limit: 5,
      windowSeconds: 900,
    });
    if (!rate.allowed) return rateLimitErrorResponse(rate);
    return NextResponse.json(
      { success: false, message: "Email wajib diisi." },
      { status: 400 }
    );
  }

  const normalizedEmail = body.email.trim().toLowerCase();
  const rate = await checkRateLimit({
    scope: "auth_login",
    identifier: `${extractTrustedClientIp(request)}:${normalizedEmail}`,
    limit: 5,
    windowSeconds: 900,
  });
  if (!rate.allowed) return rateLimitErrorResponse(rate);

  if (typeof body.password !== "string" || !body.password) {
    return NextResponse.json(
      { success: false, message: "Password wajib diisi." },
      { status: 400 }
    );
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.flatten().fieldErrors.email?.[0]
      || parsed.error.flatten().fieldErrors.password?.[0]
      || "Data login tidak valid.";
    return NextResponse.json({ success: false, message }, { status: 400 });
  }

  let stage = "user_lookup";
  try {
    const user = await verifyLoginCredentials(
      parsed.data.email,
      parsed.data.password,
      (currentStage) => { stage = currentStage; }
    );
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Email/Password salah" },
        { status: 401 }
      );
    }

    stage = "session_creation";
    await createSession(user);
    await recordUserActivity({
      userId: user.id,
      activityType: "AUTH_LOGIN",
      title: "Masuk ke akun BakatKita",
      detail:
        user.role === "ADMIN"
          ? "Berhasil login ke Area Admin"
          : user.role === "MENTOR"
            ? "Berhasil login ke Area Mentor"
            : "Berhasil login ke dashboard peserta",
      targetType: "USER",
      targetId: user.id,
      dedupeKey: "auth_login",
      dedupeWindowSeconds: 120,
    });
    if (user.role === "ADMIN") {
      await logAdminAudit({
        actorId: user.id,
        action: "ADMIN_LOGIN",
        module: "AUTH",
        targetType: "USER",
        targetId: user.id,
        status: "SUCCESS",
        metadata: { email: user.email },
      });
    }
    const defaultRedirect =
      user.role === "ADMIN" ? "/admin" : user.role === "MENTOR" ? "/mentor" : "/";
    return NextResponse.json({
      success: true,
      message: "Login berhasil.",
      redirectTo: sanitizeInternalRedirect(body.next, defaultRedirect),
    });
  } catch (error) {
    console.error("[auth.login] Request failed", {
      stage,
      errorType: error?.name || "Error",
      errorCode: error?.code,
      stack: error?.stack,
    });
    return NextResponse.json(
      { success: false, message: "Login gagal diproses. Silakan coba kembali." },
      { status: 500 }
    );
  }
}
