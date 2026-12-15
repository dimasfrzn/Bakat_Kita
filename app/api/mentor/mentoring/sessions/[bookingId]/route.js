import { NextResponse } from "next/server";
import { requireMentor } from "@/lib/auth/require-mentor";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import {
  checkInMentorSession,
  completeMentorSession,
  markNoShowUserByMentor,
  setMentorMeetingUrl,
  startMentorSession,
} from "@/lib/mentoring/mentoring-booking-service";

export async function PATCH(request, context) {
  const auth = await requireMentor();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const { bookingId } = await context.params;
    const action = String(parsed.body?.action || "").trim().toUpperCase();
    const mid = auth.user.userId;

    let result;
    if (action === "SET_MEETING_URL") {
      result = await setMentorMeetingUrl({
        bookingId,
        mentorUserId: mid,
        meetingUrl: parsed.body?.meetingUrl,
      });
    } else if (action === "CHECK_IN") {
      result = await checkInMentorSession({ bookingId, mentorUserId: mid });
    } else if (action === "START_SESSION") {
      result = await startMentorSession({ bookingId, mentorUserId: mid });
    } else if (action === "COMPLETE_SESSION") {
      result = await completeMentorSession({ bookingId, mentorUserId: mid });
    } else if (action === "MARK_NO_SHOW_USER") {
      result = await markNoShowUserByMentor({ bookingId, mentorUserId: mid });
    } else {
      return NextResponse.json(
        { success: false, message: "Aksi mentor tidak valid atau tidak diizinkan." },
        { status: 400 }
      );
    }

    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal memperbarui sesi mentoring.");
  }
}
