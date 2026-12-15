import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { mentoringErrorResponse } from "@/lib/mentoring/mentoring-api-utils";
import { getUserMentoringBookingDetail } from "@/lib/mentoring/mentoring-booking-service";

export async function GET(_request, context) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  try {
    const { bookingId } = await context.params;
    const booking = await getUserMentoringBookingDetail({
      bookingId,
      userId: auth.user.userId,
    });
    return NextResponse.json({ success: true, booking });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal memuat detail sesi mentoring.");
  }
}
