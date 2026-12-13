import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { query } from "@/lib/db/query";

export async function GET(_request, { params }) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status, headers: { "Cache-Control": "private, no-store" } });
  if (auth.user.role !== "USER") return NextResponse.json({ success: false, message: "Progress Program hanya tersedia untuk akun peserta." }, { status: 403, headers: { "Cache-Control": "private, no-store" } });
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(String(id)) || !Number.isSafeInteger(Number(id))) return NextResponse.json({ success: false, message: "Program tidak valid." }, { status: 400 });
  try {
    const rows = await query(
      `SELECT id, status, enrolled_at, completed_at FROM enrollments
       WHERE user_id=? AND program_id=? ORDER BY enrolled_at DESC, id DESC LIMIT 1`,
      [auth.user.userId, Number(id)]
    );
    if (!rows.length) return NextResponse.json({ success: true, data: { enrolled: false, progressAvailable: false, progressPercent: null } }, { headers: { "Cache-Control": "private, no-store" } });
    return NextResponse.json({ success: true, data: {
      enrolled: true,
      enrollmentStatus: rows[0].status,
      enrolledAt: rows[0].enrolled_at,
      completedAt: rows[0].completed_at,
      progressAvailable: false,
      progressPercent: null,
      completionValidatorAvailable: false,
      blocker: "VALIDATOR_K41_NOT_IMPLEMENTED",
    } }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("[programs.progress] failed", error?.code || error?.name || "Error");
    return NextResponse.json({ success: false, message: "Progress Program belum dapat dimuat." }, { status: 500, headers: { "Cache-Control": "private, no-store" } });
  }
}
