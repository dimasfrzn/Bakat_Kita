"use client";

import Link from "next/link";
import { useState } from "react";
import { CalendarDays } from "lucide-react";
import { formatRelativeActivityTime } from "@/components/dashboard/dashboard-view";

function formatFullDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

export default function ActivityHistoryView({ initialData }) {
  const [items, setItems] = useState(initialData.items || []);
  const [page, setPage] = useState(initialData.page || 1);
  const [hasMore, setHasMore] = useState(Boolean(initialData.hasMore));
  const [total, setTotal] = useState(Number(initialData.total || 0));
  const [loadingMore, setLoadingMore] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function handleLoadMore() {
    if (loadingMore || !hasMore) return;
    setLoadingMore(true);
    setErrorMessage("");
    const nextPage = page + 1;
    try {
      const res = await fetch(
        `/api/activities?page=${nextPage}&pageSize=${initialData.pageSize || 15}`,
        { credentials: "same-origin", cache: "no-store" }
      );
      const payload = await res.json().catch(() => null);
      if (!res.ok || !payload?.success) {
        setErrorMessage(
          payload?.message || "Gagal memuat riwayat aktivitas berikutnya."
        );
        return;
      }
      const nextData = payload.data;
      setItems((prev) => {
        const seen = new Set(prev.map((item) => item.id));
        const merged = [...prev];
        for (const item of nextData.items || []) {
          if (!seen.has(item.id)) merged.push(item);
        }
        return merged;
      });
      setPage(nextData.page);
      setHasMore(Boolean(nextData.hasMore));
      setTotal(Number(nextData.total || 0));
    } catch {
      setErrorMessage("Terjadi kesalahan jaringan saat memuat aktivitas.");
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <main className="min-h-[calc(100vh-68px)] bg-[var(--bk-secondary)] px-4 py-5 text-ink sm:px-7 sm:py-7">
      <div className="mx-auto max-w-5xl space-y-5">
        <nav className="text-sm text-slate-500" aria-label="Breadcrumb">
          <Link href="/dashboard" className="font-medium text-[#105fbe] hover:underline">
            Dashboard
          </Link>
          <span className="mx-2">/</span>
          <span className="font-semibold text-slate-800">Riwayat Aktivitas</span>
        </nav>

        <section className="rounded-2xl border border-[var(--bk-border)] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div className="flex items-start gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-[#105fbe]">
                <CalendarDays className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h1 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">
                  Riwayat Aktivitas
                </h1>
                <p className="mt-1 text-sm text-slate-600">
                  Seluruh catatan aktivitas belajarmu di BakatKita ({total}{" "}
                  aktivitas).
                </p>
              </div>
            </div>

            <Link
              href="/dashboard"
              className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-200 bg-white px-4 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
            >
              Kembali ke Dashboard
            </Link>
          </div>

          {items.length > 0 ? (
            <ol className="relative mt-6 space-y-4 before:absolute before:bottom-4 before:left-[7px] before:top-2 before:w-[2px] before:bg-emerald-500">
              {items.map((activity) => (
                <li
                  key={activity.id}
                  className="relative flex items-start gap-4 border-b border-slate-100 pb-4 last:border-b-0 last:pb-0"
                >
                  <span
                    className="relative z-[1] mt-1.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 border-emerald-500 bg-white"
                    aria-hidden="true"
                  >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  </span>
                  <div className="min-w-0 flex-1 sm:flex sm:items-start sm:justify-between sm:gap-6">
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-slate-950">
                        {activity.title}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-600">
                        {activity.detail}
                      </p>
                    </div>
                    <div className="mt-1 shrink-0 text-left sm:mt-0 sm:text-right">
                      <time
                        className="block text-xs font-semibold text-slate-600 sm:text-sm"
                        dateTime={activity.createdAt}
                      >
                        {formatRelativeActivityTime(activity.createdAt)}
                      </time>
                      <span className="block text-xs text-slate-400">
                        {formatFullDate(activity.createdAt)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          ) : (
            <div className="mt-6 rounded-xl bg-slate-50 p-6 text-center">
              <p className="text-sm font-semibold text-slate-900">
                Belum ada riwayat aktivitas
              </p>
              <p className="mt-1 text-sm text-slate-600">
                Mulai jelajahi Career Discovery, Skill Assessment, atau Program
                Belajar untuk mencatat aktivitasmu.
              </p>
            </div>
          )}

          {errorMessage ? (
            <p className="mt-4 text-sm font-medium text-rose-600" role="alert">
              {errorMessage}
            </p>
          ) : null}

          {hasMore ? (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-blue-200 bg-white px-6 text-sm font-bold text-[#105fbe] transition hover:border-[#105fbe] hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingMore ? "Memuat..." : "Muat Lebih Banyak"}
              </button>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
