import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import { markPayoutBatchPaid } from "@/lib/mentoring/mentoring-admin-service";

export async function POST(request, context) {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const { batchId } = await context.params;
    const result = await markPayoutBatchPaid({
      batchId,
      adminUserId: auth.user.userId,
      transferReference: parsed.body?.transferReference,
      paymentChannelNote: parsed.body?.paymentChannelNote,
      notes: parsed.body?.notes,
    });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal menandai batch payout sebagai PAID.");
  }
}
