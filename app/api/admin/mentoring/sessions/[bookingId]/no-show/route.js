import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { mentoringErrorResponse, parseJsonBody } from "@/lib/mentoring/mentoring-api-utils";
import { markNoShowByAdmin } from "@/lib/mentoring/mentoring-admin-service";

export async function POST(request, context) {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;

  try {
    const { bookingId } = await context.params;
    const result = await markNoShowByAdmin({
      bookingId,
      adminUserId: auth.user.userId,
      outcome: parsed.body?.outcome,
      notes: parsed.body?.notes,
    });
    return NextResponse.json({ success: true, ...result });
  } catch (error) {
    return mentoringErrorResponse(error, "Gagal menetapkan status no-show.");
  }
}
