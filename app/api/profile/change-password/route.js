import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { changeUserPassword, ProfileError } from "@/lib/profile/profile-service";

export async function POST(request) {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, { status: auth.status });
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Body request tidak valid." },
      { status: 400 }
    );
  }

  try {
    await changeUserPassword(auth.user.userId, body);
    return NextResponse.json({
      success: true,
      message: "Password akun berhasil diubah.",
    });
  } catch (error) {
    if (error instanceof ProfileError) {
      return NextResponse.json(
        { success: false, code: error.code, message: error.message },
        { status: error.status }
      );
    }
    console.error("[api/profile/change-password POST] failed:", error?.message || error);
    return NextResponse.json(
      { success: false, message: "Gagal mengubah password." },
      { status: 500 }
    );
  }
}
