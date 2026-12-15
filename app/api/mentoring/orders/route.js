import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import { createMentoringOrderAndBooking } from "@/lib/mentoring/mentoring-payment-service";

export async function POST(request) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const result = await createMentoringOrderAndBooking({
      userId: auth.user.userId,
      categoryCode: parsed.body?.categoryCode,
      mentorUserId: parsed.body?.mentorUserId,
      dateWib: parsed.body?.dateWib,
      startTimeWib: parsed.body?.startTimeWib,
      paymentMethod: parsed.body?.paymentMethod,
      bankCode: parsed.body?.bankCode,
      topicSummary: parsed.body?.topicSummary,
      contextType: parsed.body?.contextType,
      contextRefId: parsed.body?.contextRefId,
    });
    return NextResponse.json({ success: true, ...result }, { status: 201 });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal membuat order mentoring.");
  }
}
