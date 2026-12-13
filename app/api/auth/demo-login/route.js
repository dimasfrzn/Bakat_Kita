import { NextResponse } from "next/server";
import { verifyLoginCredentials } from "@/lib/auth/login";
import { createSession } from "@/lib/auth/session";
import { loginSchema } from "@/lib/validations/auth";

export async function POST(request) {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json(
      { success: false, message: "Login demo hanya tersedia saat development." },
      { status: 404 }
    );
  }

  const demoEmail = process.env.DEMO_USER_EMAIL?.trim().toLowerCase();
  const demoPassword = process.env.DEMO_USER_PASSWORD;
  if (!demoEmail || !demoPassword) {
    return NextResponse.json(
      { success: false, message: "Kredensial demo belum dikonfigurasi di server." },
      { status: 503 }
    );
  }

  let parsed;
  try {
    parsed = loginSchema.safeParse(await request.json());
  } catch {
    return NextResponse.json(
      { success: false, message: "Body request tidak valid." },
      { status: 400 }
    );
  }

  if (!parsed.success) {
    return NextResponse.json(
      { success: false, message: "Email atau password demo tidak sesuai." },
      { status: 401 }
    );
  }

  const { email, password } = parsed.data;
  if (email !== demoEmail || password !== demoPassword) {
    return NextResponse.json(
      { success: false, message: "Email atau password demo tidak sesuai." },
      { status: 401 }
    );
  }

  try {
    const user = await verifyLoginCredentials(demoEmail, demoPassword);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Akun demo aktif belum tersedia atau kredensialnya tidak cocok." },
        { status: 503 }
      );
    }

    await createSession(user);
    return NextResponse.json({ success: true, message: "Login demo berhasil." });
  } catch (error) {
    console.error("Demo login failed:", error.code || "UNKNOWN_ERROR");
    return NextResponse.json(
      { success: false, message: "Login demo gagal diproses." },
      { status: 500 }
    );
  }
}
