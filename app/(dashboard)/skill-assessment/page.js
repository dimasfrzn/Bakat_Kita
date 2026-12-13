import { connection } from "next/server";
import { redirect } from "next/navigation";
import { query } from "@/lib/db/query";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import SkillAssessmentPreview from "@/components/skill-assessment/skill-assessment-preview";

export const instant = false;

export default async function SkillAssessmentPage({ searchParams }) {
  await connection();
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect("/skill-assessment", await searchParams));
  if (auth.user.role !== "USER") {
    return <main className="bk-page"><div className="bk-container py-12"><section className="bk-surface p-8"><h1 className="text-2xl font-bold text-ink">Halaman peserta</h1><p className="mt-3 text-body">Skill Assessment hanya tersedia untuk akun peserta.</p></section></div></main>;
  }

  let careerPaths = [];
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
      WHERE cp.is_active = 1
      ORDER BY cp.name ASC,
        CASE ps.skill_type WHEN 'CORE' THEN 0 WHEN 'SUPPORT' THEN 1 ELSE 2 END,
        s.name ASC`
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
  } catch (error) {
    console.error("Failed to load Skill Assessment path definitions:", error.message);
    loadError = true;
  }

  const params = await searchParams;
  const defaultPathSlug = typeof params?.path === "string" ? params.path : "";
  return <SkillAssessmentPreview careerPaths={careerPaths} loadError={loadError} defaultPathSlug={defaultPathSlug} />;
}
