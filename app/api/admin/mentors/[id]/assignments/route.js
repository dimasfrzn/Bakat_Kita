import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  getAdminMentorAssignments,
  updateAdminMentorAssignments,
} from "@/lib/mentor/assignment-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(_request, context) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const { id } = await context.params;
  try {
    const result = await getAdminMentorAssignments(id);
    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, data: result.data });
  } catch (err) {
    console.error("[admin.mentors.assignments.GET] failed", err?.code || err?.name || "Error");
    return respond({ success: false, message: "Gagal memuat penugasan program mentor." }, 500);
  }
}

export async function PUT(request, context) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const { id } = await context.params;
  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Format payload tidak valid." }, 400);
  }

  try {
    const result = await updateAdminMentorAssignments({
      actorId: auth.user.userId,
      mentorUserId: id,
      programIds: body?.programIds,
    });
    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({
      success: true,
      message: "Penugasan program mentor berhasil diperbarui.",
      data: result.data,
    });
  } catch (err) {
    console.error("[admin.mentors.assignments.PUT] failed", err?.code || err?.name || "Error");
    return respond({ success: false, message: "Gagal menyimpan penugasan program mentor." }, 500);
  }
}
