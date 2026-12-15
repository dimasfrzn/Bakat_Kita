import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { getSubscriptionOrderByCode } from "@/lib/subscriptions/subscription-service";
import { getActiveSubscriptionSummary } from "@/lib/subscriptions/subscription-access-service";

export async function GET(_request, { params }) {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, { status: auth.status });
  }

  const { orderCode } = await params;
  try {
    const order = await getSubscriptionOrderByCode(auth.user.userId, orderCode);
    if (!order) {
      return NextResponse.json(
        { success: false, message: "Transaksi subscription tidak ditemukan." },
        { status: 404 }
      );
    }
    const activeSubscription =
      order.status === "PAID"
        ? await getActiveSubscriptionSummary(auth.user.userId)
        : null;
    return NextResponse.json(
      { success: true, order, activeSubscription },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("[api/subscriptions/orders/[orderCode] GET] failed:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memuat detail transaksi subscription." },
      { status: 500 }
    );
  }
}
