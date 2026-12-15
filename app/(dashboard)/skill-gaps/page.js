import { redirect } from "next/navigation";
import { connection } from "next/server";
import { query } from "@/lib/db/query";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import SkillGapView from "@/components/skill-gaps/skill-gap-view";

export const instant = false;

export default async function SkillGapsPage({ searchParams }) {
  await connection();
  const params = await searchParams;
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect("/skill-gaps", params));
  if (auth.user.role !== "USER") {
    return (
      <main className="bk-page">
        <div className="bk-container py-12">
          <section className="bk-surface p-8">
            <h1 className="text-2xl font-bold text-ink">Skill Gap</h1>
            <p className="mt-3 text-body">Halaman ini hanya tersedia untuk akun peserta.</p>
          </section>
        </div>
      </main>
    );
  }

  let careerPaths = [];
  let defaultCareerPathId = "";
  const requestedCareerPathId =
    typeof params?.careerPathId === "string" && /^[1-9]\d*$/.test(params.careerPathId)
      ? params.careerPathId
      : "";
  const requestedPathSlug = typeof params?.path === "string" ? params.path : "";

  try {
    const pathRows = await query(
      "SELECT id, slug, name FROM career_paths WHERE is_active = 1 ORDER BY id ASC"
    );
    careerPaths = pathRows.map((row) => ({
      id: String(row.id),
      slug: row.slug,
      name: row.name,
    }));

    if (requestedCareerPathId && careerPaths.some((p) => p.id === requestedCareerPathId)) {
      defaultCareerPathId = requestedCareerPathId;
    } else if (requestedPathSlug) {
      const matched = careerPaths.find((p) => p.slug === requestedPathSlug);
      if (matched) defaultCareerPathId = matched.id;
    }

    if (!defaultCareerPathId && careerPaths.length > 0) {
      const latestCompleted = await query(
        `SELECT career_path_id
         FROM skill_assessment_attempts
         WHERE user_id = ? AND status = 'COMPLETED'
         ORDER BY completed_at DESC, id DESC
         LIMIT 1`,
        [auth.user.userId]
      );
      const latestId = latestCompleted[0]?.career_path_id
        ? String(latestCompleted[0].career_path_id)
        : "";
      defaultCareerPathId =
        careerPaths.find((p) => p.id === latestId)?.id || careerPaths[0].id;
    }
  } catch (error) {
    console.error("Failed to load Skill Gap career paths:", error.message);
  }

  return (
    <SkillGapView
      careerPaths={careerPaths}
      initialCareerPathId={defaultCareerPathId}
    />
  );
}
