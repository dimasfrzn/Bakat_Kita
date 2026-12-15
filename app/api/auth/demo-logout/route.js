import { NextResponse } from "next/server";
import { deleteSession, getSession } from "@/lib/auth/session";
import { recordUserActivity } from "@/lib/activity/log-activity";
import { logAdminAudit } from "@/lib/admin/audit-service";

export async function POST() {
  const session = await getSession().catch(() => null);
  await deleteSession();
  if (session?.userId) {
    try {
      await recordUserActivity({
        userId: session.userId,
        activityType: "AUTH_LOGOUT",
        title: "Keluar dari sesi BakatKita",
        detail: "Sesi akun diakhiri",
        targetType: "USER",
        targetId: session.userId,
        dedupeKey: "auth_logout",
        dedupeWindowSeconds: 30,
      });
      if (session.role === "ADMIN") {
        await logAdminAudit({
          actorId: session.userId,
          action: "ADMIN_LOGOUT",
          module: "AUTH",
          targetType: "USER",
          targetId: session.userId,
          status: "SUCCESS",
        });
      }
    } catch (error) {
      console.error("[auth.demo-logout] audit/activity failed", error?.code || error?.name || "Error");
    }
  }
  return NextResponse.json({ success: true, message: "Sesi berhasil diakhiri." });
}
