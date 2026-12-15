import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { invalidateAllUserSessions } from "@/lib/auth/session";
import { recordUserActivity } from "@/lib/activity/log-activity";
import { logAdminAudit } from "@/lib/admin/audit-service";

export async function POST() {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, { status: auth.status });
  }

  try {
    await recordUserActivity({
      userId: auth.user.userId,
      activityType: "AUTH_LOGOUT_ALL",
      title: "Logout dari semua perangkat",
      detail: "Seluruh sesi aktif pada semua perangkat telah diakhiri",
      targetType: "USER",
      targetId: Number(auth.user.userId),
    });

    if (auth.user.role === "ADMIN") {
      await logAdminAudit({
        actorId: auth.user.userId,
        action: "ADMIN_LOGOUT_ALL_DEVICES",
        module: "AUTH",
        targetType: "USER",
        targetId: Number(auth.user.userId),
        status: "SUCCESS",
      });
    }

    await invalidateAllUserSessions(auth.user.userId);
    return NextResponse.json({
      success: true,
      message: "Seluruh sesi di semua perangkat berhasil diakhiri.",
    });
  } catch (error) {
    console.error("[profile.logout-all] failed", error?.code || error?.name || "Error");
    return NextResponse.json(
      { success: false, message: "Gagal mengakhiri semua sesi." },
      { status: 500 }
    );
  }
}
