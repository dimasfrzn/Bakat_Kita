import { NextResponse } from "next/server";
import { requireMentor } from "@/lib/auth/require-mentor";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import {
  getMentorMentoringSettings,
  listMentoringCategories,
  upsertMentorMentoringSettings,
} from "@/lib/mentoring/mentoring-config-service";

export async function GET() {
  const auth = await requireMentor();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  try {
    const [settings, categories] = await Promise.all([
      getMentorMentoringSettings(auth.user.userId),
      listMentoringCategories({ activeOnly: true }),
    ]);
    return NextResponse.json({ success: true, settings, categories });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal memuat pengaturan mentoring.");
  }
}

export async function PUT(request) {
  const auth = await requireMentor();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const settings = await upsertMentorMentoringSettings(auth.user.userId, parsed.body);
    return NextResponse.json({ success: true, settings });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal menyimpan pengaturan mentoring.");
  }
}
