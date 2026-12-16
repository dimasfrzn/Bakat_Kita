import "server-only";

import pool from "@/lib/db/connection";
import { ensureLearningStateTables } from "@/lib/programs/learning-state-schema";
import { recordUserActivity } from "@/lib/activity/log-activity";
import { assertActiveProgramAccess } from "@/lib/subscriptions/subscription-access-service";
import {
  getFirstActiveEnrollmentProgram,
  getOrderedProgramLessons,
  getOrderedProgramStages,
} from "@/lib/programs/progress-queries";
import { getProgramProgressSnapshot } from "@/lib/programs/progress-core";
import { listUserEnrolledRoadmaps } from "@/lib/programs/progress-roadmap-service";
import {
  getStageQuizAttemptHistory,
  getStageQuizPayload,
  submitStageQuiz,
} from "@/lib/programs/progress-quiz-service";

export {
  getFirstActiveEnrollmentProgram,
  getOrderedProgramLessons,
  getOrderedProgramStages,
  getProgramProgressSnapshot,
  getStageQuizAttemptHistory,
  getStageQuizPayload,
  listUserEnrolledRoadmaps,
  submitStageQuiz,
};

export async function completeProgramLesson({ userId, programId, lessonId }) {
  await ensureLearningStateTables();

  const access = await assertActiveProgramAccess(userId, programId);
  if (!access.allowed || !access.enrollment) {
    return {
      status: 403,
      body: {
        success: false,
        message: "Anda harus terdaftar pada program ini untuk menyelesaikan materi.",
      },
    };
  }
  const enrollment = access.enrollment;

  const lessons = await getOrderedProgramLessons(programId);
  const targetLesson = lessons.find((item) => Number(item.lesson_id) === Number(lessonId));
  if (!targetLesson) {
    return {
      status: 404,
      body: { success: false, message: "Materi tidak ditemukan pada program ini." },
    };
  }

  const snapshotBefore = await getProgramProgressSnapshot(userId, programId);
  if (!snapshotBefore.unlockedLessonIds.includes(Number(lessonId))) {
    return {
      status: 409,
      body: {
        success: false,
        code: "PREREQUISITE_INCOMPLETE",
        message: "Selesaikan topik sebelumnya terlebih dahulu untuk membuka materi ini.",
      },
    };
  }

  await pool.execute(
    `INSERT IGNORE INTO program_lesson_progress (user_id, program_id, lesson_id, enrollment_id, status, completed_at)
     VALUES (?, ?, ?, ?, 'COMPLETED', NOW())`,
    [userId, programId, lessonId, enrollment.id]
  );

  // Record last accessed lesson cleanly
  await pool.execute(
    `INSERT INTO program_learning_states
       (user_id, program_id, enrollment_id, last_stage_id, last_lesson_id, last_activity_type)
     VALUES (?, ?, ?, ?, ?, 'LESSON')
     ON DUPLICATE KEY UPDATE
       enrollment_id = VALUES(enrollment_id),
       last_stage_id = VALUES(last_stage_id),
       last_lesson_id = VALUES(last_lesson_id),
       last_activity_type = 'LESSON'`,
    [userId, programId, enrollment.id, targetLesson.stage_id, lessonId]
  );

  const snapshot = await getProgramProgressSnapshot(userId, programId);
  const [progRows] = await pool.execute(`SELECT title FROM programs WHERE id = ? LIMIT 1`, [programId]);
  const programTitle = progRows[0]?.title || "Program Belajar";
  await recordUserActivity({
    userId,
    activityType: "LESSON_COMPLETED",
    title: "Menyelesaikan materi pembelajaran",
    detail: `${programTitle} – ${targetLesson.lesson_title}`,
    targetType: "LESSON",
    targetId: lessonId,
    dedupeKey: `lesson_completed:${programId}:${lessonId}`,
    dedupeWindowSeconds: 0,
  });
  return {
    status: 200,
    body: {
      success: true,
      data: snapshot,
    },
  };
}

export async function updateLearningState({
  userId,
  programId,
  stageId = null,
  lessonId = null,
  activityType = "LESSON",
  quizStageId = null,
  quizAnswers = null,
}) {
  await ensureLearningStateTables();

  const access = await assertActiveProgramAccess(userId, programId);
  if (!access.allowed || !access.enrollment) {
    return {
      status: 403,
      body: { success: false, message: "Akses program tidak ditemukan." },
    };
  }
  const enrollment = access.enrollment;

  const allowedTypes = new Set([
    "LESSON",
    "QUIZ_DRAFT",
    "QUIZ_FAILED",
    "QUIZ_PASSED",
    "STAGE_COMPLETED",
    "PROGRAM_COMPLETED",
  ]);
  const safeType = allowedTypes.has(activityType) ? activityType : "LESSON";
  const answersJson =
    quizAnswers && typeof quizAnswers === "object"
      ? JSON.stringify(quizAnswers)
      : null;

  await pool.execute(
    `INSERT INTO program_learning_states
       (user_id, program_id, enrollment_id, last_stage_id, last_lesson_id, last_activity_type, last_quiz_stage_id, last_quiz_answers_json)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       enrollment_id = VALUES(enrollment_id),
       last_stage_id = COALESCE(VALUES(last_stage_id), last_stage_id),
       last_lesson_id = VALUES(last_lesson_id),
       last_activity_type = VALUES(last_activity_type),
       last_quiz_stage_id = VALUES(last_quiz_stage_id),
       last_quiz_answers_json = VALUES(last_quiz_answers_json)`,
    [
      userId,
      programId,
      enrollment.id,
      stageId,
      lessonId,
      safeType,
      quizStageId,
      answersJson,
    ]
  );

  const snapshot = await getProgramProgressSnapshot(userId, programId);
  if (safeType === "LESSON" && lessonId) {
    const [metaRows] = await pool.execute(
      `SELECT p.title AS program_title, pl.title AS lesson_title
       FROM programs p
       JOIN program_lessons pl ON pl.id = ?
       WHERE p.id = ?
       LIMIT 1`,
      [lessonId, programId]
    );
    if (metaRows[0]) {
      await recordUserActivity({
        userId,
        activityType: "LEARNING_RESUMED",
        title: "Melanjutkan pembelajaran",
        detail: `${metaRows[0].program_title} – ${metaRows[0].lesson_title}`,
        targetType: "LESSON",
        targetId: lessonId,
        dedupeKey: `learning_resumed:${programId}:${lessonId}`,
        dedupeWindowSeconds: 600,
      });
    }
  }
  return {
    status: 200,
    body: { success: true, data: snapshot },
  };
}

export async function completeProgramStage({ userId, programId, stageId }) {
  await ensureLearningStateTables();

  const snapshotBefore = await getProgramProgressSnapshot(userId, programId);
  if (!snapshotBefore.enrolled || snapshotBefore.enrollmentStatus === "ARCHIVED") {
    return {
      status: 403,
      body: { success: false, message: "Anda belum terdaftar pada program ini." },
    };
  }

  const stageIndex = snapshotBefore.stageStates.findIndex(
    (s) => s.stageId === Number(stageId)
  );
  if (stageIndex < 0) {
    return {
      status: 404,
      body: { success: false, message: "Topik tidak ditemukan pada program ini." },
    };
  }
  const stageState = snapshotBefore.stageStates[stageIndex];
  if (!stageState.unlocked) {
    return {
      status: 409,
      body: {
        success: false,
        message: "Topik ini belum terbuka.",
      },
    };
  }
  const [quizRows] = await pool.execute(
    `SELECT id, passing_score FROM program_quizzes WHERE stage_id = ? LIMIT 1`,
    [stageId]
  );
  const stageHasQuiz = quizRows.length > 0;

  if (stageHasQuiz && !stageState.quizPassed) {
    const quizPassingScore = Number(quizRows[0]?.passing_score ?? 75);
    return {
      status: 409,
      body: {
        success: false,
        code: "QUIZ_NOT_PASSED",
        message: `Anda wajib lulus quiz topik dengan nilai minimal ${quizPassingScore} sebelum menandai topik selesai.`,
      },
    };
  }
  if (!stageHasQuiz && !stageState.allLessonsCompleted) {
    return {
      status: 409,
      body: {
        success: false,
        code: "STAGE_LESSONS_INCOMPLETE",
        message: "Selesaikan seluruh materi wajib pada topik ini terlebih dahulu sebelum menandai topik selesai.",
      },
    };
  }

  const enrollmentId = snapshotBefore.enrollmentId;
  await pool.execute(
    `INSERT INTO program_stage_progress
       (user_id, program_id, stage_id, enrollment_id, quiz_best_score, quiz_passed, stage_completed, stage_completed_at)
     VALUES (?, ?, ?, ?, 0, ?, 1, NOW())
     ON DUPLICATE KEY UPDATE
       enrollment_id = VALUES(enrollment_id),
       stage_completed = 1,
       stage_completed_at = COALESCE(stage_completed_at, NOW())`,
    [userId, programId, stageId, enrollmentId, stageHasQuiz ? 1 : 0]
  );

  // Sync all lessons in this stage as COMPLETED so percentage & certificate eligibility stay unified
  const lessons = await getOrderedProgramLessons(programId);
  const stageLessons = lessons.filter((l) => Number(l.stage_id) === Number(stageId));
  for (const l of stageLessons) {
    await pool.execute(
      `INSERT IGNORE INTO program_lesson_progress (user_id, program_id, lesson_id, enrollment_id, status, completed_at)
       VALUES (?, ?, ?, ?, 'COMPLETED', NOW())`,
      [userId, programId, l.lesson_id, enrollmentId]
    );
  }

  const nextStage = snapshotBefore.stageStates[stageIndex + 1] || null;
  if (nextStage) {
    const nextStageFirstLesson = lessons.find(
      (l) => Number(l.stage_id) === nextStage.stageId
    );
    await pool.execute(
      `INSERT INTO program_learning_states
         (user_id, program_id, enrollment_id, last_stage_id, last_lesson_id, last_activity_type, last_quiz_stage_id, last_quiz_answers_json)
       VALUES (?, ?, ?, ?, ?, 'LESSON', NULL, NULL)
       ON DUPLICATE KEY UPDATE
         enrollment_id = VALUES(enrollment_id),
         last_stage_id = VALUES(last_stage_id),
         last_lesson_id = VALUES(last_lesson_id),
         last_activity_type = 'LESSON',
         last_quiz_stage_id = NULL,
         last_quiz_answers_json = NULL`,
      [
        userId,
        programId,
        enrollmentId,
        nextStage.stageId,
        nextStageFirstLesson ? Number(nextStageFirstLesson.lesson_id) : null,
      ]
    );
  } else {
    await pool.execute(
      `INSERT INTO program_learning_states
         (user_id, program_id, enrollment_id, last_stage_id, last_lesson_id, last_activity_type, last_quiz_stage_id, last_quiz_answers_json)
       VALUES (?, ?, ?, ?, NULL, 'PROGRAM_COMPLETED', NULL, NULL)
       ON DUPLICATE KEY UPDATE
         enrollment_id = VALUES(enrollment_id),
         last_stage_id = VALUES(last_stage_id),
         last_lesson_id = NULL,
         last_activity_type = 'PROGRAM_COMPLETED',
         last_quiz_stage_id = NULL,
         last_quiz_answers_json = NULL`,
      [userId, programId, enrollmentId, stageId]
    );
  }

  const snapshot = await getProgramProgressSnapshot(userId, programId);
  if (
    snapshot.totalCount > 0 &&
    snapshot.completedCount >= snapshot.totalCount &&
    snapshot.allStagesCompleted &&
    snapshot.enrollmentStatus !== "COMPLETED"
  ) {
    await pool.execute(
      `UPDATE enrollments
       SET status = 'COMPLETED', completed_at = COALESCE(completed_at, NOW()), updated_at = NOW()
       WHERE id = ?`,
      [enrollmentId]
    );
    snapshot.enrollmentStatus = "COMPLETED";
  }

  const [stageMetaRows] = await pool.execute(
    `SELECT p.title AS program_title, ps.title AS stage_title
     FROM programs p
     JOIN program_stages ps ON ps.id = ?
     WHERE p.id = ?
     LIMIT 1`,
    [stageId, programId]
  );
  if (stageMetaRows[0]) {
    if (snapshot.enrollmentStatus === "COMPLETED") {
      await recordUserActivity({
        userId,
        activityType: "PROGRAM_COMPLETED",
        title: "Menyelesaikan program belajar",
        detail: stageMetaRows[0].program_title,
        targetType: "PROGRAM",
        targetId: programId,
        dedupeKey: `program_completed:${programId}`,
        dedupeWindowSeconds: 0,
      });
    } else {
      await recordUserActivity({
        userId,
        activityType: "STAGE_COMPLETED",
        title: "Menyelesaikan modul pembelajaran",
        detail: `${stageMetaRows[0].program_title} – ${stageMetaRows[0].stage_title}`,
        targetType: "STAGE",
        targetId: stageId,
        dedupeKey: `stage_completed:${programId}:${stageId}`,
        dedupeWindowSeconds: 0,
      });
    }
  }

  return {
    status: 200,
    body: {
      success: true,
      data: snapshot,
    },
  };
}


