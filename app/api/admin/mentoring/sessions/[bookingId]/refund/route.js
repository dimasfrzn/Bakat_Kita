import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import { processManualRefund } from "@/lib/mentoring/mentoring-admin-service";

export async function POST(request, context) {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const { bookingId } = await context.params;
    const result = await processManualRefund({
      bookingId,
      adminUserId: auth.user.userId,
      approve: parsed.body?.approve !== false,
      refundReference: parsed.body?.refundReference,
      refundNotes: parsed.body?.refundNotes,
    });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal memproses refund mentoring.");
  }
}
