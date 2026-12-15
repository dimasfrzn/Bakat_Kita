import { NextResponse } from "next/server";
import { requireMentor } from "@/lib/auth/require-mentor";
import {
  claimMentorReview,
  listMentorReviewQueue,
  submitMentorEvaluation,
} from "@/lib/mentor/mentor-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request) {
  const auth = await requireMentor();
  if (!auth.user) return respond(auth.error, auth.status);

  const sp = new URL(request.url).searchParams;
  try {
    const items = await listMentorReviewQueue({
      mentorId: auth.user.userId,
      tab: sp.get("tab") || "pool",
      search: sp.get("search") || "",
    });
    return respond({ success: true, data: { items } });
  } catch (error) {
    console.error("[mentor.reviews.get] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Antrean review belum dapat dimuat." }, 500);
  }
}

export async function POST(request) {
  const auth = await requireMentor();
  if (!auth.user) return respond(auth.error, auth.status);

  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Body request tidak valid." }, 400);
  }

  try {
    if (body?.action === "claim") {
      const result = await claimMentorReview({
        mentorId: auth.user.userId,
        submissionId: body.submissionId,
      });
      if (!result.ok) return respond({ success: false, message: result.message }, result.status);
      return respond({ success: true, message: "Submission berhasil diambil untuk direview." });
    }

    if (body?.action === "evaluate") {
      const result = await submitMentorEvaluation({
        mentorId: auth.user.userId,
        submissionId: body.submissionId,
        scores: body.scores,
        feedback: body.feedback,
        decision: body.decision,
      });
      if (!result.ok) return respond({ success: false, message: result.message }, result.status);
      return respond({
        success: true,
        message: "Hasil penilaian dan feedback berhasil dikirim ke peserta.",
        data: result.data,
      });
    }

    return respond({ success: false, message: "Aksi review tidak dikenali." }, 400);
  } catch (error) {
    console.error("[mentor.reviews.post] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Operasi review gagal diproses." }, 500);
  }
}
