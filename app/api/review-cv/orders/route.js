import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { createCvReviewOrder } from "@/lib/review-cv/cv-subscription-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function POST(request) {
  const auth = await requireUser();
  if (!auth.user) return respond(auth.error, auth.status);
  if (auth.user.role !== "USER") {
    return respond({ success: false, message: "Langganan Review CV AI hanya tersedia untuk peserta." }, 403);
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Body request tidak valid." }, 400);
  }

  try {
    const result = await createCvReviewOrder({
      userId: auth.user.userId,
      planId: body?.planId,
      paymentMethod: body?.paymentMethod,
      bankCode: body?.bankCode,
    });
    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, data: result.order }, 201);
  } catch (error) {
    console.error("[review-cv.order-create] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Order Review CV AI belum dapat dibuat." }, 500);
  }
}
