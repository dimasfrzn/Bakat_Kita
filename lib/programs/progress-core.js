import "server-only";

import pool from "@/lib/db/connection";
import { ensureLearningStateTables } from "@/lib/programs/learning-state-schema";
import { ensureProjectTables } from "@/lib/projects/project-schema";
import { ensureCertificateDualTypeSchema } from "@/lib/programs/certificate-schema";
import { assertActiveProgramAccess } from "@/lib/subscriptions/subscription-access-service";
import {
  getOrderedProgramLessons,
  getOrderedProgramStages,
  safeJsonParse,
} from "@/lib/programs/progress-queries";

export async function getProgramProgressSnapshot(userId, programId) {
  await ensureLearningStateTables();

  const access = await assertActiveProgramAccess(userId, programId);
  if (!access.allowed || !access.enrollment) {
    return {
      enrolled: false,
      progressAvailable: true,
      progressPercent: 0,
      completedCount: 0,
      totalCount: 0,
      completedLessonIds: [],
      unlockedLessonIds: [],
      nextLessonId: null,
      stageStates: [],
      learningState: null,
      resumeTarget: null,
      hasReviewed: false,
      hasCertificate: false,
      canClaimCertificate: false,
    };
  }

  const enrollment = access.enrollment;
  const [lessons, stages] = await Promise.all([
    getOrderedProgramLessons(programId),
    getOrderedProgramStages(programId),
  ]);
  const isLessonRequired = (l) =>
    l.is_required === null || l.is_required === undefined || Boolean(Number(l.is_required));
  const requiredLessons = lessons.filter(isLessonRequired);
  const totalCount = requiredLessons.length;

  const [completedRows] = await pool.execute(
    `SELECT lesson_id FROM program_lesson_progress
     WHERE user_id = ? AND program_id = ? AND status = 'COMPLETED'`,
    [userId, programId]
  );
  const completedSet = new Set(completedRows.map((row) => Number(row.lesson_id)));

  const [stageProgressRows] = await pool.execute(
    `SELECT stage_id, quiz_best_score, quiz_passed, quiz_passed_at,
            stage_completed, stage_completed_at, last_attempt_json
     FROM program_stage_progress
     WHERE user_id = ? AND program_id = ?`,
    [userId, programId]
  );
  const stageProgressMap = new Map(
    stageProgressRows.map((row) => [Number(row.stage_id), row])
  );

  const [stageQuizRows] = await pool.execute(
    `SELECT DISTINCT pq.stage_id
     FROM program_quizzes pq
     JOIN program_stages ps ON ps.id = pq.stage_id
     WHERE ps.program_id = ?`,
    [programId]
  );
  const stageHasQuizSet = new Set(stageQuizRows.map((row) => Number(row.stage_id)));

  const [learningStateRows] = await pool.execute(
    `SELECT last_stage_id, last_lesson_id, last_activity_type,
            last_quiz_stage_id, last_quiz_answers_json, updated_at
     FROM program_learning_states
     WHERE user_id = ? AND program_id = ?
     LIMIT 1`,
    [userId, programId]
  );
  const rawState = learningStateRows[0] || null;

  const isActiveEnrollment = enrollment.status !== "ARCHIVED";
  const isHistoricallyCompleted =
    enrollment.status === "COMPLETED" || Boolean(enrollment.completed_at);
  const stageStates = [];
  const unlockedLessonIds = [];
  let nextLessonId = null;
  let prevCompleted = true;

  for (let i = 0; i < stages.length; i += 1) {
    const st = stages[i];
    const stageId = Number(st.stage_id);
    const sp = stageProgressMap.get(stageId);
    const unlocked = isActiveEnrollment && (i === 0 || prevCompleted || isHistoricallyCompleted);
    const stageLessons = lessons.filter((l) => Number(l.stage_id) === stageId);
    const requiredStageLessons = stageLessons.filter(isLessonRequired);

    // Sequential lesson unlock within unlocked stage
    let foundFirstUncompletedInStage = false;
    if (unlocked) {
      for (const lesson of stageLessons) {
        const lid = Number(lesson.lesson_id);
        if (completedSet.has(lid) || isHistoricallyCompleted) {
          unlockedLessonIds.push(lid);
        } else if (!foundFirstUncompletedInStage) {
          foundFirstUncompletedInStage = true;
          unlockedLessonIds.push(lid);
          if (nextLessonId === null) {
            nextLessonId = lid;
          }
        }
      }
    }

    const stageCompleted = Boolean(sp?.stage_completed);
    const allRequiredLessonsCompleted =
      requiredStageLessons.length === 0 ||
      requiredStageLessons.every((l) => completedSet.has(Number(l.lesson_id)));
    const allLessonsInStageCompleted =
      (stageLessons.length > 0 && allRequiredLessonsCompleted) ||
      (stageCompleted && isHistoricallyCompleted);
    const quizPassed = Boolean(sp?.quiz_passed);
    const hasQuiz = stageHasQuizSet.has(stageId);
    prevCompleted = stageCompleted;

    stageStates.push({
      stageId,
      stageNumber: Number(st.stage_number),
      stageTitle: st.stage_title,
      unlocked,
      hasQuiz,
      allLessonsCompleted: allLessonsInStageCompleted,
      quizUnlocked: hasQuiz && unlocked && allLessonsInStageCompleted,
      quizPassed,
      quizBestScore: Number(sp?.quiz_best_score ?? 0),
      quizPassedAt: sp?.quiz_passed_at || null,
      stageCompleted,
      stageCompletedAt: sp?.stage_completed_at || null,
      lastAttempt: safeJsonParse(sp?.last_attempt_json, null),
    });
  }

  const unlockedLessonSet = new Set(unlockedLessonIds);
  const unlockedStageIdSet = new Set(
    stageStates.filter((s) => s.unlocked).map((s) => s.stageId)
  );

  const learningState = rawState
    ? {
        lastStageId: rawState.last_stage_id ? Number(rawState.last_stage_id) : null,
        lastLessonId: rawState.last_lesson_id ? Number(rawState.last_lesson_id) : null,
        lastActivityType: rawState.last_activity_type || "LESSON",
        lastQuizStageId: rawState.last_quiz_stage_id ? Number(rawState.last_quiz_stage_id) : null,
        lastQuizAnswers: safeJsonParse(rawState.last_quiz_answers_json, null),
        updatedAt: rawState.updated_at || null,
      }
    : null;

  const allStagesCompleted =
    (stageStates.length > 0 && stageStates.every((s) => s.stageCompleted)) ||
    (isActiveEnrollment && isHistoricallyCompleted);

  // Compute exact Resume Target based on participant's last activity
  let resumeTarget = null;
  if (isActiveEnrollment && stageStates.length > 0) {
    if (allStagesCompleted) {
      const lastStage = stageStates[stageStates.length - 1];
      resumeTarget = {
        type: "PROGRAM_COMPLETED",
        stageId: lastStage.stageId,
        lessonId: null,
        lessonOrder: null,
      };
    } else if (
      learningState &&
      ["QUIZ_DRAFT", "QUIZ_FAILED", "QUIZ_PASSED"].includes(learningState.lastActivityType) &&
      learningState.lastQuizStageId &&
      unlockedStageIdSet.has(learningState.lastQuizStageId)
    ) {
      const targetStageState = stageStates.find(
        (s) => s.stageId === learningState.lastQuizStageId
      );
      if (targetStageState && !targetStageState.stageCompleted && targetStageState.quizUnlocked) {
        resumeTarget = {
          type: learningState.lastActivityType,
          stageId: targetStageState.stageId,
          lessonId: null,
          lessonOrder: null,
        };
      }
    }

    if (!resumeTarget && learningState?.lastLessonId) {
      const lastLesson = lessons.find(
        (l) => Number(l.lesson_id) === learningState.lastLessonId
      );
      if (
        lastLesson &&
        unlockedStageIdSet.has(Number(lastLesson.stage_id)) &&
        unlockedLessonSet.has(Number(lastLesson.lesson_id))
      ) {
        resumeTarget = {
          type: "LESSON",
          stageId: Number(lastLesson.stage_id),
          lessonId: Number(lastLesson.lesson_id),
          lessonOrder: Number(lastLesson.lesson_order),
        };
      }
    }

    if (!resumeTarget) {
      const firstOpenStage =
        stageStates.find((s) => s.unlocked && !s.stageCompleted) || stageStates[0];
      const stageLessons = lessons.filter(
        (l) => Number(l.stage_id) === firstOpenStage.stageId
      );
      const firstUncompleted =
        stageLessons.find((l) => !completedSet.has(Number(l.lesson_id))) ||
        stageLessons[0];
      resumeTarget = {
        type: "LESSON",
        stageId: firstOpenStage.stageId,
        lessonId: firstUncompleted ? Number(firstUncompleted.lesson_id) : null,
        lessonOrder: firstUncompleted ? Number(firstUncompleted.lesson_order) : 1,
      };
    }
  }

  const completedCount = requiredLessons.filter((l) =>
    completedSet.has(Number(l.lesson_id))
  ).length;

  await ensureProjectTables();
  await ensureCertificateDualTypeSchema();
  const [activeProjects] = await pool.execute(
    `SELECT pp.id, pp.title, pp.brief, pp.submission_rules, pp.passing_score, pp.is_active
     FROM program_projects pp
     WHERE pp.program_id = ?
       AND (pp.is_active = 1 OR EXISTS (
         SELECT 1 FROM program_project_submissions s
         WHERE s.user_id = ? AND s.program_id = pp.program_id AND s.project_id = pp.id
       ))
     ORDER BY pp.is_active DESC, pp.id DESC
     LIMIT 1`,
    [programId, userId]
  );
  const projectRow = activeProjects[0] || null;
  const hasProject = Boolean(projectRow);

  let projectStatus = "NOT_SUBMITTED";
  let projectApproved = false;
  let projectLatestScore = null;
  let projectFeedback = "";
  let projectMentorName = null;
  if (hasProject) {
    const [subRows] = await pool.execute(
      `SELECT s.status, s.total_score, s.feedback, COALESCE(mp.full_name, mu.email) AS mentor_name
       FROM program_project_submissions s
       LEFT JOIN users mu ON mu.id = COALESCE(s.reviewed_by, s.assigned_mentor_id)
       LEFT JOIN profiles mp ON mp.user_id = mu.id
       WHERE s.user_id = ? AND s.program_id = ?
       ORDER BY s.attempt_no DESC, s.id DESC LIMIT 1`,
      [userId, programId]
    );
    if (subRows.length > 0) {
      projectStatus = subRows[0].status;
      projectApproved = subRows[0].status === "APPROVED";
      projectLatestScore = subRows[0].total_score === null ? null : Number(subRows[0].total_score);
      projectFeedback = subRows[0].feedback || "";
      projectMentorName = subRows[0].mentor_name || null;
    }
    if (!projectApproved) {
      const [anyApproved] = await pool.execute(
        `SELECT total_score FROM program_project_submissions
         WHERE user_id = ? AND program_id = ? AND status = 'APPROVED'
         ORDER BY attempt_no DESC, id DESC LIMIT 1`,
        [userId, programId]
      );
      if (anyApproved.length > 0) {
        projectApproved = true;
        projectStatus = "APPROVED";
        if (projectLatestScore === null && anyApproved[0].total_score !== null) {
          projectLatestScore = Number(anyApproved[0].total_score);
        }
      }
    }
  }

  // Learning Progress strictly tracks learning materials (100% independent of Final Project)
  const rawProgressPercent =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const progressPercent = isActiveEnrollment && isHistoricallyCompleted ? 100 : rawProgressPercent;

  const [reviewRows] = await pool.execute(
    `SELECT id, rating, review_text FROM program_reviews WHERE user_id = ? AND program_id = ? LIMIT 1`,
    [userId, programId]
  );
  const [certRows] = await pool.execute(
    `SELECT id, certificate_type, certificate_code, public_verification_token
     FROM certificates
     WHERE user_id = ? AND program_id = ? AND status = 'ISSUED'`,
    [userId, programId]
  );

  const hasReviewed = reviewRows.length > 0;
  const completionCert = certRows.find((c) => (c.certificate_type || "COMPLETION") === "COMPLETION") || null;
  const achievementCert = certRows.find((c) => c.certificate_type === "ACHIEVEMENT") || null;
  const hasCompletionCertificate = Boolean(completionCert);
  const hasAchievementCertificate = Boolean(achievementCert);
  const hasCertificate = hasCompletionCertificate;

  const allLearningCompleted =
    isActiveEnrollment &&
    (isHistoricallyCompleted ||
      (totalCount > 0 &&
        completedCount >= totalCount &&
        (stageStates.length === 0 || allStagesCompleted)));

  const canClaimCompletion = allLearningCompleted && !hasCompletionCertificate;
  const canClaimAchievement =
    allLearningCompleted && hasProject && projectApproved && !hasAchievementCertificate;
  const canClaimCertificate = canClaimCompletion;

  return {
    enrolled: true,
    enrollmentId: Number(enrollment.id),
    enrollmentStatus: enrollment.status,
    enrolledAt: enrollment.enrolled_at,
    completedAt: enrollment.completed_at,
    progressAvailable: true,
    progressPercent,
    completedCount,
    totalCount,
    allLearningCompleted,
    hasProject,
    projectStatus,
    projectApproved,
    project: projectRow
      ? {
          projectId: Number(projectRow.id),
          title: projectRow.title,
          brief: projectRow.brief,
          submissionRules: projectRow.submission_rules || "",
          passingScore: Number(projectRow.passing_score ?? 75),
          status: projectStatus,
          latestScore: projectLatestScore,
          feedback: projectFeedback,
          mentorName: projectMentorName,
        }
      : null,
    completedLessonIds: [...completedSet],
    unlockedLessonIds,
    nextLessonId,
    stageStates,
    allStagesCompleted,
    learningState,
    resumeTarget,
    hasReviewed,
    hasCertificate,
    hasCompletionCertificate,
    hasAchievementCertificate,
    completionCertificateCode: completionCert?.certificate_code || null,
    achievementCertificateCode: achievementCert?.certificate_code || null,
    canClaimCertificate,
    canClaimCompletion,
    canClaimAchievement,
    completionValidatorAvailable: true,
  };
}
