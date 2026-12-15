import { NextResponse } from "next/server";
import { requireMentor } from "@/lib/auth/require-mentor";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import { openMentoringDispute } from "@/lib/mentoring/mentoring-booking-service";

export async function POST(request, context) {
  const auth = await requireMentor();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const { bookingId } = await context.params;
    const result = await openMentoringDispute({
      bookingId,
      actorUserId: auth.user.userId,
      actorRole: "MENTOR",
      reasonCode: parsed.body?.reasonCode,
      description: parsed.body?.description,
    });
    return NextResponse.json({ success: true, ...result }, { status: 201 });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal membuka dispute mentor.");
  }
}
