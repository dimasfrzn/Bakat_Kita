import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import {
  computeCareerDiscoveryOutcome,
  EXPECTED_QUESTIONS,
  validateAnswerDistribution,
} from "@/lib/career-discovery/riasec";
import {
  checkRateLimit,
  extractTrustedClientIp,
  rateLimitErrorResponse,
} from "@/lib/security/rate-limit";

export async function POST(request) {
  const rate = await checkRateLimit({
    scope: "guest_discovery",
    identifier: extractTrustedClientIp(request),
    limit: 10,
    windowSeconds: 600,
  });
  if (!rate.allowed) return rateLimitErrorResponse(rate);

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Body request tidak valid." },
      { status: 400 }
    );
  }

  const rawAnswers = body?.answers;
  if (!Array.isArray(rawAnswers) || rawAnswers.length !== EXPECTED_QUESTIONS) {
    return NextResponse.json(
      {
        success: false,
        message: "Semua 36 pertanyaan harus dijawab sebelum menyelesaikan asesmen.",
      },
      { status: 400 }
    );
  }

  const answerMap = new Map();
  for (const item of rawAnswers) {
    const qId = String(item?.questionId || "");
    const value = Number(item?.value);
    if (!/^[1-9]\d*$/.test(qId) || !Number.isInteger(value) || value < 1 || value > 5 || answerMap.has(qId)) {
      return NextResponse.json(
        { success: false, message: "Format jawaban tidak valid atau terdapat duplikasi." },
        { status: 400 }
      );
    }
    answerMap.set(qId, value);
  }

  try {
    const [activeQuestions] = await pool.execute(
      "SELECT id, dimension FROM discovery_questions WHERE is_active = 1 ORDER BY id ASC"
    );
    if (activeQuestions.length !== EXPECTED_QUESTIONS) {
      return NextResponse.json(
        { success: false, message: "Konfigurasi pertanyaan Career Discovery belum valid." },
        { status: 500 }
      );
    }

    const validatedAnswers = [];
    for (const q of activeQuestions) {
      const value = answerMap.get(String(q.id));
      if (value === undefined) {
        return NextResponse.json(
          { success: false, message: "Semua 36 pertanyaan aktif harus dijawab." },
          { status: 400 }
        );
      }
      validatedAnswers.push({
        question_id: q.id,
        dimension: q.dimension,
        value,
      });
    }

    const dist = validateAnswerDistribution(validatedAnswers);
    if (!dist.valid) {
      return NextResponse.json(
        { success: false, message: dist.message },
        { status: dist.status }
      );
    }

    const outcome = await computeCareerDiscoveryOutcome(pool, validatedAnswers);
    if (outcome.errorStatus) {
      return NextResponse.json(
        { success: false, message: outcome.errorMessage },
        { status: outcome.errorStatus }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Career Discovery berhasil diselesaikan.",
      data: {
        attemptId: null,
        isGuest: true,
        scores: outcome.scores,
        recommendations: outcome.recommendations.map((rec, index) => ({
          rank: index + 1,
          careerPathId: rec.careerPathId,
          careerPathName: rec.careerPathName,
          careerPathDescription: rec.careerPathDescription,
          slug: rec.slug,
          profileVersion: rec.profileVersion,
          correlation: Number(rec.correlation.toFixed(4)),
          matchPercent: Number(rec.matchPercent.toFixed(2)),
        })),
        suggestedSkills: outcome.suggestedSkills,
        recommendedPrograms: outcome.recommendedPrograms,
      },
    });
  } catch (error) {
    console.error("Guest Career Discovery error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Terjadi kesalahan saat menghitung hasil Career Discovery.",
      },
      { status: 500 }
    );
  }
}
