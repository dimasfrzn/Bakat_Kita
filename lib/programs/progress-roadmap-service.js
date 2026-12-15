import "server-only";

import pool from "@/lib/db/connection";
import { resolveProgramImage } from "@/lib/programs/program-images";
import { ensureLearningStateTables } from "@/lib/programs/learning-state-schema";
import { syncUserSubscriptionAccess } from "@/lib/subscriptions/subscription-access-service";
import { getOrderedProgramLessons } from "@/lib/programs/progress-queries";
import { getProgramProgressSnapshot } from "@/lib/programs/progress-core";

export async function listUserEnrolledRoadmaps(userId) {
  await ensureLearningStateTables();
  await syncUserSubscriptionAccess(userId);

  const [rows] = await pool.execute(
    `SELECT p.id AS program_id, p.slug AS program_slug, p.title AS program_name,
            p.description AS program_description, p.image_url, cp.name AS career_path_name,
            e.status AS enrollment_status
     FROM enrollments e
     JOIN programs p ON p.id = e.program_id
     LEFT JOIN career_paths cp ON cp.id = p.career_path_id
     WHERE e.user_id = ? AND e.status IN ('ACTIVE', 'COMPLETED')
     ORDER BY FIELD(e.status, 'ACTIVE', 'COMPLETED'), e.updated_at DESC, e.id DESC`,
    [userId]
  );

  const results = [];
  for (const row of rows) {
    const programId = Number(row.program_id);
    const [snapshot, lessons] = await Promise.all([
      getProgramProgressSnapshot(userId, programId),
      getOrderedProgramLessons(programId),
    ]);
    const estimatedHours = Math.max(1, Math.round((lessons.length * 15) / 60));
    results.push({
      programId,
      slug: row.program_slug,
      name: row.program_name,
      description: row.program_description,
      image: resolveProgramImage(row.image_url, row.program_slug),
      careerPathName: row.career_path_name || "Program Belajar",
      enrollmentStatus: row.enrollment_status,
      totalLessons: lessons.length,
      estimatedHours,
      progress: snapshot,
      lessonsByStageId: lessons.reduce((acc, item) => {
        const sid = Number(item.stage_id);
        if (!acc[sid]) acc[sid] = [];
        acc[sid].push({
          id: Number(item.lesson_id),
          order: Number(item.lesson_order),
          title: item.lesson_title,
          description: item.description,
        });
        return acc;
      }, {}),
    });
  }

  return results;
}
