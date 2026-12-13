import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";

async function requireParticipant() {
  const auth = await requireUser();
  if (!auth.user) return { response: NextResponse.json(auth.error, { status: auth.status, headers: { "Cache-Control": "private, no-store" } }) };
  if (auth.user.role !== "USER") {
    return { response: NextResponse.json({ success: false, message: "Quiz hanya tersedia untuk akun peserta." }, { status: 403, headers: { "Cache-Control": "private, no-store" } }) };
  }
  return { user: auth.user };
}

function unavailable() {
  return NextResponse.json({
    success: false,
    code: "PROGRAM_QUIZ_ACCESS_UNAVAILABLE",
    message: "Quiz Program dinonaktifkan sampai enrollment, kurikulum, dan progres dapat diverifikasi dari data server.",
  }, { status: 503, headers: { "Cache-Control": "private, no-store" } });
}

export async function GET() {
  const auth = await requireParticipant();
  if (auth.response) return auth.response;
  return unavailable();
}

export async function POST() {
  const auth = await requireParticipant();
  if (auth.response) return auth.response;
  return unavailable();
}
