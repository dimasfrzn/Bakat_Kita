import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import { updateMentoringCategory } from "@/lib/mentoring/mentoring-admin-service";

export async function PATCH(request, context) {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const { categoryId } = await context.params;
    const category = await updateMentoringCategory({
      adminUserId: auth.user.userId,
      categoryId,
      priceIdr: parsed.body?.priceIdr,
      mentorFeeIdr: parsed.body?.mentorFeeIdr,
      platformFeeIdr: parsed.body?.platformFeeIdr,
      isActive: parsed.body?.isActive,
    });
    return NextResponse.json({ success: true, category });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal memperbarui kategori mentoring.");
  }
}
