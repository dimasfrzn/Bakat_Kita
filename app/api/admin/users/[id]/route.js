import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getAdminUserDetail, updateAdminUser } from "@/lib/admin/users-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(_request, { params }) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const { id } = await params;
  try {
    const detail = await getAdminUserDetail(id);
    if (!detail) {
      return respond({ success: false, message: "Pengguna tidak ditemukan." }, 404);
    }
    return respond({ success: true, data: detail });
  } catch (error) {
    console.error("[admin.users.detail] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Detail pengguna belum dapat dimuat." }, 500);
  }
}

export async function PATCH(request, { params }) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const { id } = await params;
  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Body request tidak valid." }, 400);
  }

  try {
    const result = await updateAdminUser({
      actorId: auth.user.userId,
      userId: id,
      body: body || {},
    });
    if (!result.ok) {
      return respond({ success: false, message: result.message }, result.status);
    }
    return respond({ success: true, message: "Data pengguna berhasil diperbarui." });
  } catch (error) {
    console.error("[admin.users.update] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Data pengguna belum dapat diperbarui." }, 500);
  }
}
