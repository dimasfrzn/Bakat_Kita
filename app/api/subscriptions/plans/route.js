import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth/session";
import { listSubscriptionPlansForUser } from "@/lib/subscriptions/subscription-service";

export async function GET() {
  try {
    const session = await getSession().catch(() => null);
    const data = await listSubscriptionPlansForUser(session?.userId ?? null);
    return NextResponse.json(
      { success: true, data },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    console.error("[api/subscriptions/plans GET] failed:", error?.message || error);
    return NextResponse.json(
      { success: false, message: "Paket subscription gagal dimuat." },
      { status: 500 }
    );
  }
}
