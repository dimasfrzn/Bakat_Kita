import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { getUserCvReviewStatus, listCvReviewPlans } from "@/lib/review-cv/cv-subscription-service";
import { isPaymentSimulationEnabled } from "@/lib/payments/payment-security";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET() {
  const auth = await requireUser();
  if (!auth.user) return respond(auth.error, auth.status);

  try {
    const [plans, status] = await Promise.all([
      listCvReviewPlans(),
      getUserCvReviewStatus(auth.user.userId),
    ]);
    return respond({
      success: true,
      data: {
        plans,
        ...status,
        simulationEnabled: isPaymentSimulationEnabled(),
      },
    });
  } catch (error) {
    console.error("[review-cv.status] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Status layanan Review CV AI belum dapat dimuat." }, 500);
  }
}
