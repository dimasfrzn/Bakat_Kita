import { NextResponse } from "next/server";
import { createSession } from "@/lib/auth/session";
import { verifyLoginCredentials } from "@/lib/auth/login";
import { loginSchema } from "@/lib/validations/auth";
import { sanitizeInternalRedirect } from "@/lib/auth/login-redirect";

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
    return NextResponse.json(
      { success: false, message: "Email wajib diisi." },
      { status: 400 }
    );
  }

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
    return NextResponse.json({
      success: true,
      message: "Login berhasil.",
      redirectTo: sanitizeInternalRedirect(body.next),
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
