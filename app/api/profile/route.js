import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import {
  getAccountCenterData,
  ProfileError,
  updateUserProfile,
} from "@/lib/profile/profile-service";

export async function GET() {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, {
      status: auth.status,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  try {
    const data = await getAccountCenterData(auth.user.userId);
    return NextResponse.json(
      { success: true, data },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("[api/profile GET] failed:", error?.message || error);
    return NextResponse.json(
      { success: false, message: "Data profil gagal dimuat." },
      { status: 500 }
    );
  }
}

export async function PATCH(request) {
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
    const profile = await updateUserProfile(auth.user.userId, body);
    return NextResponse.json({
      success: true,
      message: "Profil berhasil diperbarui.",
      profile,
    });
  } catch (error) {
    if (error instanceof ProfileError) {
      return NextResponse.json(
        { success: false, code: error.code, message: error.message },
        { status: error.status }
      );
    }
    console.error("[api/profile PATCH] failed:", error?.message || error);
    return NextResponse.json(
      { success: false, message: "Gagal memperbarui profil." },
      { status: 500 }
    );
  }
}
