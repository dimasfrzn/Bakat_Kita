import Link from "next/link";
import { connection } from "next/server";
import { BookOpenCheck, Search } from "lucide-react";
import ProgramCatalogBrowser from "@/components/elearning/program-catalog-browser";
import { listPublicPrograms } from "@/lib/programs/catalog-service";

export default async function ProgramCatalogPage({ searchParams }) {
  await connection();
  const [programs, params] = await Promise.all([listPublicPrograms(), searchParams]);
  const requestedPath = Array.isArray(params?.category) ? params.category[0] : params?.category;
  const initialPathSlug = typeof requestedPath === "string" ? requestedPath : "all";

  return (
    <main className="public-page min-h-[60vh]">
        <section className="relative overflow-hidden bg-gradient-to-br from-sky-50 via-white to-cyan-50">
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 -top-32 h-80 w-80 rounded-full bg-public-sky/20 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
            <Link href="/" className="inline-flex min-h-10 items-center rounded-lg text-sm font-semibold text-slate-600 transition hover:text-public-royal focus-visible:outline-2 focus-visible:outline-public-royal">Beranda</Link>
            <div className="mt-7 max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white px-3 py-1.5 text-xs font-bold text-public-royal"><BookOpenCheck className="h-4 w-4" aria-hidden="true" />Katalog Program</span>
              <h1 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-public-navy sm:text-5xl">Pilih program untuk langkah belajarmu berikutnya</h1>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600 sm:text-lg">Jelajahi program yang tersedia. Nama, deskripsi, bidang, kurikulum, dan harga ditampilkan sesuai informasi yang dipublikasikan.</p>
            </div>
            <div className="mt-8 grid max-w-3xl gap-3 rounded-2xl border border-sky-200 bg-white p-4 text-sm leading-6 text-slate-700 sm:grid-cols-[auto_1fr] sm:items-center sm:p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-public-royal"><Search className="h-5 w-5" aria-hidden="true" /></span>
              <p>Gunakan pencarian atau filter bidang. Harga yang belum ditetapkan akan ditandai sebagai belum tersedia.</p>
            </div>
          </div>
        </section>
        <section id="program-katalog" className="mx-auto max-w-7xl px-4 py-9 sm:px-6 sm:py-12 lg:px-8 lg:py-14">
          <ProgramCatalogBrowser key={initialPathSlug} programs={programs} initialPathSlug={initialPathSlug} />
        </section>
    </main>
  );
}
