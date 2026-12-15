import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { ProfileError, saveUserAvatar } from "@/lib/profile/profile-service";

export async function POST(request) {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, { status: auth.status });
  }

  let formData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { success: false, message: "Format upload tidak valid." },
      { status: 400 }
    );
  }

  const file = formData.get("avatar");

  try {
    const profile = await saveUserAvatar(auth.user.userId, file);
    return NextResponse.json({
      success: true,
      message: "Foto profil berhasil diperbarui.",
      profile,
    });
  } catch (error) {
    if (error instanceof ProfileError) {
      return NextResponse.json(
        { success: false, code: error.code, message: error.message },
        { status: error.status }
      );
    }
    console.error("[api/profile/avatar POST] failed:", error?.message || error);
    return NextResponse.json(
      { success: false, message: "Gagal mengunggah foto profil." },
      { status: 500 }
    );
  }
}
