import { NextResponse } from "next/server";
import { requireMentor } from "@/lib/auth/require-mentor";
import { getMentorSubmissionDetail } from "@/lib/program-submissions/submission-service";

export async function GET(_request, { params }) {
  try {
    const auth = await requireMentor();
    if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

    const { id } = await params;
    const submissionId = Number(id);
    if (!Number.isSafeInteger(submissionId) || submissionId <= 0) {
      return NextResponse.json({ success: false, message: "ID pengajuan tidak valid." }, { status: 400 });
    }

    const submission = await getMentorSubmissionDetail(auth.user.userId, submissionId);
    if (!submission) {
      return NextResponse.json({ success: false, message: "Pengajuan tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ success: true, submission });
  } catch (err) {
    console.error("[api.mentor.program-submissions.id.GET]", err);
    return NextResponse.json({ success: false, message: "Gagal memuat detail pengajuan." }, { status: 500 });
  }
}
