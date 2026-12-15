import "server-only";

import pool from "@/lib/db/connection";
import { ensureLearningStateTables } from "@/lib/programs/learning-state-schema";
import { recordUserActivity } from "@/lib/activity/log-activity";
import {
  getPublicStageQuiz,
  gradeStageQuizSubmission,
} from "@/lib/programs/stage-quiz-service";
import { safeJsonParse } from "@/lib/programs/progress-queries";
import { getProgramProgressSnapshot } from "@/lib/programs/progress-core";

export async function getStageQuizPayload({ userId, programId, stageId }) {
  await ensureLearningStateTables();

  const [programRows] = await pool.execute(
    `SELECT p.id, p.slug, ps.id AS stage_id, ps.stage_number, ps.title AS stage_title
     FROM programs p
     JOIN program_stages ps ON ps.program_id = p.id
     WHERE p.id = ? AND ps.id = ? AND p.is_active = 1
     LIMIT 1`,
    [programId, stageId]
  );
  if (!programRows.length) {
    return {
      status: 404,
      body: { success: false, message: "Topik atau program tidak ditemukan." },
    };
  }
  const row = programRows[0];
  const snapshot = await getProgramProgressSnapshot(userId, programId);
  if (!snapshot.enrolled || snapshot.enrollmentStatus === "ARCHIVED") {
    return {
      status: 403,
      body: { success: false, message: "Anda belum terdaftar pada program ini." },
    };
  }

  const stageState = snapshot.stageStates.find((s) => s.stageId === Number(stageId));
  if (!stageState?.unlocked) {
    return {
      status: 409,
      body: {
        success: false,
        message: "Selesaikan dan konfirmasi topik sebelumnya terlebih dahulu untuk membuka quiz ini.",
      },
    };
  }
  if (!stageState.quizUnlocked) {
    return {
      status: 409,
      body: {
        success: false,
        code: "STAGE_LESSONS_INCOMPLETE",
        message: "Selesaikan seluruh materi pada topik ini dengan menekan Tandai Sudah Selesai sebelum mengerjakan quiz.",
      },
    };
  }

  const quiz = await getPublicStageQuiz(row.slug, Number(row.stage_number));
  if (!quiz) {
    return {
      status: 404,
      body: { success: false, message: "Konfigurasi quiz untuk topik ini belum tersedia." },
    };
  }

  return {
    status: 200,
    body: {
      success: true,
      data: {
        quiz,
        stageState,
        draftAnswers:
          snapshot.learningState?.lastQuizStageId === Number(stageId)
            ? snapshot.learningState?.lastQuizAnswers || {}
            : {},
      },
    },
  };
}

export async function submitStageQuiz({ userId, programId, stageId, answers }) {
  await ensureLearningStateTables();

  const [programRows] = await pool.execute(
    `SELECT p.id, p.slug, ps.id AS stage_id, ps.stage_number, ps.title AS stage_title
     FROM programs p
     JOIN program_stages ps ON ps.program_id = p.id
     WHERE p.id = ? AND ps.id = ? AND p.is_active = 1
     LIMIT 1`,
    [programId, stageId]
  );
  if (!programRows.length) {
    return {
      status: 404,
      body: { success: false, message: "Topik atau program tidak ditemukan." },
    };
  }
  const row = programRows[0];

  const snapshotBefore = await getProgramProgressSnapshot(userId, programId);
  if (!snapshotBefore.enrolled || snapshotBefore.enrollmentStatus === "ARCHIVED") {
    return {
      status: 403,
      body: { success: false, message: "Anda belum terdaftar pada program ini." },
    };
  }

  const stageState = snapshotBefore.stageStates.find(
    (s) => s.stageId === Number(stageId)
  );
  if (!stageState?.unlocked) {
    return {
      status: 409,
      body: {
        success: false,
        message: "Topik ini masih terkunci. Selesaikan topik sebelumnya terlebih dahulu.",
      },
    };
  }
  if (!stageState.quizUnlocked) {
    return {
      status: 409,
      body: {
        success: false,
        code: "STAGE_LESSONS_INCOMPLETE",
        message: "Selesaikan seluruh materi pada topik ini terlebih dahulu sebelum mengirim jawaban quiz.",
      },
    };
  }

  const evaluation = await gradeStageQuizSubmission(
    row.slug,
    Number(row.stage_number),
    answers
  );
  if (!evaluation) {
    return {
      status: 404,
      body: { success: false, message: "Soal quiz tidak ditemukan." },
    };
  }

  const enrollmentId = snapshotBefore.enrollmentId;
  const evaluationJson = JSON.stringify(evaluation);
  const answersJson = JSON.stringify(answers || {});
  const passingScoreSnapshot = Number(evaluation.passingScore ?? 75);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.execute(
      `INSERT INTO program_stage_quiz_attempts
         (user_id, program_id, stage_id, enrollment_id, score, correct_count, total_questions, passed, passing_score_snapshot, answers_json, evaluation_snapshot_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        programId,
        stageId,
        enrollmentId,
        evaluation.score,
        evaluation.correctCount,
        evaluation.totalQuestions,
        evaluation.passed ? 1 : 0,
        passingScoreSnapshot,
        answersJson,
        evaluationJson,
      ]
    );

    // Preserve quiz_passed = 1 permanently even if subsequent practice attempts fail
    await conn.execute(
      `INSERT INTO program_stage_progress
         (user_id, program_id, stage_id, enrollment_id, quiz_best_score, quiz_passed, quiz_passed_at, last_attempt_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         enrollment_id = VALUES(enrollment_id),
         quiz_best_score = GREATEST(quiz_best_score, VALUES(quiz_best_score)),
         quiz_passed = IF(quiz_passed = 1 OR VALUES(quiz_passed) = 1, 1, 0),
         quiz_passed_at = COALESCE(quiz_passed_at, VALUES(quiz_passed_at)),
         last_attempt_json = VALUES(last_attempt_json)`,
      [
        userId,
        programId,
        stageId,
        enrollmentId,
        evaluation.score,
        evaluation.passed ? 1 : 0,
        evaluation.passed ? new Date() : null,
        evaluationJson,
      ]
    );

    const effectivePassed = Boolean(stageState.quizPassed || evaluation.passed);
    const nextActivityType = stageState.stageCompleted
      ? "STAGE_COMPLETED"
      : effectivePassed
        ? "QUIZ_PASSED"
        : "QUIZ_FAILED";

    await conn.execute(
      `INSERT INTO program_learning_states
         (user_id, program_id, enrollment_id, last_stage_id, last_lesson_id, last_activity_type, last_quiz_stage_id, last_quiz_answers_json)
       VALUES (?, ?, ?, ?, NULL, ?, ?, NULL)
       ON DUPLICATE KEY UPDATE
         enrollment_id = VALUES(enrollment_id),
         last_stage_id = VALUES(last_stage_id),
         last_activity_type = VALUES(last_activity_type),
         last_quiz_stage_id = VALUES(last_quiz_stage_id),
         last_quiz_answers_json = NULL`,
      [userId, programId, enrollmentId, stageId, nextActivityType, stageId]
    );

    await conn.commit();
  } catch (err) {
    await conn.rollback().catch(() => {});
    throw err;
  } finally {
    conn.release();
  }

  const snapshot = await getProgramProgressSnapshot(userId, programId);
  const [quizMetaRows] = await pool.execute(
    `SELECT p.title AS program_title, ps.title AS stage_title
     FROM programs p
     JOIN program_stages ps ON ps.id = ?
     WHERE p.id = ?
     LIMIT 1`,
    [stageId, programId]
  );
  if (quizMetaRows[0]) {
    await recordUserActivity({
      userId,
      activityType: evaluation.passed ? "QUIZ_PASSED" : "QUIZ_SUBMITTED",
      title: evaluation.passed ? "Menyelesaikan kuis" : "Mengerjakan kuis",
      detail: `${quizMetaRows[0].program_title} – Kuis ${quizMetaRows[0].stage_title} (Skor ${evaluation.score}%)`,
      targetType: "STAGE_QUIZ",
      targetId: stageId,
      dedupeKey: `quiz_submit:${programId}:${stageId}:${evaluation.score}:${evaluation.passed ? 1 : 0}`,
      dedupeWindowSeconds: 30,
    });
  }
  return {
    status: 200,
    body: {
      success: true,
      data: {
        evaluation,
        progress: snapshot,
      },
    },
  };
}

export async function getStageQuizAttemptHistory({ userId, programId, stageId }) {
  await ensureLearningStateTables();
  const [rows] = await pool.execute(
    `SELECT id, enrollment_id, score, correct_count, total_questions, passed,
            passing_score_snapshot, answers_json, evaluation_snapshot_json, created_at
     FROM program_stage_quiz_attempts
     WHERE user_id = ? AND program_id = ? AND stage_id = ?
     ORDER BY created_at DESC, id DESC`,
    [Number(userId), Number(programId), Number(stageId)]
  );

  return rows.map((row) => {
    const evaluationSnapshot = safeJsonParse(row.evaluation_snapshot_json, null);
    const hasSnapshot = Boolean(evaluationSnapshot);
    return {
      id: Number(row.id),
      enrollmentId: Number(row.enrollment_id),
      score: Number(row.score),
      correctCount: Number(row.correct_count),
      totalQuestions: Number(row.total_questions),
      passed: Boolean(row.passed),
      passingScore:
        row.passing_score_snapshot !== null && row.passing_score_snapshot !== undefined
          ? Number(row.passing_score_snapshot)
          : evaluationSnapshot?.passingScore ?? null,
      answers: safeJsonParse(row.answers_json, {}),
      evaluation: evaluationSnapshot,
      isLegacy: !hasSnapshot,
      snapshotAvailable: hasSnapshot,
      createdAt: row.created_at instanceof Date ? row.created_at.toISOString() : row.created_at,
    };
  });
}
