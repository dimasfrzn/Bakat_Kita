import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { applyCareerAiDraft } from "@/lib/admin/career-service";

export async function POST(request) {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  try {
    const body = await request.json().catch(() => ({}));
    const result = await applyCareerAiDraft({
      actorId: auth.user.userId,
      draftId: body?.draftId,
      expectedVersion: body?.expectedVersion,
      acknowledgeStale: Boolean(body?.acknowledgeStale),
    });

    if (!result.ok) {
      return NextResponse.json(
        {
          success: false,
          ...(result.code ? { code: result.code } : {}),
          message: result.message,
        },
        { status: result.status || 400 }
      );
    }
    return NextResponse.json({
      success: true,
      message: `Konfigurasi berhasil diterapkan (RIASEC v${result.riasecVersion}, ${result.skillCount} skill, ${result.insertedQuestionsCount} soal baru).`,
      ...result,
    });
  } catch (err) {
    console.error("[api.admin.career.ai.apply.POST]", err?.message || err);
    return NextResponse.json(
      { success: false, message: "Gagal menerapkan konfigurasi draft ke database." },
      { status: 500 }
    );
  }
}
