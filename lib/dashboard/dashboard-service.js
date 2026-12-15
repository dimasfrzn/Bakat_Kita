import "server-only";

import pool from "@/lib/db/connection";
import { listUserEnrolledRoadmaps } from "@/lib/programs/progress-service";
import { listUserActivities } from "@/lib/activity/log-activity";
import {
  getActiveSubscriptionSummary,
  syncUserSubscriptionAccess,
} from "@/lib/subscriptions/subscription-access-service";

export function buildProgramResumeHref(programItem) {
  const { programId, slug, progress } = programItem;
  const target = progress?.resumeTarget;
  const params = new URLSearchParams({
    programId: String(programId),
    programSlug: slug,
  });
  if (target?.stageId) params.set("stageId", String(target.stageId));
  if (target?.lessonId) params.set("lessonId", String(target.lessonId));
  if (target?.lessonOrder) params.set("lessonOrder", String(target.lessonOrder));
  if (
    target &&
    ["QUIZ_DRAFT", "QUIZ_FAILED", "QUIZ_PASSED", "QUIZ"].includes(target.type)
  ) {
    params.set("mode", "quiz");
  }
  return `/learning?${params.toString()}`;
}

export async function getParticipantDashboardOverview(userId) {
  const numericUserId = Number(userId);
  await syncUserSubscriptionAccess(numericUserId);

  const [enrolledRoadmaps, achievementRows, recentActivityData, activeSubscription] = await Promise.all([
    listUserEnrolledRoadmaps(numericUserId),
    pool.execute(
      `SELECT COUNT(*) AS cnt
       FROM user_achievements
       WHERE user_id = ? AND revoked_at IS NULL`,
      [numericUserId]
    ),
    listUserActivities(numericUserId, { page: 1, pageSize: 3 }),
    getActiveSubscriptionSummary(numericUserId),
  ]);

  // Deduplicate by programId just in case legacy data has multiple enrollment rows
  const uniqueByProgram = new Map();
  for (const item of enrolledRoadmaps) {
    if (!uniqueByProgram.has(item.programId)) {
      uniqueByProgram.set(item.programId, item);
    }
  }

  const myPrograms = [...uniqueByProgram.values()].map((item) => {
    const progress = item.progress || {};
    const totalLessons = Number(progress.totalCount ?? item.totalLessons ?? 0);
    const completedLessons = Number(progress.completedCount ?? 0);
    const allStagesCompleted = Boolean(progress.allStagesCompleted);
    const isCompleted =
      item.enrollmentStatus === "COMPLETED" ||
      (totalLessons > 0 && completedLessons >= totalLessons && allStagesCompleted);
    const progressPercent = isCompleted
      ? 100
      : Math.min(100, Math.max(0, Number(progress.progressPercent ?? 0)));

    return {
      programId: String(item.programId),
      slug: item.slug,
      title: item.name,
      categoryLabel: item.careerPathName || "Program Belajar",
      image: item.image,
      progressPercent,
      completedLessons,
      totalLessons,
      isCompleted,
      enrollmentStatus: isCompleted ? "COMPLETED" : item.enrollmentStatus,
      resumeUrl: buildProgramResumeHref(item),
    };
  });

  const ownedProgramsCount = myPrograms.length;
  const completedProgramsCount = myPrograms.filter((p) => p.isCompleted).length;
  const inProgressProgramsCount = ownedProgramsCount - completedProgramsCount;
  const earnedAchievementsCount = Number(achievementRows[0]?.[0]?.cnt || 0);

  return {
    summary: {
      ownedProgramsCount,
      inProgressProgramsCount,
      completedProgramsCount,
      earnedAchievementsCount,
    },
    activeSubscription,
    myPrograms,
    recentActivities: recentActivityData.items,
  };
}
