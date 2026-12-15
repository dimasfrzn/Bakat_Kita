import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { isPaymentSimulationEnabled } from "@/lib/payments/payment-security";
import { completeCvReviewOrderPayment } from "@/lib/review-cv/cv-subscription-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function POST(request) {
  if (!isPaymentSimulationEnabled()) {
    return respond(
      { success: false, message: "Simulasi pembayaran tidak diaktifkan pada konfigurasi server saat ini." },
      403
    );
  }

  const auth = await requireUser();
  if (!auth.user) return respond(auth.error, auth.status);
  if (auth.user.role !== "USER") {
    return respond(
      { success: false, message: "Hanya akun peserta yang dapat mensimulasikan pembayaran." },
      403
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Body request tidak valid." }, 400);
  }

  try {
    const result = await completeCvReviewOrderPayment({
      orderCode: body?.orderCode,
      actorUserId: auth.user.userId,
      amountIdr: body?.amountIdr,
    });
    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, message: "Pembayaran berhasil disimulasikan.", data: result });
  } catch (error) {
    console.error("[review-cv.payment-simulate] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Simulasi pembayaran gagal diproses." }, 500);
  }
}
