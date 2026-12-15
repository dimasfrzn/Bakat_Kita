import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { mentoringErrorResponse } from "@/lib/mentoring/mentoring-api-utils";
import { listMentoringCategories } from "@/lib/mentoring/mentoring-config-service";
import {
  listAdminMentoringOverview,
  syncEligibleMentoringPayouts,
} from "@/lib/mentoring/mentoring-admin-service";

export async function GET() {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  try {
    await syncEligibleMentoringPayouts();
    const [categories, overview] = await Promise.all([
      listMentoringCategories({ activeOnly: false }),
      listAdminMentoringOverview(),
    ]);
    return NextResponse.json({ success: true, categories, ...overview });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal memuat overview mentoring admin.");
  }
}
