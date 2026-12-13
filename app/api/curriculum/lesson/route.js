import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";

const unavailable = () => NextResponse.json({
  success: false,
  code: "PROGRAM_MATERIAL_ACCESS_UNAVAILABLE",
  message: "Akses materi Program dinonaktifkan sampai enrollment dan urutan materi dapat diverifikasi dari data server.",
}, { status: 503, headers: { "Cache-Control": "private, no-store" } });

export async function GET() {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status, headers: { "Cache-Control": "private, no-store" } });
  if (auth.user.role !== "USER") return NextResponse.json({ success: false, message: "Learning hanya tersedia untuk akun peserta." }, { status: 403, headers: { "Cache-Control": "private, no-store" } });

  // The prototype curriculum is not mapped to database-backed Program Materials,
  // and localStorage purchases are not trusted authorization evidence.
  return unavailable();
}
