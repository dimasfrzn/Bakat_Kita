import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { getSubmissionAttachmentForDownload } from "@/lib/projects/project-service";

export async function GET(_request, { params }) {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
  }

  try {
    const { id } = await params;
    const result = await getSubmissionAttachmentForDownload({
      submissionId: id,
      requesterId: auth.user.userId,
      requesterRole: auth.user.role,
    });

    if (!result) {
      return NextResponse.json({ success: false, message: "File lampiran tidak ditemukan." }, { status: 404 });
    }
    if (result.forbidden) {
      return NextResponse.json({ success: false, message: "Akses ditolak." }, { status: 403 });
    }

    return new NextResponse(result.buffer, {
      status: 200,
      headers: {
        "Content-Type": result.mimeType,
        "Content-Disposition": `attachment; filename="${encodeURIComponent(result.fileName)}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store",
      },
    });
  } catch (error) {
    console.error("[submissions.file.get] failed", error?.code || error?.name || "Error");
    return NextResponse.json(
      { success: false, message: "File lampiran belum dapat diunduh." },
      { status: 500 }
    );
  }
}
