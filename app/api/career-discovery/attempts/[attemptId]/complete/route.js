import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireUser } from "@/lib/auth/require-user";

const DIMENSIONS = ["R", "I", "A", "S", "E", "C"];
const EXPECTED_QUESTIONS = 36;
const QUESTIONS_PER_DIMENSION = 6;

function calculatePearson(userScores, profile) {
  const userMean =
    userScores.reduce((sum, value) => sum + value, 0) /
    userScores.length;

  const profileMean =
    profile.reduce((sum, value) => sum + value, 0) /
    profile.length;

  let numerator = 0;
  let userVariance = 0;
  let profileVariance = 0;

  for (let i = 0; i < userScores.length; i++) {
    const userDiff = userScores[i] - userMean;
    const profileDiff = profile[i] - profileMean;

    numerator += userDiff * profileDiff;
    userVariance += userDiff ** 2;
    profileVariance += profileDiff ** 2;
  }

  const denominator = Math.sqrt(userVariance * profileVariance);

  if (denominator === 0) {
    return null;
  }

  return numerator / denominator;
}

function calculateRiasecScores(answers) {
  const totals = Object.fromEntries(
    DIMENSIONS.map((dimension) => [dimension, 0])
  );

  const counts = Object.fromEntries(
    DIMENSIONS.map((dimension) => [dimension, 0])
  );

  for (const answer of answers) {
    if (!Object.hasOwn(totals, answer.dimension)) {
      throw new Error("Dimensi pertanyaan tidak valid.");
    }

    const value = Number(answer.value);

    if (!Number.isInteger(value) || value < 1 || value > 5) {
      throw new Error("Nilai jawaban tidak valid.");
    }

    totals[answer.dimension] += value;
    counts[answer.dimension]++;
  }

  for (const dimension of DIMENSIONS) {
    if (counts[dimension] !== QUESTIONS_PER_DIMENSION) {
      throw new Error(
        `Jumlah jawaban dimensi ${dimension} tidak sesuai.`
      );
    }
  }

  return Object.fromEntries(
    DIMENSIONS.map((dimension) => [dimension, totals[dimension]])
  );
}

function validateProfile(profile) {
  return DIMENSIONS.every((dimension) => {
    const value = Number(profile[dimension.toLowerCase()]);

    return Number.isInteger(value) && value >= 1 && value <= 5;
  });
}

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

    // Pastikan seluruh pertanyaan sudah dijawab.
    if (
      answers.length !== EXPECTED_QUESTIONS ||
      answers.some(
        (answer) =>
          answer.value === null ||
          !Number.isInteger(Number(answer.value)) ||
          Number(answer.value) < 1 ||
          Number(answer.value) > 5
      )
    ) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          message:
            "Semua 36 pertanyaan harus dijawab dengan nilai 1–5 sebelum menyelesaikan asesmen.",
        },
        { status: 400 }
      );
    }

    // Pastikan setiap dimensi memiliki tepat 6 jawaban.
    const answerCounts = Object.fromEntries(
      DIMENSIONS.map((dimension) => [dimension, 0])
    );

    for (const answer of answers) {
      if (!Object.hasOwn(answerCounts, answer.dimension)) {
        await connection.rollback();

        return NextResponse.json(
          {
            success: false,
            message: "Ditemukan dimensi pertanyaan yang tidak valid.",
          },
          { status: 400 }
        );
      }

      answerCounts[answer.dimension]++;
    }

    const validDistribution = DIMENSIONS.every(
      (dimension) =>
        answerCounts[dimension] === QUESTIONS_PER_DIMENSION
    );

    if (!validDistribution) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          message: "Setiap dimensi RIASEC harus memiliki 6 jawaban.",
        },
        { status: 400 }
      );
    }

    const scores = calculateRiasecScores(answers);

    // Normalisasi skor 6–30 menjadi 0–1.
    const normalizedScores = DIMENSIONS.map(
      (dimension) => (scores[dimension] - 6) / 24
    );

    // Ambil profil terbaru untuk setiap career path aktif.
    const [profiles] = await connection.execute(
      `SELECT
         cp.id AS career_path_id,
         cp.name AS career_path_name,
         cp.slug AS career_path_slug,
         p.version,
         p.r,
         p.i,
         p.a,
         p.s,
         p.e,
         p.c
       FROM path_riasec_profiles p
       JOIN career_paths cp
         ON cp.id = p.career_path_id
       WHERE p.is_current = 1
         AND cp.is_active = 1
       ORDER BY cp.id ASC`
    );

    // Jangan menghitung rekomendasi menggunakan profil yang rusak.
    if (profiles.some((profile) => !validateProfile(profile))) {
      await connection.rollback();

      console.error(
        "Invalid RIASEC career profile detected.",
        { attemptId }
      );

      return NextResponse.json(
        {
          success: false,
          message: "Terdapat profil RIASEC karier yang tidak valid.",
        },
        { status: 500 }
      );
    }

    // Hitung korelasi Pearson dan persentase kecocokan.
    const recommendations = profiles
      .map((profile, index) => {
        const profileValues = DIMENSIONS.map(
          (dimension) =>
            Number(profile[dimension.toLowerCase()]) / 5
        );

        const correlation = calculatePearson(
          normalizedScores,
          profileValues
        );

        return {
          careerPathId: profile.career_path_id,
          careerPathName: profile.career_path_name,
          slug: profile.career_path_slug,
          profileVersion: profile.version,
          correlation,
          matchPercent:
            correlation === null
              ? null
              : ((correlation + 1) / 2) * 100,
          originalIndex: index,
        };
      })
      .filter((item) => item.correlation !== null)
      .sort(
        (a, b) =>
          b.correlation - a.correlation ||
          a.originalIndex - b.originalIndex
      )
      .slice(0, 3);

    if (recommendations.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          message:
            "Sistem belum dapat menghitung rekomendasi dari profil jawaban ini. Silakan coba kembali atau pilih jalur karier secara manual.",
        },
        { status: 422 }
      );
    }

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
