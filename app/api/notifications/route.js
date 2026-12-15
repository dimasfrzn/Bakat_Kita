import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import {
  listUserNotifications,
  markUserNotificationsRead,
} from "@/lib/notifications/notification-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET() {
  const auth = await requireUser();
  if (!auth.user) return respond(auth.error, auth.status);

  try {
    const data = await listUserNotifications(auth.user.userId);
    return respond({ success: true, data });
  } catch (error) {
    console.error("[notifications.get] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Notifikasi belum dapat dimuat." }, 500);
  }
}

export async function PATCH(request) {
  const auth = await requireUser();
  if (!auth.user) return respond(auth.error, auth.status);

  let body = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  try {
    await markUserNotificationsRead(auth.user.userId, body?.notificationId ?? null);
    const data = await listUserNotifications(auth.user.userId);
    return respond({ success: true, data });
  } catch (error) {
    console.error("[notifications.patch] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Status notifikasi belum dapat diperbarui." }, 500);
  }
}
