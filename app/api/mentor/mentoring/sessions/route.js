import { NextResponse } from "next/server";
import { requireMentor } from "@/lib/auth/require-mentor";
import { mentoringErrorResponse } from "@/lib/mentoring/mentoring-api-utils";
import { listMentorMentoringBookings } from "@/lib/mentoring/mentoring-booking-service";

export async function GET() {
  const auth = await requireMentor();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  try {
    const bookings = await listMentorMentoringBookings(auth.user.userId);
    return NextResponse.json({ success: true, bookings });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal memuat sesi mentoring mentor.");
  }
}
