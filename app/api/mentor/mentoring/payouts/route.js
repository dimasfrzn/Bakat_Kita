import { NextResponse } from "next/server";
import { requireMentor } from "@/lib/auth/require-mentor";
import { mentoringErrorResponse } from "@/lib/mentoring/mentoring-api-utils";
import { getMentorPayoutSummary } from "@/lib/mentoring/mentoring-booking-service";

export async function GET() {
  const auth = await requireMentor();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  try {
    const data = await getMentorPayoutSummary(auth.user.userId);
    return NextResponse.json({ success: true, ...data });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal memuat ringkasan kompensasi mentoring.");
  }
}
