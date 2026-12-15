import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { listAdminSubmissions } from "@/lib/program-submissions/submission-service";

export async function GET(request) {
  try {
    const auth = await requireAdmin();
    if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "ALL";
    const search = searchParams.get("search") || "";

    const submissions = await listAdminSubmissions({ status, search });
    return NextResponse.json({ success: true, submissions });
  } catch (err) {
    console.error("[api.admin.program-submissions.GET]", err);
    return NextResponse.json(
      { success: false, message: "Gagal memuat daftar pengajuan program." },
      { status: 500 }
    );
  }
}
