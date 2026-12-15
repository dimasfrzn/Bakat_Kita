import { NextResponse } from "next/server";
import { requireMentor } from "@/lib/auth/require-mentor";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import { reportMentorUnavailable } from "@/lib/mentoring/mentoring-booking-service";

export async function POST(request, context) {
  const auth = await requireMentor();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const { bookingId } = await context.params;
    const result = await reportMentorUnavailable({
      bookingId,
      mentorUserId: auth.user.userId,
      reason: parsed.body?.reason,
    });
    return NextResponse.json({ success: true, ...result }, { status: 201 });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal mengirim laporan berhalangan.");
  }
}
