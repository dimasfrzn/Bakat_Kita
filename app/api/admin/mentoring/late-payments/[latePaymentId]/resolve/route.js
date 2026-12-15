import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import { resolveLatePayment } from "@/lib/mentoring/mentoring-admin-service";

export async function POST(request, context) {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const { latePaymentId } = await context.params;
    const result = await resolveLatePayment({
      latePaymentId,
      adminUserId: auth.user.userId,
      resolutionStatus: parsed.body?.resolutionStatus,
      resolutionNotes: parsed.body?.resolutionNotes,
    });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal menyelesaikan pembayaran terlambat.");
  }
}
