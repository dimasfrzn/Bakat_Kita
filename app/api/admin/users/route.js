import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  createAdminUser,
  getMentorVerificationSummary,
  getUserRoleSummary,
  listAdminUsers,
} from "@/lib/admin/users-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const sp = new URL(request.url).searchParams;
  const role = sp.get("role") || "ALL";
  const status = sp.get("status") || "";
  const verificationStatus = sp.get("verificationStatus") || "";
  const search = sp.get("search") || "";
  const page = Number(sp.get("page") || 1);
  const limit = Number(sp.get("limit") || 15);

  try {
    const [list, roleSummary, mentorSummary] = await Promise.all([
      listAdminUsers({ role, status, verificationStatus, search, page, limit }),
      getUserRoleSummary(),
      getMentorVerificationSummary(),
    ]);
    return respond({
      success: true,
      data: { ...list, roleSummary, mentorSummary },
    });
  } catch (error) {
    console.error("[admin.users.list] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Daftar pengguna belum dapat dimuat." }, 500);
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
    const result = await createAdminUser({ actorId: auth.user.userId, input: body });
    if (!result.ok) {
      return respond({ success: false, message: result.message }, result.status);
    }
    return respond(
      { success: true, message: "Akun berhasil dibuat.", data: { userId: result.userId } },
      201
    );
  } catch (error) {
    console.error("[admin.users.create] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Akun belum dapat dibuat." }, 500);
  }
}
