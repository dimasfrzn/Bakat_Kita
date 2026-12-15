import { NextResponse } from "next/server";
import { requireMentor } from "@/lib/auth/require-mentor";
import {
  listMentorDiscussions,
  replyToProgramDiscussion,
  updateDiscussionStatusByMentor,
} from "@/lib/programs/discussion-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request) {
  const auth = await requireMentor();
  if (!auth.user) return respond(auth.error, auth.status);

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "ALL";
    const programId = searchParams.get("programId") || null;

    const data = await listMentorDiscussions({ mentorUserId: auth.user.userId, status, programId });
    return respond({ success: true, data });
  } catch (error) {
    console.error("[mentor.discussions.get] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Forum diskusi mentor belum dapat dimuat." }, 500);
  }
}

export async function POST(request) {
  const auth = await requireMentor();
  if (!auth.user) return respond(auth.error, auth.status);

  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Format payload tidak valid." }, 400);
  }

  try {
    const result = await replyToProgramDiscussion({
      discussionId: body?.discussionId,
      userId: auth.user.userId,
      role: "MENTOR",
      body: body?.body,
    });

    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, data: { replyId: result.replyId } }, 201);
  } catch (error) {
    console.error("[mentor.discussions.post] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Balasan diskusi gagal dikirim." }, 500);
  }
}

export async function PATCH(request) {
  const auth = await requireMentor();
  if (!auth.user) return respond(auth.error, auth.status);

  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Format payload tidak valid." }, 400);
  }

  try {
    const result = await updateDiscussionStatusByMentor({
      discussionId: body?.discussionId,
      status: body?.status,
      mentorUserId: auth.user.userId,
    });

    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true });
  } catch (error) {
    console.error("[mentor.discussions.patch] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Status diskusi belum dapat diperbarui." }, 500);
  }
}
