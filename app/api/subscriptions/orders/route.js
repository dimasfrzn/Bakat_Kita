import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import {
  createSubscriptionOrder,
  SubscriptionError,
} from "@/lib/subscriptions/subscription-service";

export async function POST(request) {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, { status: auth.status });
  }
  if (auth.user.role !== "USER") {
    return NextResponse.json(
      { success: false, message: "Pembelian subscription hanya tersedia untuk akun peserta." },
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
    const order = await createSubscriptionOrder({
      userId: auth.user.userId,
      planSlug: body?.planSlug,
      paymentMethod: body?.paymentMethod,
      bankCode: body?.bankCode,
    });

    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch (error) {
    if (error instanceof SubscriptionError) {
      return NextResponse.json(
        { success: false, code: error.code, message: error.message },
        { status: error.status }
      );
    }
    console.error("[api/subscriptions/orders POST] failed:", error);
    return NextResponse.json(
      { success: false, message: "Gagal membuat order subscription." },
      { status: 500 }
    );
  }
}
