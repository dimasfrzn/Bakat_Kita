import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { importAdminSubmissionToDatabase } from "@/lib/program-submissions/submission-service";

export async function POST(request, { params }) {
  try {
    const auth = await requireAdmin();
    if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

    const { id } = await params;
    const submissionId = Number(id);
    if (!Number.isSafeInteger(submissionId) || submissionId <= 0) {
      return NextResponse.json({ success: false, message: "ID pengajuan tidak valid." }, { status: 400 });
    }

    const body = await request.json().catch(() => ({}));
    const result = await importAdminSubmissionToDatabase({
      adminId: auth.user.userId,
      submissionId,
      overrides: {
        title: typeof body?.title === "string" ? body.title : undefined,
        description: typeof body?.description === "string" ? body.description : undefined,
        careerPathId: body?.careerPathId ? Number(body.careerPathId) : undefined,
      },
    });

    if (!result.ok) {
      return NextResponse.json({ success: false, message: result.message }, { status: result.status || 400 });
    }

    return NextResponse.json({
      success: true,
      message: `Program "${result.title}" berhasil diimpor sebagai draft. Atur harga, benefit, thumbnail, dan publikasikan di Kelola Pembelajaran.`,
      programId: result.programId,
      slug: result.slug,
    }, { status: 201 });
  } catch (err) {
    console.error("[api.admin.program-submissions.import.POST]", err);
    return NextResponse.json({ success: false, message: "Gagal mengimpor program ke database." }, { status: 500 });
  }
}
