import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { getOwnedProgramReview } from "@/lib/programs/review-service";

const response = (body, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

function parseId(raw) {
  return /^[1-9]\d*$/.test(String(raw)) && Number.isSafeInteger(Number(raw)) ? Number(raw) : null;
}

export async function GET(_request, { params }) {
  const auth = await requireUser();
  if (!auth.user) return response(auth.error, auth.status);
  if (auth.user.role !== "USER") return response({ success: false, message: "Ulasan Program hanya tersedia untuk akun peserta." }, 403);
  const { id } = await params;
  const programId = parseId(id);
  if (!programId) return response({ success: false, message: "Program tidak valid." }, 400);
  try {
    return response({ success: true, data: await getOwnedProgramReview(auth.user.userId, programId) });
  } catch (error) {
    console.error("[program.review-read] failed", error?.code || error?.name || "Error");
    return response({ success: false, message: "Ulasan belum dapat dimuat." }, 500);
  }
}

export async function POST(_request, { params }) {
  const auth = await requireUser();
  if (!auth.user) return response(auth.error, auth.status);
  if (auth.user.role !== "USER") return response({ success: false, message: "Ulasan Program hanya tersedia untuk akun peserta." }, 403);
  const { id } = await params;
  const programId = parseId(id);
  if (!programId) return response({ success: false, message: "Program tidak valid." }, 400);
  return response({
    success: false,
    code: "REVIEW_REQUIRES_CERTIFICATE_CLAIM",
    message: "Ulasan hanya dapat dikirim bersama klaim sertifikat yang memenuhi syarat.",
  }, 409);
}
