import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  getAdminSubmissionDetail,
  reviewAdminSubmission,
} from "@/lib/program-submissions/submission-service";

export async function GET(_request, { params }) {
  try {
    const auth = await requireAdmin();
    if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

    const { id } = await params;
    const submissionId = Number(id);
    if (!Number.isSafeInteger(submissionId) || submissionId <= 0) {
      return NextResponse.json({ success: false, message: "ID pengajuan tidak valid." }, { status: 400 });
    }

    const submission = await getAdminSubmissionDetail(submissionId);
    if (!submission) {
      return NextResponse.json({ success: false, message: "Pengajuan tidak ditemukan." }, { status: 404 });
    }

    return NextResponse.json({ success: true, submission });
  } catch (err) {
    console.error("[api.admin.program-submissions.id.GET]", err);
    return NextResponse.json({ success: false, message: "Gagal memuat detail pengajuan." }, { status: 500 });
  }
}

export async function PATCH(request, { params }) {
  try {
    const auth = await requireAdmin();
    if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

    const { id } = await params;
    const submissionId = Number(id);
    if (!Number.isSafeInteger(submissionId) || submissionId <= 0) {
      return NextResponse.json({ success: false, message: "ID pengajuan tidak valid." }, { status: 400 });
    }

    const body = await request.json().catch(() => ({}));
    const result = await reviewAdminSubmission({
      adminId: auth.user.userId,
      submissionId,
      action: body?.action,
      notes: body?.notes || "",
    });

    if (!result.ok) {
      return NextResponse.json({ success: false, message: result.message }, { status: result.status || 400 });
    }

    return NextResponse.json({ success: true, message: "Status pengajuan berhasil diperbarui." });
  } catch (err) {
    console.error("[api.admin.program-submissions.id.PATCH]", err);
    return NextResponse.json({ success: false, message: "Gagal memperbarui review pengajuan." }, { status: 500 });
  }
}
