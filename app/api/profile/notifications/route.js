import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { saveUserNotificationPreferences } from "@/lib/profile/profile-service";

export async function PUT(request) {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, { status: auth.status });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: "Body request tidak valid." }, { status: 400 });
  }

  try {
    const prefs = await saveUserNotificationPreferences(auth.user.userId, body || {});
    return NextResponse.json({
      success: true,
      message: "Pengaturan notifikasi berhasil disimpan.",
      data: prefs,
    });
  } catch (error) {
    console.error("[profile.notifications] failed", error?.code || error?.name || "Error");
    return NextResponse.json(
      { success: false, message: "Pengaturan notifikasi belum dapat disimpan." },
      { status: 500 }
    );
  }
}
