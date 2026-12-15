import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { listAdminDiscussions } from "@/lib/programs/discussion-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") || "";
  const status = searchParams.get("status") || "ALL";
  const programId = searchParams.get("programId") || null;
  const visibility = searchParams.get("visibility") || "ALL";

  try {
    const data = await listAdminDiscussions({ search, status, programId, visibility });
    return respond({ success: true, data });
  } catch (error) {
    console.error("[admin.discussions.get] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Daftar diskusi belum dapat dimuat." }, 500);
  }
}
