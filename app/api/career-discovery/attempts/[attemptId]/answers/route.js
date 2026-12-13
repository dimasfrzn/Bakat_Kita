import { NextResponse } from "next/server";
import pool from "@/lib/db/connection";
import { requireUser } from "@/lib/auth/require-user";

const DIMENSIONS = ["R", "I", "A", "S", "E", "C"];

export async function GET(_request, { params }) {
  const auth = await requireUser();

  if (!auth.user) {
    return NextResponse.json(auth.error, { status: auth.status });
  }

  const { attemptId } = await params;
  if (typeof attemptId !== "string" || !/^[1-9]\d*$/.test(attemptId)) {
    return NextResponse.json(
      { success: false, message: "ID attempt tidak valid." },
      { status: 400 }
    );
  }

  try {
    const [attempts] = await pool.execute(
      `SELECT id, status
       FROM discovery_attempts
       WHERE id = ? AND user_id = ?
       LIMIT 1`,
      [attemptId, auth.user.userId]
    );

    if (attempts.length === 0) {
      return NextResponse.json(
        { success: false, message: "Attempt tidak ditemukan." },
        { status: 404 }
      );
    }

    if (attempts[0].status !== "IN_PROGRESS") {
      return NextResponse.json(
        { success: false, message: "Attempt tidak lagi dapat dilanjutkan." },
        { status: 409 }
      );
    }

    const [rows] = await pool.execute(
      `SELECT da.question_id, da.value, dq.dimension
       FROM discovery_answers da
       JOIN discovery_questions dq ON dq.id = da.question_id
       WHERE da.attempt_id = ?
       ORDER BY da.question_id ASC`,
      [attemptId]
    );

    const counts = Object.fromEntries(DIMENSIONS.map((dimension) => [dimension, 0]));
    for (const row of rows) {
      if (!Object.hasOwn(counts, row.dimension)) {
        return NextResponse.json(
          { success: false, message: "Data attempt memiliki dimensi pertanyaan yang tidak valid." },
          { status: 500 }
        );
      }
      counts[row.dimension]++;
      if (
        row.value !== null &&
        (!Number.isInteger(Number(row.value)) || Number(row.value) < 1 || Number(row.value) > 5)
      ) {
        return NextResponse.json(
          { success: false, message: "Data jawaban tersimpan memiliki nilai yang tidak valid." },
          { status: 500 }
        );
      }
    }

    if (rows.length !== 36 || DIMENSIONS.some((dimension) => counts[dimension] !== 6)) {
      return NextResponse.json(
        { success: false, message: "Data attempt tidak berisi 36 pertanyaan dengan distribusi RIASEC yang valid." },
        { status: 500 }
      );
    }

    const answers = rows.map((row) => ({
      questionId: String(row.question_id),
      value: row.value === null ? null : Number(row.value),
    }));

    return NextResponse.json({
      success: true,
      data: {
        attemptId: String(attemptId),
        status: attempts[0].status,
        totalQuestions: answers.length,
        answers,
      },
    });
  } catch (error) {
    console.error("Failed to load discovery answers:", error);
    return NextResponse.json(
      { success: false, message: "Gagal memuat jawaban Career Discovery." },
      { status: 500 }
    );
  }
}

export async function PUT(request, { params }) {
  const auth = await requireUser();

  if (!auth.user) {
    return NextResponse.json(auth.error, { status: auth.status });
  }

  const { attemptId } = await params;
  if (typeof attemptId !== "string" || !/^[1-9]\d*$/.test(attemptId)) {
    return NextResponse.json(
      { success: false, message: "ID attempt tidak valid." },
      { status: 400 }
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Body request tidak valid." },
      { status: 400 }
    );
  }

  if (!body || !Array.isArray(body.answers) || body.answers.length < 1 || body.answers.length > 36) {
    return NextResponse.json(
      { success: false, message: "Jawaban harus berupa array berisi 1–36 item." },
      { status: 400 }
    );
  }

  const seenQuestionIds = new Set();
  for (const answer of body.answers) {
    if (
      !answer ||
      !Number.isSafeInteger(answer.questionId) ||
      answer.questionId <= 0 ||
      !Number.isInteger(answer.value) ||
      answer.value < 1 ||
      answer.value > 5 ||
      seenQuestionIds.has(answer.questionId)
    ) {
      return NextResponse.json(
        { success: false, message: "Setiap jawaban harus memiliki questionId unik dan nilai integer 1–5." },
        { status: 400 }
      );
    }
    seenQuestionIds.add(answer.questionId);
  }

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [attempts] = await connection.execute(
      `SELECT id, status FROM discovery_attempts
       WHERE id = ? AND user_id = ? FOR UPDATE`,
      [attemptId, auth.user.userId]
    );

    if (!attempts.length) {
      await connection.rollback();
      return NextResponse.json(
        { success: false, message: "Attempt tidak ditemukan." },
        { status: 404 }
      );
    }
    if (attempts[0].status !== "IN_PROGRESS") {
      await connection.rollback();
      return NextResponse.json(
        { success: false, message: "Attempt sudah selesai dan tidak dapat diubah." },
        { status: 409 }
      );
    }

    const ids = [...seenQuestionIds];
    const placeholders = ids.map(() => "?").join(",");
    const [questions] = await connection.execute(
      `SELECT da.question_id FROM discovery_answers da
       JOIN discovery_questions dq ON dq.id = da.question_id
       WHERE da.attempt_id = ? AND dq.is_active = 1
         AND da.question_id IN (${placeholders})`,
      [attemptId, ...ids]
    );
    if (questions.length !== ids.length) {
      await connection.rollback();
      return NextResponse.json(
        { success: false, message: "Ada pertanyaan yang tidak valid, tidak aktif, atau bukan bagian dari attempt ini." },
        { status: 400 }
      );
    }

    for (const answer of body.answers) {
      await connection.execute(
        `UPDATE discovery_answers SET value = ?
         WHERE attempt_id = ? AND question_id = ?`,
        [answer.value, attemptId, answer.questionId]
      );
    }

    await connection.commit();
    return NextResponse.json({
      success: true,
      message: "Jawaban berhasil disimpan.",
      saved: body.answers.length,
    });
  } catch (error) {
    await connection.rollback().catch(() => {});
    console.error("Failed to save discovery answers:", error);
    return NextResponse.json(
      { success: false, message: "Gagal menyimpan jawaban Career Discovery." },
      { status: 500 }
    );
  } finally {
    connection.release();
  }
}
