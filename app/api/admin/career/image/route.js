import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  removeCareerPathImage,
  updateCareerPathImage,
} from "@/lib/admin/career-service";

export async function POST(request) {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  try {
    const formData = await request.formData();
    const careerPathId = formData.get("careerPathId");
    const file = formData.get("file");

    if (!file || typeof file === "string") {
      return NextResponse.json({ success: false, message: "Pilih file gambar terlebih dahulu." }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await updateCareerPathImage({
      actorId: auth.user.userId,
      careerPathId,
      fileName: file.name || "field-image.png",
      fileBuffer: buffer,
    });

    if (!result.ok) {
      return NextResponse.json({ success: false, message: result.message }, { status: result.status });
    }
    return NextResponse.json({ success: true, imageUrl: result.imageUrl });
  } catch (err) {
    console.error("[api.admin.career.image.POST]", err);
    return NextResponse.json({ success: false, message: "Gagal mengunggah gambar bidang." }, { status: 500 });
  }
}

export async function DELETE(request) {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  try {
    const { searchParams } = new URL(request.url);
    const careerPathId = searchParams.get("careerPathId");
    const result = await removeCareerPathImage({
      actorId: auth.user.userId,
      careerPathId,
    });

    if (!result.ok) {
      return NextResponse.json({ success: false, message: result.message }, { status: result.status });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[api.admin.career.image.DELETE]", err);
    return NextResponse.json({ success: false, message: "Gagal menghapus gambar bidang." }, { status: 500 });
  }
}
