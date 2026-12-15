import { NextResponse } from "next/server";
import { requireMentor } from "@/lib/auth/require-mentor";
import { submitMentorSubmission } from "@/lib/program-submissions/submission-service";

export async function POST(_request, { params }) {
  try {
    const auth = await requireMentor();
    if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

    const { id } = await params;
    const submissionId = Number(id);
    if (!Number.isSafeInteger(submissionId) || submissionId <= 0) {
      return NextResponse.json({ success: false, message: "ID pengajuan tidak valid." }, { status: 400 });
    }

    const result = await submitMentorSubmission({
      mentorUserId: auth.user.userId,
      submissionId,
    });
    if (!result.ok) {
      return NextResponse.json({ success: false, message: result.message }, { status: result.status || 400 });
    }

    return NextResponse.json({ success: true, message: "Pengajuan program berhasil dikirim ke Admin." });
  } catch (err) {
    console.error("[api.mentor.program-submissions.submit.POST]", err);
    return NextResponse.json({ success: false, message: "Gagal mengirim pengajuan." }, { status: 500 });
  }
}
