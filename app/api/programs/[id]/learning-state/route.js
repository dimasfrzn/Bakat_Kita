import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { updateLearningState } from "@/lib/programs/progress-service";

export async function POST(request, { params }) {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, {
      status: auth.status,
      headers: { "Cache-Control": "private, no-store" },
    });
  }
  if (auth.user.role !== "USER") {
    return NextResponse.json(
      { success: false, message: "Learning Modul hanya tersedia untuk akun peserta." },
      { status: 403, headers: { "Cache-Control": "private, no-store" } }
    );
  }

  const { id } = await params;
  if (!/^[1-9]\d*$/.test(String(id)) || !Number.isSafeInteger(Number(id))) {
    return NextResponse.json({ success: false, message: "Program tidak valid." }, { status: 400 });
  }

  const body = await request.json().catch(() => null);
  const stageId = Number(body?.stageId);
  const lessonId = Number(body?.lessonId);
  const quizStageId = Number(body?.quizStageId);
  const activityType = typeof body?.activityType === "string" ? body.activityType : "LESSON";
  const quizAnswers =
    body?.quizAnswers && typeof body.quizAnswers === "object" && !Array.isArray(body.quizAnswers)
      ? body.quizAnswers
      : null;

  try {
    const result = await updateLearningState({
      userId: auth.user.userId,
      programId: Number(id),
      stageId: Number.isSafeInteger(stageId) && stageId > 0 ? stageId : null,
      lessonId: Number.isSafeInteger(lessonId) && lessonId > 0 ? lessonId : null,
      activityType,
      quizStageId: Number.isSafeInteger(quizStageId) && quizStageId > 0 ? quizStageId : null,
      quizAnswers,
    });
    return NextResponse.json(result.body, {
      status: result.status,
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("[programs.learning-state] failed", error?.code || error?.name || "Error");
    return NextResponse.json(
      { success: false, message: "Aktivitas belajar belum dapat disimpan." },
      { status: 500, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
