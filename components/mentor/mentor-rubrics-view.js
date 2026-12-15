"use client";

import { Info, ListChecks } from "lucide-react";

export default function MentorRubricsView({ initialItems = [] }) {
  return (
    <div className="space-y-5">
      <div className="flex items-start gap-3 rounded-2xl border border-sky-200 bg-sky-50/80 p-4 text-xs leading-5 text-slate-700">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#105fbe]" aria-hidden="true" />
        <div>
          <p className="font-extrabold text-public-navy">
            Referensi Rubrik Penilaian Master
          </p>
          <p className="mt-0.5">
            Daftar project dan bobot rubrik berikut ditetapkan oleh Administrator sebagai standar
            penilaian. Mentor menggunakan rubrik ini saat mengevaluasi submission peserta di menu
            Antrean Review.
          </p>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {initialItems.map((proj) => (
          <div
            key={proj.id}
            className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-bold text-[#105fbe]">
                    {proj.categoryLabel}
                  </span>
                  <h2 className="mt-1.5 flex items-center gap-2 text-base font-extrabold text-public-navy">
                    <ListChecks className="h-4 w-4 shrink-0 text-[#105fbe]" aria-hidden="true" />
                    <span>{proj.title}</span>
                  </h2>
                </div>
              </div>

              <p className="mt-2 line-clamp-3 text-xs leading-5 text-slate-600">{proj.brief}</p>

              <div className="mt-3 flex flex-wrap gap-2 text-[11px] font-bold">
                <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-emerald-800">
                  Skor Lulus Min: {proj.passingScore}
                </span>
                <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-slate-600">
                  {proj.submissionCount} submission masuk
                </span>
              </div>

              <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs">
                {(proj.rubrics || []).map((r) => (
                  <li key={r.id} className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-700">{r.name}</span>
                    <span className="font-extrabold text-[#105fbe]">{r.weightPercent}%</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
