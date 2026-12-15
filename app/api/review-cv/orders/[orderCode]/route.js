import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { getCvReviewOrderByCode } from "@/lib/review-cv/cv-subscription-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(_request, { params }) {
  const auth = await requireUser();
  if (!auth.user) return respond(auth.error, auth.status);

  const { orderCode } = await params;
  try {
    const order = await getCvReviewOrderByCode(auth.user.userId, orderCode);
    if (!order) return respond({ success: false, message: "Order tidak ditemukan." }, 404);
    return respond({ success: true, data: order });
  } catch (error) {
    console.error("[review-cv.order-detail] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Detail order belum dapat dimuat." }, 500);
  }
}
