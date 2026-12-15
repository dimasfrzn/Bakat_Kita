import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { completeProgramLesson } from "@/lib/programs/progress-service";

export async function POST(_request, { params }) {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, {
      status: auth.status,
      headers: { "Cache-Control": "private, no-store" },
    });
  }
  if (auth.user.role !== "USER") {
    return NextResponse.json(
      { success: false, message: "Aksi ini hanya tersedia untuk akun peserta." },
      { status: 403, headers: { "Cache-Control": "private, no-store" } }
    );
  }

  const { id, lessonId } = await params;
  if (
    !/^[1-9]\d*$/.test(String(id)) ||
    !/^[1-9]\d*$/.test(String(lessonId)) ||
    !Number.isSafeInteger(Number(id)) ||
    !Number.isSafeInteger(Number(lessonId))
  ) {
    return NextResponse.json(
      { success: false, message: "Parameter program atau materi tidak valid." },
      { status: 400, headers: { "Cache-Control": "private, no-store" } }
    );
  }

  try {
    const result = await completeProgramLesson({
      userId: auth.user.userId,
      programId: Number(id),
      lessonId: Number(lessonId),
    });
    return NextResponse.json(result.body, {
      status: result.status,
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("[programs.lesson-complete] failed", error?.code || error?.name || "Error");
    return NextResponse.json(
      { success: false, message: "Penyelesaian materi belum dapat disimpan." },
      { status: 500, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
