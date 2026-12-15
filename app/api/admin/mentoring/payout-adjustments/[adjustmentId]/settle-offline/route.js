import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import { settleAdjustmentOffline } from "@/lib/mentoring/mentoring-admin-service";

export async function POST(request, context) {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const { adjustmentId } = await context.params;
    const result = await settleAdjustmentOffline({
      adjustmentId,
      adminUserId: auth.user.userId,
      settlementReference: parsed.body?.settlementReference,
      settlementNotes: parsed.body?.settlementNotes,
    });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal menyelesaikan adjustment offline.");
  }
}
