import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import {
  createProgramOrder,
  listUserOrders,
  PurchaseError,
  toOwnedPurchaseDto,
} from "@/lib/elearning/purchase-service";

export async function GET() {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, { status: auth.status });
  }
  if (auth.user.role !== "USER") {
    return NextResponse.json(
      { success: false, message: "Daftar order program hanya tersedia untuk akun peserta." },
      { status: 403 }
    );
  }

  try {
    const orders = await listUserOrders(auth.user.userId);
    const purchases = orders
      .filter((order) => order.status === "PAID")
      .map(toOwnedPurchaseDto);
    return NextResponse.json({ success: true, orders, purchases });
  } catch (error) {
    console.error("[api/orders GET] failed:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil daftar order." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, { status: auth.status });
  }
  if (auth.user.role !== "USER") {
    return NextResponse.json(
      { success: false, message: "Pembelian program hanya tersedia untuk akun peserta." },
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
    const order = await createProgramOrder({
      userId: auth.user.userId,
      programSlug: body?.programSlug,
      couponCode: body?.couponCode,
      paymentMethod: body?.paymentMethod,
      bankCode: body?.bankCode,
    });

    return NextResponse.json({ success: true, order }, { status: 201 });
  } catch (error) {
    if (error instanceof PurchaseError) {
      return NextResponse.json(
        {
          success: false,
          ...(error.code ? { code: error.code } : {}),
          message: error.message,
        },
        { status: error.status }
      );
    }
    console.error("[api/orders POST] failed:", error);
    return NextResponse.json(
      { success: false, message: "Gagal membuat order." },
      { status: 500 }
    );
  }
}
