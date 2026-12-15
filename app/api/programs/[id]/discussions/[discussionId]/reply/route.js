import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { replyToProgramDiscussion } from "@/lib/programs/discussion-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function POST(request, context) {
  const auth = await requireUser();
  if (!auth.user) return respond(auth.error, auth.status);

  const { id, discussionId } = await context.params;
  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Format payload tidak valid." }, 400);
  }

  try {
    const result = await replyToProgramDiscussion({
      discussionId,
      programId: id,
      userId: auth.user.userId,
      role: auth.user.role,
      body: body?.body,
    });

    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, data: { replyId: result.replyId } }, 201);
  } catch (error) {
    console.error("[programs.discussions.reply.post] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Balasan diskusi gagal dikirim." }, 500);
  }
}
