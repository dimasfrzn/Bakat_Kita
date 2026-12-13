import Link from "next/link";
import { connection } from "next/server";
import { query } from "@/lib/db/query";

export const instant = false;

export default async function CareerPathsPage() {
  await connection();
  let careerPaths = [];
  let loadError = false;

  try {
    careerPaths = await query(
      `SELECT cp.id, cp.slug, cp.name, cp.description,
        COUNT(DISTINCT ps.skill_id) AS skill_count
       FROM career_paths cp
       LEFT JOIN path_skills ps ON ps.career_path_id = cp.id
       WHERE cp.is_active = 1
       GROUP BY cp.id, cp.slug, cp.name, cp.description
       ORDER BY cp.name ASC`
    );
  } catch (error) {
    console.error("Failed to load Career Paths:", error.message);
    loadError = true;
  }

  return <main className="bk-page"><div className="bk-container max-w-6xl py-6 sm:py-8">
    <nav aria-label="Breadcrumb" className="mb-6 flex gap-3 text-sm"><Link href="/dashboard" className="text-brand hover:underline">Dashboard</Link><span aria-hidden="true" className="text-muted">/</span><span className="font-medium text-ink">Career Path</span></nav>
    <header className="mb-8"><p className="bk-eyebrow">Jalur pengembangan</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Pilih Career Path</h1><p className="mt-3 max-w-2xl leading-7 text-body">Jalur karier aktif beserta skill dan target kompetensinya dari katalog BakatKita.</p></header>
    {loadError && <section className="bk-surface p-6" role="alert"><h2 className="font-semibold text-ink">Career Path belum dapat dimuat</h2><p className="mt-2 text-sm text-body">Terjadi kendala saat mengambil katalog. Coba muat ulang halaman.</p></section>}
    {!loadError && careerPaths.length === 0 && <section className="bk-surface p-6"><h2 className="font-semibold text-ink">Belum ada Career Path aktif</h2><p className="mt-2 text-sm text-body">Career Path akan muncul setelah tersedia di katalog.</p></section>}
    {careerPaths.length > 0 && <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{careerPaths.map((path) => <article key={path.id} className="bk-surface bk-card-interactive flex min-h-64 flex-col p-5 sm:p-6"><div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--bk-primary-light)] text-brand" aria-hidden="true">{path.name.slice(0, 1).toUpperCase()}</div><h2 className="mt-4 text-xl font-bold text-ink">{path.name}</h2><p className="mt-2 flex-1 text-sm leading-6 text-body">{path.description || "Deskripsi jalur ini belum tersedia."}</p><p className="mt-4 text-xs font-semibold text-muted">{Number(path.skill_count)} skill terdaftar</p><Link href={`/career-paths/${encodeURIComponent(path.slug)}`} className="bk-button-secondary mt-4 w-full">Lihat detail</Link></article>)}</div>}
  </div></main>;
}
