import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { moderateDiscussionByAdmin } from "@/lib/programs/discussion-service";
import { logAdminAudit } from "@/lib/admin/audit-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function PATCH(request, context) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const { discussionId } = await context.params;
  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Format payload tidak valid." }, 400);
  }

  const action = body?.action === "UNHIDE" ? "UNHIDE" : body?.action === "HIDE" ? "HIDE" : "";
  if (!action) {
    return respond({ success: false, message: "Aksi moderasi harus HIDE atau UNHIDE." }, 400);
  }

  const result = await moderateDiscussionByAdmin({
    discussionId,
    action,
    reason: body?.reason || "",
    adminUserId: auth.user.userId,
  });

  if (!result.ok) {
    await logAdminAudit({
      actorId: auth.user.userId,
      action: action === "HIDE" ? "HIDE_DISCUSSION" : "UNHIDE_DISCUSSION",
      module: "DISCUSSION_MODERATION",
      targetType: "PROGRAM_DISCUSSION",
      targetId: discussionId,
      status: "FAILED",
      metadata: { message: result.message },
    });
    return respond({ success: false, message: result.message }, result.status);
  }

  return respond({ success: true });
}

export async function DELETE(request, context) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const { discussionId } = await context.params;
  let reason = "";
  try {
    const body = await request.json();
    reason = body?.reason || "";
  } catch {
    reason = "";
  }

  const result = await moderateDiscussionByAdmin({
    discussionId,
    action: "DELETE",
    reason,
    adminUserId: auth.user.userId,
  });

  if (!result.ok) {
    await logAdminAudit({
      actorId: auth.user.userId,
      action: "DELETE_DISCUSSION",
      module: "DISCUSSION_MODERATION",
      targetType: "PROGRAM_DISCUSSION",
      targetId: discussionId,
      status: "FAILED",
      metadata: { message: result.message },
    });
    return respond({ success: false, message: result.message }, result.status);
  }

  return respond({ success: true });
}
