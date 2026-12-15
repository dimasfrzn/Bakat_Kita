import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  getAdminProgramProjectConfig,
  saveAdminProgramProjectConfig,
} from "@/lib/admin/project-config-service";
import { logAdminAudit } from "@/lib/admin/audit-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(_request, context) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const { id } = await context.params;
  const result = await getAdminProgramProjectConfig(id);
  if (!result.ok) return respond({ success: false, message: result.message }, result.status);
  return respond({ success: true, data: result.data });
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
    const result = await saveAdminProgramProjectConfig({
      programId: id,
      payload: body,
      adminUserId: auth.user.userId,
    });
    if (!result.ok) {
      await logAdminAudit({
        actorId: auth.user.userId,
        action: "UPDATE_FINAL_PROJECT_RUBRIC",
        module: "LEARNING_ADMIN",
        targetType: "PROGRAM_PROJECT",
        targetId: id,
        status: "FAILED",
        metadata: { message: result.message },
      });
      return respond({ success: false, message: result.message }, result.status);
    }

    const refreshed = await getAdminProgramProjectConfig(id);
    return respond({ success: true, data: refreshed.data });
  } catch (error) {
    console.error("[admin.program.project.put] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Konfigurasi Final Project belum dapat disimpan." }, 500);
  }
}
