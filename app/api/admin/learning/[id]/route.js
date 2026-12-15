import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  createOrUpdateAdminLesson,
  createOrUpdateAdminQuizQuestion,
  deleteAdminQuizQuestion,
  getAdminProgramDetail,
  updateAdminProgram,
  updateAdminStage,
} from "@/lib/admin/learning-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(_request, { params }) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const { id } = await params;
  try {
    const detail = await getAdminProgramDetail(id);
    if (!detail) return respond({ success: false, message: "Program tidak ditemukan." }, 404);
    return respond({ success: true, data: detail });
  } catch (error) {
    console.error("[admin.learning.detail] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Detail kurikulum program belum dapat dimuat." }, 500);
  }
}

export async function PATCH(request, { params }) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const { id } = await params;
  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Body request tidak valid." }, 400);
  }

  const target = body?.target || "program";
  try {
    let result;
    if (target === "stage") {
      result = await updateAdminStage({
        actorId: auth.user.userId,
        stageId: body.stageId,
        body: body.payload || {},
      });
    } else if (target === "lesson") {
      result = await createOrUpdateAdminLesson({
        actorId: auth.user.userId,
        stageId: body.stageId,
        lessonId: body.lessonId,
        body: body.payload || {},
      });
    } else if (target === "quizQuestion") {
      result = await createOrUpdateAdminQuizQuestion({
        actorId: auth.user.userId,
        quizId: body.quizId,
        questionId: body.questionId,
        body: body.payload || {},
      });
    } else {
      result = await updateAdminProgram({
        actorId: auth.user.userId,
        programId: id,
        body: body.payload || body,
      });
    }

    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, message: "Perubahan berhasil disimpan." }, result.status);
  } catch (error) {
    console.error("[admin.learning.update] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Perubahan pembelajaran belum dapat disimpan." }, 500);
  }
}

export async function DELETE(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const questionId = new URL(request.url).searchParams.get("questionId");
  try {
    const result = await deleteAdminQuizQuestion({ actorId: auth.user.userId, questionId });
    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, message: "Soal quiz berhasil dihapus." });
  } catch (error) {
    console.error("[admin.learning.delete-question] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Soal quiz belum dapat dihapus." }, 500);
  }
}
