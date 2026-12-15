"use client";

import Link from "next/link";
import { CheckCircle2, Sparkles } from "lucide-react";

export default function AccountCvReviewTab({ cvReviewStatus }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-extrabold text-public-navy">Review CV AI</h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Analisis struktur, kelengkapan pengalaman, kesesuaian ATS, dan relevansi CV terhadap bidang
          kariermu.
        </p>
      </div>

      <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm sm:p-8">
        {cvReviewStatus?.activeSubscription ? (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                Paket {cvReviewStatus.activeSubscription.planName} Aktif
              </span>
            </div>
            <h3 className="mt-3 text-lg font-extrabold text-public-navy">
              Sisa Kuota:{" "}
              {cvReviewStatus.activeSubscription.isUnlimited
                ? "Unlimited (Fair-Use)"
                : `${cvReviewStatus.activeSubscription.quotaRemaining} / ${cvReviewStatus.activeSubscription.quotaTotal} review`}
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Layanan Review CV AI siap digunakan melalui Workspace khusus. Unggah CV (PDF/DOCX) dan dapatkan
              evaluasi serta saran perbaikan dari Gemini AI.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/review-cv-ai/workspace"
                className="inline-flex h-11 items-center rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white shadow-sm hover:bg-[#0b4f9c]"
              >
                Buka Workspace Review CV AI
              </Link>
              <Link
                href="/review-cv-ai"
                className="inline-flex h-11 items-center rounded-xl border border-slate-200 px-5 text-sm font-bold text-public-navy hover:border-[#105fbe]"
              >
                Detail Layanan
              </Link>
            </div>
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-100 px-3 py-1 text-xs font-bold text-[#105fbe]">
                <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                Layanan Tersedia
              </span>
            </div>
            <h3 className="mt-3 text-lg font-extrabold text-public-navy">
              Persiapan Karier Lebih Matang dengan Review CV Berbasis AI
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
              Anda belum memiliki paket Review CV AI aktif. Pilih paket Starter, Professional, atau Ultimate
              untuk mulai menganalisis CV Anda secara terstruktur.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/review-cv-ai#paket-review-cv"
                className="inline-flex h-11 items-center rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white shadow-sm hover:bg-[#0b4f9c]"
              >
                Pilih Paket Review CV AI
              </Link>
              <Link
                href="/review-cv-ai/workspace"
                className="inline-flex h-11 items-center rounded-xl border border-slate-200 px-5 text-sm font-bold text-public-navy hover:border-[#105fbe]"
              >
                Lihat Riwayat Review
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
