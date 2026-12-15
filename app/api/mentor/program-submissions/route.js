import { NextResponse } from "next/server";
import { requireMentor } from "@/lib/auth/require-mentor";
import {
  listMentorSubmissions,
  uploadMentorSubmissionWorkbook,
} from "@/lib/program-submissions/submission-service";

export async function GET() {
  try {
    const auth = await requireMentor();
    if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

    const submissions = await listMentorSubmissions(auth.user.userId);
    return NextResponse.json({ success: true, submissions });
  } catch (err) {
    console.error("[api.mentor.program-submissions.GET]", err);
    return NextResponse.json(
      { success: false, message: "Gagal memuat daftar pengajuan program." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const auth = await requireMentor();
    if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

    const formData = await request.formData();
    const file = formData.get("file");
    const submissionIdRaw = formData.get("submissionId");
    const mentorNotesRaw = formData.get("mentorNotes");

    if (!file || typeof file === "string") {
      return NextResponse.json(
        { success: false, message: "Pilih file Excel (.xlsx) terlebih dahulu." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const fileBuffer = Buffer.from(arrayBuffer);

    const result = await uploadMentorSubmissionWorkbook({
      mentorUserId: auth.user.userId,
      submissionId: submissionIdRaw ? Number(submissionIdRaw) : null,
      fileName: file.name || "pengajuan-program.xlsx",
      fileBuffer,
      mentorNotes: typeof mentorNotesRaw === "string" ? mentorNotesRaw : "",
    });

    if (!result.ok) {
      return NextResponse.json(
        { success: false, message: result.message },
        { status: result.status || 400 }
      );
    }

    return NextResponse.json({ success: true, ...result }, { status: 201 });
  } catch (err) {
    console.error("[api.mentor.program-submissions.POST]", err);
    return NextResponse.json(
      { success: false, message: "Gagal memproses unggahan file Excel." },
      { status: 500 }
    );
  }
}
