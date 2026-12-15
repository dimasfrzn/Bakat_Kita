import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { getAvatarFileContent } from "@/lib/profile/profile-service";

export async function GET(_request, { params }) {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, { status: auth.status });
  }

  try {
    const { fileId } = await params;
    const result = await getAvatarFileContent(fileId, {
      requesterId: auth.user.userId,
      requesterRole: auth.user.role,
    });
    if (!result) {
      return NextResponse.json({ success: false, message: "File avatar tidak ditemukan." }, { status: 404 });
    }
    if (result.forbidden) {
      return NextResponse.json({ success: false, message: "Anda tidak memiliki akses ke avatar ini." }, { status: 403 });
    }

    return new NextResponse(result.buffer, {
      status: 200,
      headers: {
        "Content-Type": result.mimeType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (error) {
    console.error("[api/profile/avatar/[fileId] GET] failed:", error?.code || error?.name || "Error");
    return NextResponse.json({ success: false, message: "Gagal memuat file avatar." }, { status: 500 });
  }
}
