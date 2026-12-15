import { NextResponse } from "next/server";
import { mentoringErrorResponse } from "@/lib/mentoring/mentoring-api-utils";
import { getMentorAvailableSlots } from "@/lib/mentoring/mentoring-availability-service";

export async function GET(request, context) {
  try {
    const { mentorId } = await context.params;
    const { searchParams } = new URL(request.url);
    const dateWib = searchParams.get("date");
    const categoryCode = searchParams.get("categoryCode");
    const data = await getMentorAvailableSlots({
      mentorUserId: mentorId,
      dateWib,
      categoryCode,
    });
    return NextResponse.json({ success: true, ...data });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal memuat slot mentoring.");
  }
}
