import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireUser } from "@/lib/auth/require-user";
import { recordUserActivity } from "@/lib/activity/log-activity";

const DIMENSIONS = ["R", "I", "A", "S", "E", "C"];
const EXPECTED_QUESTIONS = 36;
const QUESTIONS_PER_DIMENSION = 6;

export async function POST() {
  const auth = await requireUser();

  if (!auth.user) {
    return NextResponse.json(auth.error, {
      status: auth.status,
    });
  }
  if (auth.user.role !== "USER") {
    return NextResponse.json(
      { success: false, message: "Career Discovery peserta hanya tersedia untuk akun peserta." },
      { status: 403 }
    );
  }

  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    // Pastikan akun masih aktif dan kunci baris pengguna
    // untuk mengurangi risiko pembuatan attempt bersamaan.
    const [users] = await connection.execute(
      `SELECT id
       FROM users
       WHERE id = ?
         AND status IN ('ACTIVE', 'UNVERIFIED')
         AND deleted_at IS NULL
       LIMIT 1
       FOR UPDATE`,
      [auth.user.userId]
    );

    if (users.length === 0) {
      await connection.rollback();

      return NextResponse.json(
        {
          success: false,
          message: "Akun tidak aktif atau tidak ditemukan.",
        },
        { status: 401 }
      );
    }

    // Jika masih ada attempt berjalan, gunakan kembali attempt itu.
    const [existing] = await connection.execute(
      `SELECT id, status, started_at
       FROM discovery_attempts
       WHERE user_id = ?
         AND status = 'IN_PROGRESS'
       LIMIT 1`,
      [auth.user.userId]
    );

    if (existing.length > 0) {
      await connection.commit();

      return NextResponse.json({
        success: true,
        message: "Anda masih memiliki attempt yang berlangsung.",
        data: {
          ...existing[0],
          id: String(existing[0].id),
        },
        resumed: true,
      });
    }

    // Validasi konfigurasi pertanyaan sebelum membuat attempt.
    const [questions] = await connection.execute(
      `SELECT id, dimension
       FROM discovery_questions
       WHERE is_active = 1
       ORDER BY id ASC`
    );

    const counts = Object.fromEntries(
      DIMENSIONS.map((dimension) => [dimension, 0])
    );

    let validDimensions = true;

    for (const question of questions) {
      if (!Object.hasOwn(counts, question.dimension)) {
        validDimensions = false;
        break;
      }

      counts[question.dimension]++;
    }

    const validConfiguration =
      validDimensions &&
      questions.length === EXPECTED_QUESTIONS &&
      DIMENSIONS.every(
        (dimension) => counts[dimension] === QUESTIONS_PER_DIMENSION
      );

    if (!validConfiguration) {
      await connection.rollback();

      console.error("Invalid Career Discovery question configuration:", {
        total: questions.length,
        dimensions: counts,
      });

      return NextResponse.json(
        {
          success: false,
          message:
            "Konfigurasi pertanyaan Career Discovery belum valid.",
        },
        { status: 500 }
      );
    }

    // Buat attempt baru setelah konfigurasi pertanyaan valid.
    const [result] = await connection.execute(
      `INSERT INTO discovery_attempts (user_id, status)
       VALUES (?, 'IN_PROGRESS')`,
      [auth.user.userId]
    );

    const attemptId = result.insertId;

    // Siapkan satu baris jawaban kosong untuk setiap pertanyaan.
    // Insert dilakukan dalam transaksi yang sama.
    for (const question of questions) {
      await connection.execute(
        `INSERT INTO discovery_answers
          (attempt_id, question_id, value)
         VALUES (?, ?, NULL)`,
        [attemptId, question.id]
      );
    }

    await connection.commit();

    await recordUserActivity({
      userId: auth.user.userId,
      activityType: "CAREER_DISCOVERY_STARTED",
      title: "Memulai Career Discovery",
      detail: "Memulai assessment minat karier (RIASEC)",
      targetType: "DISCOVERY_ATTEMPT",
      targetId: attemptId,
      dedupeKey: `discovery_started:${attemptId}`,
      dedupeWindowSeconds: 0,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Career Discovery berhasil dimulai.",
        data: {
          id: String(attemptId),
          status: "IN_PROGRESS",
          totalQuestions: questions.length,
        },
        resumed: false,
      },
      { status: 201 }
    );
  } catch (error) {
    await connection.rollback().catch(() => {});

    // Jika terjadi konflik pembuatan attempt, coba ambil
    // attempt aktif yang sudah dibuat oleh request lain.
    if (error.code === "ER_DUP_ENTRY") {
      try {
        const [existing] = await connection.execute(
          `SELECT id, status, started_at
           FROM discovery_attempts
           WHERE user_id = ?
             AND status = 'IN_PROGRESS'
           LIMIT 1`,
          [auth.user.userId]
        );

        if (existing.length > 0) {
          return NextResponse.json({
            success: true,
            message: "Anda masih memiliki attempt yang berlangsung.",
            data: {
              ...existing[0],
              id: String(existing[0].id),
            },
            resumed: true,
          });
        }
      } catch (lookupError) {
        console.error(
          "Failed to recover existing Career Discovery attempt:",
          lookupError
        );
      }
    }

    console.error("Failed to start Career Discovery:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Gagal memulai Career Discovery.",
      },
      { status: 500 }
    );
  } finally {
    connection.release();
  }
}