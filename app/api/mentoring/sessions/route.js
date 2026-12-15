import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { mentoringErrorResponse } from "@/lib/mentoring/mentoring-api-utils";
import { listUserMentoringBookings } from "@/lib/mentoring/mentoring-booking-service";

export async function GET() {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  try {
    const bookings = await listUserMentoringBookings(auth.user.userId);
    return NextResponse.json({ success: true, bookings });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal memuat daftar sesi mentoring.");
  }
}
