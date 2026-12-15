import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import { cancelBookingByUser } from "@/lib/mentoring/mentoring-booking-service";

export async function POST(request, context) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const { bookingId } = await context.params;
    const result = await cancelBookingByUser({
      bookingId,
      userId: auth.user.userId,
      reason: parsed.body?.reason,
    });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal membatalkan sesi mentoring.");
  }
}
