import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import { rescheduleBookingByAdmin } from "@/lib/mentoring/mentoring-admin-service";

export async function POST(request, context) {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const { bookingId } = await context.params;
    const result = await rescheduleBookingByAdmin({
      bookingId,
      adminUserId: auth.user.userId,
      newDateWib: parsed.body?.newDateWib,
      newStartTimeWib: parsed.body?.newStartTimeWib,
      notes: parsed.body?.notes,
    });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal menjadwalkan ulang booking mentoring.");
  }
}
