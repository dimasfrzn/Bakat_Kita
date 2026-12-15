import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { isPaymentSimulationEnabled } from "@/lib/payments/payment-security";
import {
  processPaymentWebhook,
  PurchaseError,
} from "@/lib/elearning/purchase-service";

export async function POST(request) {
  if (!isPaymentSimulationEnabled()) {
    return NextResponse.json(
      { success: false, message: "Simulasi pembayaran tidak diaktifkan pada konfigurasi server saat ini." },
      { status: 403 }
    );
  }

  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, { status: auth.status });
  }
  if (auth.user.role !== "USER") {
    return NextResponse.json(
      { success: false, message: "Hanya akun peserta yang dapat mensimulasikan pembayaran." },
      { status: 403 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Body request tidak valid." },
      { status: 400 }
    );
  }

  try {
    const result = await processPaymentWebhook({
      orderCode: body?.orderCode,
      gatewayTrxId: body?.gatewayTrxId,
      amountIdr: body?.amountIdr,
      externalRef: `LOCAL-WEBHOOK-${Date.now()}`,
      expectedUserId: auth.user.userId,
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
    console.error("[api/payments/simulate POST] failed:", error);
    return NextResponse.json(
      { success: false, message: "Simulasi pembayaran gagal diproses." },
      { status: 500 }
    );
  }
}
