import { NextResponse } from "next/server";
import {
  PurchaseError,
  validateCouponForProgram,
} from "@/lib/elearning/purchase-service";

export async function POST(request) {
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
    const result = await validateCouponForProgram({
      programSlug: body?.programSlug,
      couponCode: body?.couponCode,
    });

    return NextResponse.json({
      success: result.valid,
      message: result.message,
      pricing: result.pricing,
    });
  } catch (error) {
    if (error instanceof PurchaseError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.status }
      );
    }
    console.error("[api/coupons/validate] failed:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memvalidasi kupon." },
      { status: 500 }
    );
  }
}
