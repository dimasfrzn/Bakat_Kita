import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireUser } from "@/lib/auth/require-user";
import {
  computeCareerDiscoveryOutcome,
  validateAnswerDistribution,
} from "@/lib/career-discovery/riasec";
import { recordUserActivity } from "@/lib/activity/log-activity";

export async function POST(request, { params }) {
  const auth = await requireUser();

  if (!auth.user) {
    return NextResponse.json(auth.error, {
      status: auth.status,
    });
  }

  const { attemptId } = await params;

  if (
    typeof attemptId !== "string" ||
    !/^[1-9]\d*$/.test(attemptId)
  ) {
    return NextResponse.json(
      {
        success: false,
        message: "ID attempt tidak valid.",
      },
      { status: 400 }
    );
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [attempts] = await connection.execute(
      `SELECT
         id,
         status,
         score_r,
         score_i,
         score_a,
         score_s,
         score_e,
         score_c
       FROM discovery_attempts
       WHERE id = ? AND user_id = ?
       FOR UPDATE`,
      [attemptId, auth.user.userId]
    );

    if (attempts.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          message: "Attempt tidak ditemukan.",
        },
        { status: 404 }
      );
    }

    const attempt = attempts[0];

    // Jika sudah selesai, kembalikan hasil yang tersimpan.
    if (attempt.status === "COMPLETED") {
      const [savedRecommendations] = await connection.execute(
        `SELECT
           dr.rank_no AS recommendationRank,
           dr.career_path_id AS careerPathId,
           cp.slug,
           cp.name AS careerPathName,
           cp.description AS careerPathDescription,
           dr.profile_version AS profileVersion,
           dr.correlation AS correlation,
           dr.match_percent AS matchPercent
         FROM discovery_recommendations dr
         JOIN career_paths cp
           ON cp.id = dr.career_path_id
         WHERE dr.attempt_id = ?
         ORDER BY dr.rank_no ASC`,
        [attemptId]
      );

      let suggestedSkills = [];
      let recommendedPrograms = [];
      const topCareerPathId = savedRecommendations[0]?.careerPathId;
      if (topCareerPathId) {
        const [skillRows] = await connection.execute(
          `SELECT s.id, s.name, ps.skill_type AS skillType
           FROM path_skills ps
           JOIN skills s ON s.id = ps.skill_id
           WHERE ps.career_path_id = ?
           ORDER BY CASE ps.skill_type WHEN 'CORE' THEN 0 ELSE 1 END, s.id ASC`,
          [topCareerPathId]
        );
        suggestedSkills = skillRows.map((r) => ({ id: String(r.id), name: r.name, skillType: r.skillType }));

        const [progRows] = await connection.execute(
          `SELECT id, slug, title
           FROM programs
           WHERE career_path_id = ? AND is_active = 1
           ORDER BY id ASC`,
          [topCareerPathId]
        );
        recommendedPrograms = progRows.map((p) => ({ id: String(p.id), slug: p.slug, title: p.title }));
      }

      await connection.commit();

      return NextResponse.json({
        success: true,
        message: "Career Discovery sudah selesai sebelumnya.",
        data: {
          attemptId: String(attemptId),
          scores: {
            R: attempt.score_r,
            I: attempt.score_i,
            A: attempt.score_a,
            S: attempt.score_s,
            E: attempt.score_e,
            C: attempt.score_c,
          },
          recommendations: savedRecommendations,
          suggestedSkills,
          recommendedPrograms,
        },
      });
    }

    if (attempt.status !== "IN_PROGRESS") {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          message: "Attempt tidak dapat diselesaikan dengan status saat ini.",
        },
        { status: 409 }
      );
    }

    // Ambil jawaban untuk pertanyaan yang masih aktif.
    const [answers] = await connection.execute(
      `SELECT
         da.question_id,
         da.value,
         dq.dimension
       FROM discovery_answers da
       JOIN discovery_questions dq
         ON dq.id = da.question_id
       WHERE da.attempt_id = ?
         AND dq.is_active = 1
       ORDER BY da.question_id ASC`,
      [attemptId]
    );

    const dist = validateAnswerDistribution(answers);
    if (!dist.valid) {
      await connection.rollback();
      return NextResponse.json(
        { success: false, message: dist.message },
        { status: dist.status }
      );
    }

    const outcome = await computeCareerDiscoveryOutcome(connection, answers);
    if (outcome.errorStatus) {
      await connection.rollback();
      return NextResponse.json(
        { success: false, message: outcome.errorMessage },
        { status: outcome.errorStatus }
      );
    }

    const { scores, recommendations, suggestedSkills, recommendedPrograms } = outcome;

    // Simpan rekomendasi dengan peringkat 1–3.
    for (const [index, recommendation] of recommendations.entries()) {
      await connection.execute(
        `INSERT INTO discovery_recommendations
          (
            attempt_id,
            rank_no,
            profile_version,
            career_path_id,
            correlation,
            match_percent
          )
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          attemptId,
          index + 1,
          recommendation.profileVersion,
          recommendation.careerPathId,
          recommendation.correlation.toFixed(4),
          recommendation.matchPercent.toFixed(2),
        ]
      );
    }

    // Selesaikan attempt dan simpan skor.
    const [updateResult] = await connection.execute(
      `UPDATE discovery_attempts
       SET status = 'COMPLETED',
           score_r = ?,
           score_i = ?,
           score_a = ?,
           score_s = ?,
           score_e = ?,
           score_c = ?,
           completed_at = UTC_TIMESTAMP()
       WHERE id = ?
         AND user_id = ?
         AND status = 'IN_PROGRESS'`,
      [
        scores.R,
        scores.I,
        scores.A,
        scores.S,
        scores.E,
        scores.C,
        attemptId,
        auth.user.userId,
      ]
    );

    if (updateResult.affectedRows !== 1) {
      throw new Error("Gagal memperbarui status attempt.");
    }

    await connection.commit();

    await recordUserActivity({
      userId: auth.user.userId,
      activityType: "CAREER_DISCOVERY_COMPLETED",
      title: "Mengikuti Career Discovery",
      detail: "Menyelesaikan assessment minat karier (RIASEC)",
      targetType: "DISCOVERY_ATTEMPT",
      targetId: attemptId,
      dedupeKey: `discovery_completed:${attemptId}`,
      dedupeWindowSeconds: 0,
    });

    return NextResponse.json({
      success: true,
      message: "Career Discovery berhasil diselesaikan.",
      data: {
        attemptId: String(attemptId),
        scores,
        recommendations: recommendations.map(
          (recommendation, index) => ({
            rank: index + 1,
            careerPathId: recommendation.careerPathId,
            careerPathName: recommendation.careerPathName,
            careerPathDescription: recommendation.careerPathDescription,
            slug: recommendation.slug,
            profileVersion: recommendation.profileVersion,
            correlation: Number(
              recommendation.correlation.toFixed(4)
            ),
            matchPercent: Number(
              recommendation.matchPercent.toFixed(2)
            ),
          })
        ),
        suggestedSkills,
        recommendedPrograms,
      },
    });
  } catch (error) {
    await connection.rollback().catch(() => {});

    console.error("Complete Career Discovery error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          "Terjadi kesalahan saat menghitung hasil Career Discovery.",
      },
      { status: 500 }
    );
  } finally {
    connection.release();
  }
}
