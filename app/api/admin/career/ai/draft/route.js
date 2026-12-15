import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  discardCareerAiDraft,
  getCareerAiDraft,
  saveCareerAiDraft,
} from "@/lib/admin/career-service";

export async function GET(request) {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  try {
    const { searchParams } = new URL(request.url);
    const careerPathId = searchParams.get("careerPathId");
    const result = await getCareerAiDraft(careerPathId);
    if (!result.ok) {
      return NextResponse.json({ success: false, message: result.message }, { status: result.status });
    }
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    console.error("[api.admin.career.ai.draft.GET]", err);
    return NextResponse.json({ success: false, message: "Gagal memuat draft AI." }, { status: 500 });
  }
}

export async function PATCH(request) {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  try {
    const body = await request.json().catch(() => ({}));
    const result = await saveCareerAiDraft({
      actorId: auth.user.userId,
      careerPathId: body.careerPathId,
      draftId: body.draftId || null,
      expectedVersion: body.expectedVersion || null,
      riasecDraft: body.riasecDraft,
      skillsDraft: body.skillsDraft,
      questionsDraft: body.questionsDraft,
      refreshReference: Boolean(body.refreshReference),
    });
    if (!result.ok) {
      return NextResponse.json({ success: false, message: result.message }, { status: result.status });
    }
    return NextResponse.json({ success: true, ...result });
  } catch (err) {
    console.error("[api.admin.career.ai.draft.PATCH]", err);
    return NextResponse.json({ success: false, message: "Gagal menyimpan draft AI." }, { status: 500 });
  }
}

export async function DELETE(request) {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  try {
    const { searchParams } = new URL(request.url);
    const draftId = searchParams.get("draftId");
    const result = await discardCareerAiDraft({ actorId: auth.user.userId, draftId });
    if (!result.ok) {
      return NextResponse.json({ success: false, message: result.message }, { status: result.status });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[api.admin.career.ai.draft.DELETE]", err);
    return NextResponse.json({ success: false, message: "Gagal membuang draft AI." }, { status: 500 });
  }
}
