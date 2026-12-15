import { NextResponse } from "next/server";
import { verifyWebhookSecret } from "@/lib/payments/payment-security";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import { processMentoringPaymentWebhook } from "@/lib/mentoring/mentoring-payment-service";

export async function POST(request) {
  const secretCheck = verifyWebhookSecret(request);
  if (!secretCheck.ok) {
    return NextResponse.json(
      { success: false, message: secretCheck.message },
      { status: secretCheck.status }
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
      rawPayload: parsed.body,
    });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal memproses webhook mentoring.");
  }
}
