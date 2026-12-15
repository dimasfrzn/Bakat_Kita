import { NextResponse } from "next/server";
import { verifyWebhookSecret } from "@/lib/payments/payment-security";
import {
  processPaymentWebhook,
  PurchaseError,
} from "@/lib/elearning/purchase-service";

export async function POST(request) {
  const secretCheck = verifyWebhookSecret(request);
  if (!secretCheck.ok) {
    return NextResponse.json(
      { success: false, message: secretCheck.message },
      { status: secretCheck.status }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Payload webhook tidak valid." },
      { status: 400 }
    );
  }

  if (body?.status && body.status !== "PAID" && body.status !== "SUCCESS") {
    return NextResponse.json(
      { success: true, ignored: true, message: "Status non-PAID diabaikan." },
      { status: 200 }
    );
  }

  try {
    const result = await processPaymentWebhook({
      orderCode: body?.orderCode,
      gatewayTrxId: body?.gatewayTrxId,
      amountIdr: body?.amountIdr,
      externalRef: body?.externalRef,
    });

    return NextResponse.json(
      {
        success: true,
        alreadyProcessed: result.alreadyProcessed,
        order: result.order,
        payment: result.payment,
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof PurchaseError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    console.error("[api/payments/webhook POST] failed:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memproses webhook pembayaran." },
      { status: 500 }
    );
  }
}
