import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { query } from "@/lib/db/query";
import StartLearningDemo from "@/components/career-paths/start-learning-demo";

export const instant = false;

export default async function CareerPathPage({ params }) {
  const { slug } = await params;
  await connection();
  const paths = await query(
    `SELECT id, slug, name, description
     FROM career_paths
     WHERE slug = ? AND is_active = 1
     LIMIT 1`,
    [slug]
  );

  if (paths.length === 0) notFound();
  const path = paths[0];
  const skills = await query(
    `SELECT s.id, s.name, s.description, ps.skill_type, ps.target_level
     FROM path_skills ps
     JOIN skills s ON s.id = ps.skill_id
     WHERE ps.career_path_id = ?
     ORDER BY CASE ps.skill_type WHEN 'CORE' THEN 0 ELSE 1 END, s.id ASC`,
    [path.id]
  );

  return (
    <main className="bk-page px-4 py-6 sm:px-6 sm:py-8">
      <article className="bk-surface mx-auto max-w-5xl p-5 sm:p-8">
        <Link href="/career-paths" className="text-sm font-semibold text-brand hover:underline">
          Kembali ke Career Path
        </Link>
        <p className="bk-eyebrow mt-7">Career Path</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{path.name}</h1>
        <p className="mt-5 max-w-3xl leading-7 text-body">
          {path.description || "Deskripsi jalur karier belum tersedia."}
        </p>
        <section className="mt-8 border-t border-[var(--bk-border)] pt-6">
          <h2 className="text-lg font-bold">Skill pada jalur ini</h2>
          {skills.length > 0 ? (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {skills.map((skill) => (
                <li
                  key={skill.id}
                  className="bk-card-interactive rounded-xl border border-[var(--bk-border)] bg-white p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-semibold">{skill.name}</span>
                    <span className="rounded-full bg-[var(--bk-primary-light)] px-2.5 py-1 text-xs font-semibold text-brand">
                      {skill.skill_type === "CORE" ? "Inti" : "Pendukung"}
                    </span>
                  </div>
                  {skill.description && <p className="mt-2 text-sm text-body">{skill.description}</p>}
                  <p className="mt-2 text-xs text-muted">Target level {skill.target_level}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-sm text-body">Informasi skill untuk jalur ini belum tersedia.</p>
          )}
        </section>
        <StartLearningDemo path={{ id: String(path.id), slug: path.slug, name: path.name }} />
      </article>
    </main>
  );
}
