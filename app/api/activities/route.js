import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { getSessionUserById } from "@/lib/auth/user";
import { listUserActivities } from "@/lib/activity/log-activity";

export async function GET(request) {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, { status: auth.status });
  }

  try {
    const user = await getSessionUserById(auth.user.userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Sesi tidak lagi terkait dengan akun yang tersedia." },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = Number(searchParams.get("page") || 1);
    const pageSize = Number(searchParams.get("pageSize") || 15);

    const data = await listUserActivities(user.id, { page, pageSize });
    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("[api/activities GET] failed:", error?.message || error);
    return NextResponse.json(
      { success: false, message: "Riwayat aktivitas gagal dimuat." },
      { status: 500 }
    );
  }
}
