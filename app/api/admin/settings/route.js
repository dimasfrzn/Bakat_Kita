import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  getAdminSettingsWorkspace,
  saveSystemSetting,
  sendAdminAnnouncement,
} from "@/lib/admin/settings-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  try {
    const data = await getAdminSettingsWorkspace();
    return respond({ success: true, data });
  } catch (error) {
    console.error("[admin.settings.get] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Pengaturan sistem belum dapat dimuat." }, 500);
  }
}

export async function PUT(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Body request tidak valid." }, 400);
  }

  try {
    const result = await saveSystemSetting({
      actorId: auth.user.userId,
      key: body?.key,
      value: body?.value,
      description: body?.description,
    });
    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, message: "Pengaturan sistem berhasil disimpan." });
  } catch (error) {
    console.error("[admin.settings.put] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Pengaturan sistem belum dapat disimpan." }, 500);
  }
}

export async function POST(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Body request tidak valid." }, 400);
  }

  try {
    const result = await sendAdminAnnouncement({
      actorId: auth.user.userId,
      targetGroup: body?.targetGroup,
      title: body?.title,
      body: body?.body,
      linkUrl: body?.linkUrl,
    });
    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond(
      {
        success: true,
        message: `Pengumuman berhasil dikirim ke ${result.recipientCount} pengguna aktif.`,
      },
      201
    );
  } catch (error) {
    console.error("[admin.settings.post] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Pengumuman belum dapat dikirim." }, 500);
  }
}
