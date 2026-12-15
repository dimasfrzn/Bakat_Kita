import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { mentoringErrorResponse } from "@/lib/mentoring/mentoring-api-utils";
import { getMentoringOrderStatus } from "@/lib/mentoring/mentoring-payment-service";

export async function GET(_request, context) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  try {
    const { orderId } = await context.params;
    const result = await getMentoringOrderStatus({
      orderId,
      userId: auth.user.userId,
    });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal memuat status order mentoring.");
  }
}
