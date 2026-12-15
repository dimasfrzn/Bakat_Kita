import { NextResponse } from "next/server";
import { requireMentor } from "@/lib/auth/require-mentor";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import { upsertMentorSessionNotes } from "@/lib/mentoring/mentoring-booking-service";

export async function PUT(request, context) {
  const auth = await requireMentor();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const { bookingId } = await context.params;
    const result = await upsertMentorSessionNotes({
      bookingId,
      mentorUserId: auth.user.userId,
      sessionSummary: parsed.body?.sessionSummary,
      actionItems: parsed.body?.actionItems,
      mentorPrivateNote: parsed.body?.mentorPrivateNote,
      publishToUser: parsed.body?.publishToUser !== false,
    });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal menyimpan catatan sesi.");
  }
}
