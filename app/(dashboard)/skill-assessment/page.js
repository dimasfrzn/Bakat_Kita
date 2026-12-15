import { connection } from "next/server";
import { redirect } from "next/navigation";
import { query } from "@/lib/db/query";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { getLevelLabelForScore } from "@/lib/skill-assessment/rules";
import { CAREER_ECOSYSTEM_READY_SQL } from "@/lib/career/readiness-service";
import SkillAssessmentPreview from "@/components/skill-assessment/skill-assessment-preview";

export const instant = false;

export default async function SkillAssessmentPage({ searchParams }) {
  await connection();
  const params = await searchParams;
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect("/skill-assessment", params));
  if (auth.user.role !== "USER") {
    return (
      <main className="bk-page">
        <div className="bk-container py-12">
          <section className="bk-surface p-8">
            <h1 className="text-2xl font-bold text-ink">Halaman peserta</h1>
            <p className="mt-3 text-body">Skill Assessment hanya tersedia untuk akun peserta.</p>
          </section>
        </div>
      </main>
    );
  }

  let careerPaths = [];
  let openAttempts = [];
  let completedHistory = [];
  let loadError = false;

  try {
    const rows = await query(
      `SELECT
        cp.id AS career_path_id,
        cp.slug,
        cp.name AS career_path_name,
        cp.description AS career_path_description,
        s.id AS skill_id,
        s.name AS skill_name,
        s.description AS skill_description,
        ps.skill_type,
        ps.target_level
      FROM career_paths cp
      LEFT JOIN path_skills ps ON ps.career_path_id = cp.id
      LEFT JOIN skills s ON s.id = ps.skill_id
      WHERE ${CAREER_ECOSYSTEM_READY_SQL}
      ORDER BY cp.id ASC,
        CASE ps.skill_type WHEN 'CORE' THEN 0 WHEN 'SUPPORT' THEN 1 ELSE 2 END,
        s.id ASC`
    );

    const byPath = new Map();
    for (const row of rows) {
      if (!byPath.has(row.career_path_id)) {
        byPath.set(row.career_path_id, {
          id: String(row.career_path_id),
          slug: row.slug,
          name: row.career_path_name,
          description: row.career_path_description,
          skills: [],
        });
      }

      if (row.skill_id !== null) {
        byPath.get(row.career_path_id).skills.push({
          id: String(row.skill_id),
          name: row.skill_name,
          description: row.skill_description,
          type: row.skill_type,
          targetLevel: row.target_level,
        });
      }
    }
    careerPaths = [...byPath.values()];

    const openRows = await query(
      `SELECT
        a.id AS attempt_id,
        a.career_path_id,
        cp.slug AS career_path_slug,
        cp.name AS career_path_name,
        COUNT(ans.skill_question_id) AS total_questions,
        SUM(CASE WHEN ans.selected_option_id IS NOT NULL THEN 1 ELSE 0 END) AS answered_count,
        DATE_FORMAT(a.deadline_at, '%Y-%m-%dT%H:%i:%sZ') AS deadline_at
       FROM skill_assessment_attempts a
       JOIN career_paths cp ON cp.id = a.career_path_id
       LEFT JOIN skill_assessment_answers ans ON ans.attempt_id = a.id
       WHERE a.user_id = ? AND a.status = 'IN_PROGRESS'
       GROUP BY a.id, a.career_path_id, cp.slug, cp.name, a.deadline_at
       ORDER BY a.started_at DESC, a.id DESC`,
      [auth.user.userId]
    );
    openAttempts = openRows.map((row) => ({
      attemptId: String(row.attempt_id),
      careerPathId: String(row.career_path_id),
      careerPathSlug: row.career_path_slug,
      careerPathName: row.career_path_name,
      totalQuestions: Number(row.total_questions || 0),
      answeredCount: Number(row.answered_count || 0),
      deadlineAt: row.deadline_at || null,
    }));

    const historyRows = await query(
      `SELECT
        a.id AS attempt_id,
        a.career_path_id,
        cp.slug AS career_path_slug,
        cp.name AS career_path_name,
        DATE_FORMAT(a.completed_at, '%Y-%m-%dT%H:%i:%sZ') AS completed_at,
        COALESCE(SUM(r.correct_count), 0) AS total_correct,
        COALESCE(SUM(r.total_count), 0) AS total_questions
       FROM skill_assessment_attempts a
       JOIN career_paths cp ON cp.id = a.career_path_id
       LEFT JOIN skill_assessment_results r ON r.attempt_id = a.id
       WHERE a.user_id = ? AND a.status = 'COMPLETED'
       GROUP BY a.id, a.career_path_id, cp.slug, cp.name, a.completed_at
       ORDER BY a.completed_at DESC, a.id DESC
       LIMIT 15`,
      [auth.user.userId]
    );
    completedHistory = historyRows.map((row) => {
      const totalCorrect = Number(row.total_correct || 0);
      const totalQuestions = Number(row.total_questions || 0);
      const overallScore = totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0;
      return {
        attemptId: String(row.attempt_id),
        careerPathId: String(row.career_path_id),
        careerPathSlug: row.career_path_slug,
        careerPathName: row.career_path_name,
        completedAt: row.completed_at || null,
        totalCorrect,
        totalQuestions,
        overallScore,
        levelLabel: getLevelLabelForScore(overallScore),
      };
    });
  } catch (error) {
    console.error("Failed to load Skill Assessment data:", error.message);
    loadError = true;
  }

  const defaultPathSlug = typeof params?.path === "string" ? params.path : "";
  const autostart = params?.autostart === "1";
  const initialAttemptId =
    typeof params?.attemptId === "string" && /^[1-9]\d*$/.test(params.attemptId)
      ? params.attemptId
      : "";

  return (
    <SkillAssessmentPreview
      careerPaths={careerPaths}
      openAttempts={openAttempts}
      completedHistory={completedHistory}
      loadError={loadError}
      defaultPathSlug={defaultPathSlug}
      autostart={autostart}
      initialAttemptId={initialAttemptId}
    />
  );
}
