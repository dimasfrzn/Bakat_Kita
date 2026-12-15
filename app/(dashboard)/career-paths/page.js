import { connection } from "next/server";
import { query } from "@/lib/db/query";
import CareerPathExplorer from "@/components/career-paths/career-path-explorer";

export const instant = false;

export default async function CareerPathsPage({ searchParams }) {
  await connection();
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
        ps.skill_type,
        ps.target_level
       FROM career_paths cp
       LEFT JOIN path_skills ps ON ps.career_path_id = cp.id
       LEFT JOIN skills s ON s.id = ps.skill_id
       WHERE cp.is_active = 1
         AND EXISTS (SELECT 1 FROM path_skills ps_req WHERE ps_req.career_path_id = cp.id)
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
          type: row.skill_type,
          targetLevel: row.target_level == null ? null : Number(row.target_level),
        });
      }
    }
    careerPaths = [...byPath.values()];
  } catch (error) {
    console.error("Failed to load Career Paths:", error.message);
    loadError = true;
  }

  const params = await searchParams;
  const initialSlug = typeof params?.path === "string" ? params.path : "";

  return (
    <CareerPathExplorer
      careerPaths={careerPaths}
      loadError={loadError}
      initialSlug={initialSlug}
    />
  );
}
