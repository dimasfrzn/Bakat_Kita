import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { isPaymentSimulationEnabled } from "@/lib/payments/payment-security";
import {
  processSubscriptionPaymentWebhook,
  SubscriptionError,
} from "@/lib/subscriptions/subscription-service";
import { getActiveSubscriptionSummary } from "@/lib/subscriptions/subscription-access-service";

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
    const result = await processSubscriptionPaymentWebhook({
      orderCode: body?.orderCode,
      gatewayTrxId: body?.gatewayTrxId,
      amountIdr: body?.amountIdr,
      externalRef: `LOCAL-SUB-${Date.now()}`,
      expectedUserId: auth.user.userId,
    });

    const activeSubscription = await getActiveSubscriptionSummary(auth.user.userId);

    return NextResponse.json(
      {
        success: true,
        alreadyProcessed: result.alreadyProcessed,
        order: result.order,
        activeSubscription,
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof SubscriptionError) {
      return NextResponse.json(
        { success: false, code: error.code, message: error.message },
        { status: error.status }
      );
    }
    console.error("[api/subscriptions/payments/simulate POST] failed:", error);
    return NextResponse.json(
      { success: false, message: "Simulasi pembayaran subscription gagal diproses." },
      { status: 500 }
    );
  }
}
