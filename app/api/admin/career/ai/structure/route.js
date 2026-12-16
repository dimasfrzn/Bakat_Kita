import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { generateCareerStructureWithAi } from "@/lib/admin/career-ai-service";
import { saveCareerAiDraft } from "@/lib/admin/career-service";
import {
  checkRateLimit,
  extractTrustedClientIp,
  rateLimitErrorResponse,
} from "@/lib/security/rate-limit";

export const maxDuration = 60;

export async function POST(request) {
  const auth = await requireAdmin();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status });

  const rate = await checkRateLimit({
    scope: "admin_career_ai_structure",
    identifier: `${auth.user.userId}:${extractTrustedClientIp(request)}`,
    limit: 10,
    windowSeconds: 3600,
  });
  if (!rate.allowed) return rateLimitErrorResponse(rate);

  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ success: false, message: "Format payload tidak valid." }, { status: 400 });
    }
    const careerPathId = Number(body?.careerPathId);
    if (!Number.isSafeInteger(careerPathId) || careerPathId <= 0) {
      return NextResponse.json({ success: false, message: "ID bidang tidak valid." }, { status: 400 });
    }

    const gen = await generateCareerStructureWithAi(careerPathId);
    if (!gen.ok) {
      return NextResponse.json({ success: false, message: gen.message }, { status: gen.status || 400 });
    }

    const saved = await saveCareerAiDraft({
      actorId: auth.user.userId,
      careerPathId,
      draftId: body?.draftId || null,
      expectedVersion: body?.expectedVersion || null,
      riasecDraft: gen.riasec,
      skillsDraft: gen.targetSkills,
      questionsDraft: body?.preserveQuestions ? undefined : {},
      sourceProgramSnapshots: gen.sourceProgramSnapshots,
      sourceFingerprint: gen.sourceFingerprint,
    });
    if (!saved.ok) {
      return NextResponse.json({ success: false, message: saved.message }, { status: saved.status });
    }

    return NextResponse.json({
      success: true,
      draftId: saved.draftId,
      draftVersion: saved.draftVersion,
      riasecDraft: gen.riasec,
      skillsDraft: gen.targetSkills,
      sourceProgramSnapshots: gen.sourceProgramSnapshots,
      sourceFingerprint: gen.sourceFingerprint,
    });
  } catch (err) {
    console.error("[api.admin.career.ai.structure.POST]", err?.code || err?.name || "Error");
    return NextResponse.json(
      { success: false, message: "Gagal menghasilkan struktur bidang dari AI." },
      { status: 500 }
    );
  }
}
