import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import { openMentoringDispute } from "@/lib/mentoring/mentoring-booking-service";

export async function POST(request, context) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const { bookingId } = await context.params;
    const result = await openMentoringDispute({
      bookingId,
      actorUserId: auth.user.userId,
      actorRole: "USER",
      reasonCode: parsed.body?.reasonCode,
      description: parsed.body?.description,
    });
    return NextResponse.json({ success: true, ...result }, { status: 201 });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal membuka dispute mentoring.");
  }
}
