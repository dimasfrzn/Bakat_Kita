import { NextResponse } from "next/server";
import { getSessionUserById } from "@/lib/auth/user";
import { requireUser } from "@/lib/auth/require-user";
import pool from "@/lib/db/connection";
import { getParticipantDashboardOverview } from "@/lib/dashboard/dashboard-service";

export async function GET() {
  const auth = await requireUser();

  if (!auth.user) {
    return NextResponse.json(auth.error, { status: auth.status });
  }

  try {
    const user = await getSessionUserById(auth.user.userId);
    if (!user) {
      return NextResponse.json(
        { success: false, message: "Sesi tidak lagi terkait dengan akun yang tersedia." },
        { status: 401 }
      );
    }

    const [activeAttempts] = await pool.execute(
      `SELECT id, status, started_at
       FROM discovery_attempts
       WHERE user_id = ? AND status = 'IN_PROGRESS'
       ORDER BY started_at DESC, id DESC
       LIMIT 1`,
      [user.id]
    );

    const [completedAttempts] = await pool.execute(
      `SELECT id, status, started_at, completed_at,
              score_r, score_i, score_a, score_s, score_e, score_c
       FROM discovery_attempts
       WHERE user_id = ? AND status = 'COMPLETED'
       ORDER BY completed_at DESC, id DESC
       LIMIT 1`,
      [user.id]
    );

    const [pathRows] = await pool.execute(
      `SELECT cp.id,cp.slug,cp.name,cp.description,
         (SELECT COUNT(*) FROM path_skills ps WHERE ps.career_path_id=cp.id) required_skill_count,
         (SELECT COUNT(DISTINCT r.skill_id)
          FROM skill_assessment_results r
          JOIN skill_assessment_attempts a ON a.id=r.attempt_id
          WHERE a.user_id=? AND a.career_path_id=cp.id AND a.status='COMPLETED') assessed_skill_count,
         (SELECT COUNT(*) FROM skill_assessment_attempts a
          WHERE a.user_id=? AND a.career_path_id=cp.id) assessment_attempt_count,
         (SELECT MIN(a.deadline_at) FROM skill_assessment_attempts a
          WHERE a.user_id=? AND a.career_path_id=cp.id AND a.status='IN_PROGRESS'
            AND a.deadline_at IS NOT NULL) assessment_deadline,
         (SELECT a.completed_at FROM skill_assessment_attempts a
          WHERE a.user_id=? AND a.career_path_id=cp.id AND a.status='COMPLETED'
          ORDER BY a.completed_at DESC,a.id DESC LIMIT 1) latest_assessment_at,
         (SELECT e.status FROM enrollments e JOIN classes c ON c.id=e.class_id
          WHERE e.user_id=? AND c.career_path_id=cp.id
          ORDER BY CASE e.status WHEN 'ACTIVE' THEN 0 WHEN 'COMPLETED' THEN 1 ELSE 2 END,
            e.updated_at DESC,e.id DESC LIMIT 1) enrollment_status,
         (SELECT e.id FROM enrollments e JOIN classes c ON c.id=e.class_id
          WHERE e.user_id=? AND c.career_path_id=cp.id
          ORDER BY CASE e.status WHEN 'ACTIVE' THEN 0 WHEN 'COMPLETED' THEN 1 ELSE 2 END,
            e.updated_at DESC,e.id DESC LIMIT 1) enrollment_id,
         (SELECT r.status FROM roadmaps r
          JOIN enrollments e ON e.id=r.enrollment_id
          JOIN classes c ON c.id=e.class_id
          WHERE e.user_id=? AND c.career_path_id=cp.id
          ORDER BY CASE r.status WHEN 'ACTIVE' THEN 0 ELSE 1 END,r.created_at DESC,r.id DESC
          LIMIT 1) roadmap_status,
         (SELECT COUNT(*) FROM classes c WHERE c.career_path_id=cp.id AND c.status='PUBLISHED') published_class_count,
         (SELECT COUNT(*) FROM modules m JOIN classes c ON c.id=m.class_id
          WHERE c.career_path_id=cp.id AND c.status='PUBLISHED' AND m.is_active=1) published_module_count,
         (SELECT COUNT(*) FROM module_progress mp
          JOIN enrollments e ON e.id=mp.enrollment_id
          JOIN classes c ON c.id=e.class_id
          WHERE e.user_id=? AND c.career_path_id=cp.id) module_count,
         (SELECT COUNT(*) FROM module_progress mp
          JOIN enrollments e ON e.id=mp.enrollment_id
          JOIN classes c ON c.id=e.class_id
          WHERE e.user_id=? AND c.career_path_id=cp.id AND mp.status='COMPLETED') completed_module_count
       FROM career_paths cp
       WHERE cp.id IN (
         SELECT a.career_path_id FROM skill_assessment_attempts a WHERE a.user_id=?
         UNION
         SELECT c.career_path_id FROM enrollments e JOIN classes c ON c.id=e.class_id WHERE e.user_id=?
       )
       ORDER BY cp.name ASC`,
      [user.id, user.id, user.id, user.id, user.id, user.id, user.id, user.id, user.id, user.id, user.id]
    );

    const careerPaths = pathRows.map((path) => ({
      id: String(path.id),
      slug: path.slug,
      name: path.name,
      description: path.description,
      requiredSkillCount: Number(path.required_skill_count),
      assessedSkillCount: Number(path.assessed_skill_count),
      assessmentAttemptCount: Number(path.assessment_attempt_count),
      assessmentDeadline: path.assessment_deadline,
      latestAssessmentAt: path.latest_assessment_at,
      enrollmentStatus: path.enrollment_status,
      enrollmentId: path.enrollment_id == null ? null : String(path.enrollment_id),
      roadmapStatus: path.roadmap_status,
      hasPublishedClass: Number(path.published_class_count) > 0,
      hasPublishedModules: Number(path.published_module_count) > 0,
      moduleCount: Number(path.module_count),
      completedModuleCount: Number(path.completed_module_count),
    }));

    const [statusHistory] = await pool.execute(
      `SELECT c.career_path_id,sh.from_status,sh.to_status,sh.reason,sh.created_at
       FROM status_history sh
       JOIN enrollments e ON sh.entity_id=e.id
       JOIN classes c ON c.id=e.class_id
       WHERE sh.entity_type='ENROLLMENT' AND e.user_id=?
         AND c.career_path_id IN (
           SELECT a.career_path_id FROM skill_assessment_attempts a WHERE a.user_id=?
           UNION
           SELECT own_class.career_path_id FROM enrollments own_enrollment
             JOIN classes own_class ON own_class.id=own_enrollment.class_id
           WHERE own_enrollment.user_id=?
         )
       ORDER BY sh.created_at DESC,sh.id DESC`,
      [user.id, user.id, user.id]
    );
    const latestStatusByPath = new Map();
    for (const event of statusHistory) {
      const key = String(event.career_path_id);
      if (!latestStatusByPath.has(key)) latestStatusByPath.set(key, event);
    }
    for (const path of careerPaths) {
      const event = latestStatusByPath.get(path.id);
      if (event) path.latestStatusChange = event;
    }

    let latestCompleted = null;
    if (completedAttempts.length > 0) {
      const attempt = completedAttempts[0];
      const [recommendations] = await pool.execute(
        `SELECT dr.rank_no AS recommendationRank,
                dr.career_path_id AS careerPathId,
                dr.profile_version AS profileVersion,
                dr.correlation,
                dr.match_percent AS matchPercent,
                cp.slug,
                cp.name AS careerPathName,
                cp.is_active AS careerPathActive
         FROM discovery_recommendations dr
         JOIN career_paths cp ON cp.id = dr.career_path_id
         WHERE dr.attempt_id = ?
         ORDER BY dr.rank_no ASC`,
        [attempt.id]
      );

      latestCompleted = {
        id: String(attempt.id),
        startedAt: attempt.started_at,
        completedAt: attempt.completed_at,
        scores: {
          R: Number(attempt.score_r),
          I: Number(attempt.score_i),
          A: Number(attempt.score_a),
          S: Number(attempt.score_s),
          E: Number(attempt.score_e),
          C: Number(attempt.score_c),
        },
        recommendations: recommendations.map((recommendation) => ({
          ...recommendation,
          careerPathId: String(recommendation.careerPathId),
          recommendationRank: Number(recommendation.recommendationRank),
          profileVersion: Number(recommendation.profileVersion),
          correlation: Number(recommendation.correlation),
          matchPercent: Number(recommendation.matchPercent),
          careerPathActive: Boolean(recommendation.careerPathActive),
        })),
      };
    }

    const overview = await getParticipantDashboardOverview(user.id);

    return NextResponse.json({
      success: true,
      data: {
        userKey: String(user.id),
        summary: overview.summary,
        myPrograms: overview.myPrograms,
        recentActivities: overview.recentActivities,
        careerPaths,
        activeAttempt: activeAttempts[0]
          ? {
              id: String(activeAttempts[0].id),
              status: activeAttempts[0].status,
              startedAt: activeAttempts[0].started_at,
            }
          : null,
        latestCompleted,
      },
    });
  } catch (error) {
    console.error("Failed to load participant dashboard:", error.message);
    return NextResponse.json(
      { success: false, message: "Ringkasan dashboard gagal dimuat." },
      { status: 500 }
    );
  }
}
