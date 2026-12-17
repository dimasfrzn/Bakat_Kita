"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, Home, RotateCcw } from "lucide-react";

export default function GlobalError({ error, reset }) {
  useEffect(() => {
    console.error("[app-global-error]", error?.digest || error?.message || "UNKNOWN_ERROR");
  }, [error]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-16 sm:px-6 lg:px-8">
      <section className="w-full max-w-xl rounded-3xl border border-rose-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertTriangle className="h-8 w-8" aria-hidden="true" />
        </div>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-rose-600">
          Terjadi Kesalahan
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
          Halaman gagal dimuat
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Sistem mengalami kendala sementara saat memproses permintaan ini. Silakan muat ulang halaman atau kembali ke beranda.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white transition hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#105fbe]"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Coba Lagi
          </button>
          <Link
            href="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#105fbe]"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Ke Beranda
          </Link>
        </div>
      </section>
    </main>
  );
}
