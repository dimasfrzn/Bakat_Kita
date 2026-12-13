"use client";

import { useEffect } from "react";

export default function ProgramCatalogError({ error, reset }) {
  useEffect(() => {
    console.error("[program-pages] failed to load catalog or detail", error?.digest || "NO_ERROR_DIGEST");
  }, [error]);

  return (
      <main className="public-page min-h-[60vh] px-4 py-12 sm:px-6 lg:px-8">
        <section className="mx-auto flex min-h-64 max-w-3xl flex-col items-center justify-center rounded-3xl border border-rose-200 bg-white p-6 text-center">
          <h1 className="text-xl font-bold text-public-navy">Program belum dapat dimuat</h1>
          <p className="mt-2 max-w-lg text-sm leading-6 text-slate-600">Terjadi kendala saat mengambil informasi program. Coba muat ulang halaman.</p>
          <button type="button" onClick={() => reset()} className="mt-5 min-h-11 rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal">Coba lagi</button>
        </section>
      </main>
  );
}
