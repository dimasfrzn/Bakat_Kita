import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { getActiveSubscriptionSummary } from "@/lib/subscriptions/subscription-access-service";
import { isUserEligibleForSubscriptionPromo } from "@/lib/subscriptions/subscription-service";
import { isPaymentSimulationEnabled } from "@/lib/payments/payment-security";

export async function GET() {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, {
      status: auth.status,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  try {
    const [summary, promoEligible] = await Promise.all([
      getActiveSubscriptionSummary(auth.user.userId),
      isUserEligibleForSubscriptionPromo(auth.user.userId),
    ]);

    return NextResponse.json(
      {
        success: true,
        data: {
          ...summary,
          promoEligible,
          simulationEnabled: isPaymentSimulationEnabled(),
        },
      },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("[api/subscriptions/status GET] failed:", error?.message || error);
    return NextResponse.json(
      { success: false, message: "Status subscription gagal dimuat." },
      { status: 500 }
    );
  }
}
