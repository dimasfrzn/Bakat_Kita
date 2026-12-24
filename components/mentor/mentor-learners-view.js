"use client";

import { useState } from "react";
import { Search, Users } from "lucide-react";

const STATUS_BADGE = {
  SUBMITTED: "bg-amber-100 text-amber-800",
  IN_REVIEW: "bg-sky-100 text-[#105fbe]",
  REVISION_NEEDED: "bg-rose-100 text-rose-800",
  APPROVED: "bg-emerald-100 text-emerald-800",
};

function formatDateWib(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return `${new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(d)}`;
}

export default function MentorLearnersView({ initialItems = [] }) {
  const [items, setItems] = useState(initialItems);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSearch(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      if (search.trim()) sp.set("search", search.trim());
      const res = await fetch(`/api/mentor/learners?${sp.toString()}`, { cache: "no-store" });
      const json = await res.json().catch(() => null);
      if (res.ok && json?.success) {
        setItems(json.data?.items || []);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-[#105fbe]">
            <Users className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-public-navy sm:text-base">
              Peserta Pengumpul Project
            </h2>
            <p className="text-xs text-slate-500">
              Pantau progres attempt revisi dan skor terbaik peserta di setiap program.
            </p>
          </div>
        </div>

        <form onSubmit={handleSearch} className="flex gap-2">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari peserta atau program..."
              className="h-9 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-xs text-public-navy"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="h-9 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white hover:bg-slate-800"
          >
            Cari
          </button>
        </form>
      </div>

      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_6px_20px_rgba(16,43,85,.04)]">
        {/* TAMPILAN MOBILE (< md): CARD STACK */}
        <div className="divide-y divide-slate-100 md:hidden">
          {items.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-500">
              Belum ada peserta yang mengumpulkan project.
            </p>
          ) : (
            items.map((row) => (
              <div key={`${row.userId}-${row.programId}`} className="space-y-2.5 p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-public-navy">{row.learnerName}</p>
                    <p className="break-all text-[11px] text-slate-500">{row.learnerEmail}</p>
                  </div>
                  <span
                    className={`inline-flex shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      STATUS_BADGE[row.latestStatus] || "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {row.latestStatus}
                  </span>
                </div>
                <p className="text-xs font-semibold text-public-navy">{row.programTitle}</p>
                <div className="grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-[11px]">
                  <div>
                    <p className="text-slate-500">Attempt</p>
                    <p className="font-bold text-slate-700">{row.totalAttempts}x</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Skor Terbaik</p>
                    <p className="font-extrabold text-[#105fbe]">
                      {row.bestScore !== null ? row.bestScore : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-slate-500">Terakhir Kirim</p>
                    <p className="font-medium text-slate-600">{formatDateWib(row.lastSubmittedAt)}</p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* TAMPILAN DESKTOP (md: KE ATAS): TETAP TABEL */}
        <div className="hidden w-full overflow-x-auto md:block">
          <table className="w-full min-w-max border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3">Peserta</th>
                <th className="px-4 py-3">Program</th>
                <th className="px-4 py-3">Attempt</th>
                <th className="px-4 py-3">Skor Terbaik</th>
                <th className="px-4 py-3">Status Terakhir</th>
                <th className="px-4 py-3">Terakhir Kirim</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-sm text-slate-500">
                    Belum ada peserta yang mengumpulkan project.
                  </td>
                </tr>
              ) : (
                items.map((row) => (
                  <tr key={`${row.userId}-${row.programId}`} className="hover:bg-sky-50/40">
                    <td className="px-4 py-3">
                      <p className="font-bold text-public-navy">{row.learnerName}</p>
                      <p className="text-[11px] text-slate-500">{row.learnerEmail}</p>
                    </td>
                    <td className="px-4 py-3 font-semibold text-public-navy">
                      {row.programTitle}
                    </td>
                    <td className="px-4 py-3 font-bold text-slate-600">{row.totalAttempts}x</td>
                    <td className="px-4 py-3 font-extrabold text-[#105fbe]">
                      {row.bestScore !== null ? row.bestScore : "-"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                          STATUS_BADGE[row.latestStatus] || "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {row.latestStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {formatDateWib(row.lastSubmittedAt)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
