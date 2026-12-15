import { NextResponse } from "next/server";
import { mentoringErrorResponse } from "@/lib/mentoring/mentoring-api-utils";
import {
  listMentoringCategories,
  listVerifiedMentoringMentors,
} from "@/lib/mentoring/mentoring-config-service";

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const categoryCode = searchParams.get("categoryCode");
    const [categories, mentors] = await Promise.all([
      listMentoringCategories({ activeOnly: true }),
      listVerifiedMentoringMentors({ categoryCode }),
    ]);
    return NextResponse.json({ success: true, categories, mentors });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal memuat katalog mentoring.");
  }
}
