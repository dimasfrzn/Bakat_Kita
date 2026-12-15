import { NextResponse } from "next/server";
import { requireMentor } from "@/lib/auth/require-mentor";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import {
  deleteMentorAvailabilityOverride,
  getMentorAvailabilityConfig,
  replaceMentorWeeklyAvailability,
  upsertMentorAvailabilityOverride,
} from "@/lib/mentoring/mentoring-availability-service";

export async function GET() {
  const auth = await requireMentor();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  try {
    const availability = await getMentorAvailabilityConfig(auth.user.userId);
    return NextResponse.json({ success: true, availability });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal memuat jadwal ketersediaan.");
  }
}

export async function PUT(request) {
  const auth = await requireMentor();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const action = String(parsed.body?.action || "REPLACE_WEEKLY").toUpperCase();
    let availability;
    if (action === "UPSERT_OVERRIDE") {
      availability = await upsertMentorAvailabilityOverride(auth.user.userId, parsed.body);
    } else if (action === "DELETE_OVERRIDE") {
      availability = await deleteMentorAvailabilityOverride(
        auth.user.userId,
        parsed.body?.overrideDateWib
      );
    } else if (action === "REPLACE_WEEKLY") {
      if (!Array.isArray(parsed.body?.weeklyAvailability)) {
        return NextResponse.json(
          {
            success: false,
            code: "INVALID_WEEKLY_AVAILABILITY",
            message: "weeklyAvailability wajib berupa array.",
          },
          { status: 400 }
        );
      }
      availability = await replaceMentorWeeklyAvailability(
        auth.user.userId,
        parsed.body.weeklyAvailability
      );
    } else {
      return NextResponse.json(
        {
          success: false,
          code: "INVALID_ACTION",
          message: `Aksi ketersediaan tidak dikenal: ${action}`,
        },
        { status: 400 }
      );
    }
    return NextResponse.json({ success: true, availability });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal menyimpan jadwal ketersediaan.");
  }
}
