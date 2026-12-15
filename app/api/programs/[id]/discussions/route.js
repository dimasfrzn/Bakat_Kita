import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import {
  createProgramDiscussion,
  listProgramDiscussions,
} from "@/lib/programs/discussion-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request, context) {
  const auth = await requireUser();
  if (!auth.user) return respond(auth.error, auth.status);

  try {
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const lessonId = searchParams.get("lessonId");

    const result = await listProgramDiscussions({
      programId: id,
      lessonId,
      userId: auth.user.userId,
      role: auth.user.role,
    });

    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, data: { items: result.items } });
  } catch (error) {
    console.error("[programs.discussions.get] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Daftar diskusi program belum dapat dimuat." }, 500);
  }
}

export async function POST(request, context) {
  const auth = await requireUser();
  if (!auth.user) return respond(auth.error, auth.status);

  const { id } = await context.params;
  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Format payload tidak valid." }, 400);
  }

  try {
    const result = await createProgramDiscussion({
      programId: id,
      lessonId: body?.lessonId ?? null,
      userId: auth.user.userId,
      role: auth.user.role,
      title: body?.title,
      body: body?.body,
    });

    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, data: { discussionId: result.discussionId } }, 201);
  } catch (error) {
    console.error("[programs.discussions.post] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Topik diskusi gagal dikirim." }, 500);
  }
}
