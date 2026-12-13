import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { getUserOrderByCode } from "@/lib/elearning/purchase-service";

export async function GET(_request, { params }) {
  const auth = await requireUser();
  if (!auth.user) {
    return NextResponse.json(auth.error, { status: auth.status });
  }

  const { orderCode } = await params;

  try {
    const order = await getUserOrderByCode(auth.user.userId, orderCode);
    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, order });
  } catch (error) {
    console.error("[api/orders/[orderCode] GET] failed:", error);
    return NextResponse.json(
      { success: false, message: "Gagal mengambil detail order." },
      { status: 500 }
    );
  }
}
