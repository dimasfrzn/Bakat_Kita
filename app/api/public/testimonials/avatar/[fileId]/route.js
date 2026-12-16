import { NextResponse } from "next/server";
import { query } from "@/lib/db/query";
import { getAvatarFileContent } from "@/lib/profile/profile-service";

export async function GET(_request, { params }) {
  try {
    const { fileId } = await params;
    if (!/^[1-9]\d*$/.test(String(fileId))) {
      return NextResponse.json({ success: false, message: "Avatar tidak valid." }, { status: 400 });
    }

    const numericFileId = Number(fileId);
    // Only serve avatars belonging to ACTIVE users who have a published certified review
    const allowed = await query(
      `SELECT 1
       FROM profiles pr
       JOIN users u ON u.id = pr.user_id AND u.status = 'ACTIVE'
       JOIN program_reviews r ON r.user_id = u.id
         AND r.review_text IS NOT NULL
         AND CHAR_LENGTH(TRIM(r.review_text)) > 0
       JOIN certificates cert ON cert.enrollment_id = r.enrollment_id
         AND cert.program_id = r.program_id
         AND cert.status = 'ISSUED'
       WHERE pr.avatar_file_id = ?
       LIMIT 1`,
      [numericFileId]
    );

    if (!allowed.length) {
      return NextResponse.json({ success: false, message: "Avatar tidak ditemukan." }, { status: 404 });
    }

    const result = await getAvatarFileContent(numericFileId);
    if (!result) {
      return NextResponse.json({ success: false, message: "File avatar tidak ditemukan." }, { status: 404 });
    }

    return new NextResponse(result.buffer, {
      status: 200,
      headers: {
        "Content-Type": result.mimeType,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "public, max-age=600",
      },
    });
  } catch (error) {
    console.error("[api/public/testimonials/avatar/[fileId] GET] failed:", error?.code || error?.name || "Error");
    return NextResponse.json({ success: false, message: "Gagal memuat avatar." }, { status: 500 });
  }
}
