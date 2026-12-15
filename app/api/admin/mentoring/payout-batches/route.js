import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import {
  createPayoutBatch,
  syncEligibleMentoringPayouts,
} from "@/lib/mentoring/mentoring-admin-service";

export async function POST(request) {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    await syncEligibleMentoringPayouts();
    const result = await createPayoutBatch({
      adminUserId: auth.user.userId,
      mentorUserId: parsed.body?.mentorUserId,
      bookingIds: parsed.body?.bookingIds,
      notes: parsed.body?.notes,
    });
    return NextResponse.json({ success: true, ...result }, { status: 201 });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal membuat batch payout mentor.");
  }
}
