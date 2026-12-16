import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { generateSkillQuestionsWithAi } from "@/lib/admin/career-ai-service";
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
    scope: "admin_career_ai_questions",
    identifier: `${auth.user.userId}:${extractTrustedClientIp(request)}`,
    limit: 30,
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
    if (typeof body?.skillName !== "string" || body.skillName.trim().length < 2 || body.skillName.length > 160) {
      return NextResponse.json({ success: false, message: "Nama skill tidak valid (2–160 karakter)." }, { status: 400 });
    }

    const result = await generateSkillQuestionsWithAi({
      careerPathId,
      skillName: body.skillName,
      skillType: body?.skillType === "SUPPORT" ? "SUPPORT" : "CORE",
      targetLevel: body?.targetLevel || 4,
      count: body?.count || 5,
    });

    if (!result.ok) {
      return NextResponse.json({ success: false, message: result.message }, { status: result.status || 400 });
    }
    return NextResponse.json({ success: true, questions: result.questions });
  } catch (err) {
    const message =
      err instanceof Error && err.message && err.message.length <= 240
        ? err.message
        : "Gagal menghasilkan soal dari AI.";
    console.error("[api.admin.career.ai.questions.POST]", err?.code || err?.name || "Error", err?.message || "");
    return NextResponse.json(
      { success: false, message },
      { status: 500 }
    );
  }
}
