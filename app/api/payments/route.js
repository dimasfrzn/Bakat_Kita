import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import {
  confirmProgramPayment,
  PurchaseError,
} from "@/lib/elearning/purchase-service";

export async function POST(request) {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, { status: auth.status });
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
    const result = await confirmProgramPayment({
      userId: auth.user.userId,
      orderCode: body?.orderCode,
      externalRef: body?.externalRef,
    });

    return NextResponse.json(
      {
        success: true,
        order: result.order,
        payment: result.payment,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof PurchaseError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    console.error("[api/payments POST] failed:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memproses pembayaran." },
      { status: 500 }
    );
  }
}
