import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { isPaymentSimulationEnabled } from "@/lib/payments/payment-security";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import { processMentoringPaymentWebhook } from "@/lib/mentoring/mentoring-payment-service";

export async function POST(request) {
  if (!isPaymentSimulationEnabled()) {
    return NextResponse.json(
      { success: false, message: "Simulasi pembayaran tidak diaktifkan pada konfigurasi server saat ini." },
      { status: 403 }
    );
  }
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });
  if (auth.user.role !== "USER") {
    return NextResponse.json(
      { success: false, message: "Hanya akun peserta yang dapat mensimulasikan pembayaran mentoring." },
      { status: 403 }
    );
  }

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const result = await processMentoringPaymentWebhook({
      trxCode: parsed.body?.trxCode || parsed.body?.orderCode,
      gatewayTrxId: parsed.body?.gatewayTrxId,
      amountIdr: parsed.body?.amountIdr,
      status: parsed.body?.status || "PAID",
      rawPayload: { simulated: true, userId: auth.user.userId },
      expectedUserId: auth.user.userId,
    });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal mensimulasikan pembayaran mentoring.");
  }
}
