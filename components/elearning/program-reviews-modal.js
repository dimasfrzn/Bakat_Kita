"use client";

import { useEffect, useState } from "react";
import { LoaderCircle, Star, X } from "lucide-react";

const AVATAR_TONES = [
  "bg-slate-600 text-white",
  "bg-teal-600 text-white",
  "bg-indigo-600 text-white",
  "bg-sky-700 text-white",
  "bg-amber-600 text-white",
];

const RATING_FILTERS = [
  { value: "all", label: "Semua" },
  { value: 5, label: "5" },
  { value: 4, label: "4" },
  { value: 3, label: "3" },
  { value: 2, label: "2" },
  { value: 1, label: "1" },
];

const SORT_OPTIONS = [
  { value: "newest", label: "Terbaru" },
  { value: "oldest", label: "Terlama" },
  { value: "highest", label: "Rating Tertinggi" },
  { value: "lowest", label: "Rating Terendah" },
];

const PAGE_LIMIT = 4;

function StarText({ rating }) {
  const value = Number.isFinite(Number(rating))
    ? Math.min(5, Math.max(0, Math.round(Number(rating))))
    : 0;
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} dari 5 bintang`}>
      {Array.from({ length: 5 }, (_, index) => (
        <Star
          key={index}
          className={`h-4 w-4 ${index < value ? "fill-amber-400 text-amber-500" : "text-slate-300"}`}
          aria-hidden="true"
        />
      ))}
    </span>
  );
}

function ReviewerAvatar({ label, index }) {
  const initial = (String(label || "P").trim().charAt(0) || "P").toUpperCase();
  const tone = AVATAR_TONES[index % AVATAR_TONES.length];
  return (
    <span
      aria-hidden="true"
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${tone}`}
    >
      {initial}
    </span>
  );
}

function buildPageNumbers(currentPage, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  const pages = [1];
  const start = Math.max(2, currentPage - 1);
  const end = Math.min(totalPages - 1, currentPage + 1);
  if (start > 2) pages.push("ellipsis-left");
  for (let p = start; p <= end; p += 1) pages.push(p);
  if (end < totalPages - 1) pages.push("ellipsis-right");
  pages.push(totalPages);
  return pages;
}

export default function ProgramReviewsModal({
  isOpen,
  onClose,
  programId,
  hasRealReviews,
  averageRating,
  totalReviews,
  distribution,
  previewFallbackReviews = [],
}) {
  const [ratingFilter, setRatingFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_LIMIT,
    totalItems: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event) {
      if (event.key === "Escape") onClose();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen || !hasRealReviews) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function fetchReviews() {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams({
          scope: "public",
          sort: sortOrder,
          page: String(page),
          limit: String(PAGE_LIMIT),
        });
        if (ratingFilter !== "all") {
          params.set("rating", String(ratingFilter));
        }

        const res = await fetch(
          `/api/programs/${programId}/reviews?${params.toString()}`,
          { cache: "no-store", signal: controller.signal }
        );
        const payload = await res.json().catch(() => null);
        if (!res.ok || !payload?.success || !payload.data) {
          throw new Error(payload?.message || "Ulasan belum dapat dimuat.");
        }
        if (!cancelled) {
          setItems(payload.data.items || []);
          setPagination(
            payload.data.pagination || {
              page: 1,
              limit: PAGE_LIMIT,
              totalItems: 0,
              totalPages: 1,
            }
          );
        }
      } catch (err) {
        if (err?.name !== "AbortError" && !cancelled) {
          setError(err instanceof Error ? err.message : "Ulasan belum dapat dimuat.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchReviews();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [isOpen, programId, hasRealReviews, ratingFilter, sortOrder, page]);

  if (!isOpen) return null;

  let activeItems = items;
  let activePagination = pagination;
  if (!hasRealReviews) {
    const filtered = previewFallbackReviews.filter((item) =>
      ratingFilter === "all" ? true : Number(item.rating) === Number(ratingFilter)
    );
    const sorted = [...filtered].sort((a, b) => {
      if (sortOrder === "oldest") {
        return new Date(a.createdAt) - new Date(b.createdAt);
      }
      if (sortOrder === "highest") {
        return b.rating - a.rating || new Date(b.createdAt) - new Date(a.createdAt);
      }
      if (sortOrder === "lowest") {
        return a.rating - b.rating || new Date(b.createdAt) - new Date(a.createdAt);
      }
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
    const totalItems = sorted.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_LIMIT));
    const safePage = Math.min(page, totalPages);
    const startIndex = (safePage - 1) * PAGE_LIMIT;
    activeItems = sorted.slice(startIndex, startIndex + PAGE_LIMIT);
    activePagination = {
      page: safePage,
      limit: PAGE_LIMIT,
      totalItems,
      totalPages,
    };
  }

  const formattedAverage =
    averageRating === null || averageRating === undefined
      ? "0,0"
      : Number(averageRating).toLocaleString("id-ID", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        });

  const pageNumbers = buildPageNumbers(activePagination.page, activePagination.totalPages);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="all-reviews-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-[2px] sm:p-5"
    >
      <div className="relative flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.28)]">
        {/* HEADER */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:px-7 sm:py-5">
          <div>
            <h2
              id="all-reviews-modal-title"
              className="text-xl font-extrabold text-public-navy sm:text-2xl"
            >
              Semua Ulasan Peserta
            </h2>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              {totalReviews} ulasan dari peserta yang telah menyelesaikan program.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal semua ulasan"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-public-navy"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* BODY */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7">
          <div className="grid items-start gap-6 lg:grid-cols-[270px_minmax(0,1fr)]">
            {/* KOLOM KIRI: RINGKASAN RATING KESELURUHAN */}
            <aside
              className="rounded-2xl border border-slate-200 bg-[#fbfdff] p-5"
              aria-label="Ringkasan rating keseluruhan"
            >
              <div className="text-center">
                <span className="text-5xl font-extrabold tracking-tight text-public-navy">
                  {formattedAverage}
                </span>
                <div className="mt-2 flex justify-center">
                  <StarText rating={averageRating} />
                </div>
                <p className="mt-1.5 text-xs font-semibold text-slate-600">
                  ({totalReviews} ulasan)
                </p>
              </div>

              <ul className="mt-5 space-y-2 border-t border-slate-200 pt-4">
                {[5, 4, 3, 2, 1].map((ratingValue) => {
                  const count = distribution?.[ratingValue] || 0;
                  const percentage = totalReviews
                    ? Math.round((count / totalReviews) * 100)
                    : 0;
                  return (
                    <li
                      key={ratingValue}
                      className="grid grid-cols-[1rem_1rem_minmax(0,1fr)_2.25rem] items-center gap-1.5 text-xs text-slate-600"
                    >
                      <span className="font-semibold">{ratingValue}</span>
                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" aria-hidden="true" />
                      <span className="h-2 overflow-hidden rounded-full bg-slate-200/70" aria-label={`${percentage}%`}>
                        <span
                          className="block h-full rounded-full bg-[#105fbe]"
                          style={{ width: `${percentage}%` }}
                        />
                      </span>
                      <span className="text-right font-medium">{percentage}%</span>
                    </li>
                  );
                })}
              </ul>
            </aside>

            {/* KOLOM KANAN: FILTER, SORT, DAFTAR ULASAN, & PAGINATION */}
            <div className="min-w-0 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 p-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-xs font-bold text-slate-700">Filter Rating:</span>
                  {RATING_FILTERS.map((filterItem) => {
                    const active = ratingFilter === filterItem.value;
                    return (
                      <button
                        key={String(filterItem.value)}
                        type="button"
                        onClick={() => {
                          setRatingFilter(filterItem.value);
                          setPage(1);
                        }}
                        aria-pressed={active}
                        className={`inline-flex min-h-8 items-center gap-1 rounded-lg px-2.5 text-xs font-bold transition ${
                          active
                            ? "bg-[#105fbe] text-white shadow-2xs"
                            : "border border-slate-200 bg-white text-slate-700 hover:border-sky-300"
                        }`}
                      >
                        <span>{filterItem.label}</span>
                        {filterItem.value !== "all" && (
                          <Star
                            className={`h-3 w-3 ${
                              active ? "fill-amber-300 text-amber-300" : "fill-amber-400 text-amber-500"
                            }`}
                            aria-hidden="true"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                  <span>Urutkan:</span>
                  <select
                    value={sortOrder}
                    onChange={(event) => {
                      setSortOrder(event.target.value);
                      setPage(1);
                    }}
                    className="min-h-8 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-semibold text-public-navy focus:border-[#105fbe] focus:outline-none"
                  >
                    {SORT_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              {hasRealReviews && loading ? (
                <div className="flex min-h-48 items-center justify-center rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600">
                  <LoaderCircle className="mr-2 h-4 w-4 animate-spin text-[#105fbe]" aria-hidden="true" />
                  Memuat ulasan peserta...
                </div>
              ) : hasRealReviews && error ? (
                <p role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                  {error}
                </p>
              ) : activeItems.length === 0 ? (
                <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
                  {ratingFilter === "all"
                    ? "Belum ada ulasan terverifikasi untuk program ini."
                    : `Belum ada ulasan dengan rating ${ratingFilter} bintang.`}
                </div>
              ) : (
                <ul className="space-y-3">
                  {activeItems.map((review, index) => (
                    <li
                      key={`${review.id ?? review.createdAt}-${index}`}
                      className="rounded-2xl border border-slate-200 bg-white p-4"
                    >
                      <div className="flex items-start gap-3.5">
                        <ReviewerAvatar label={review.reviewerLabel} index={index} />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-sm font-bold text-public-navy">
                              {review.reviewerLabel}
                            </p>
                            {review.createdAt && (
                              <time className="text-xs text-slate-500" dateTime={review.createdAt}>
                                {new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(
                                  new Date(review.createdAt)
                                )}
                              </time>
                            )}
                          </div>
                          <div className="mt-1">
                            <StarText rating={review.rating} />
                          </div>
                          <p className="mt-2 whitespace-pre-line break-words text-sm leading-6 text-slate-700">
                            {review.comment}
                          </p>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}

              {/* PAGINATION */}
              {!(hasRealReviews && (loading || error)) && activePagination.totalItems > 0 && (
                <nav
                  aria-label="Navigasi halaman ulasan"
                  className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4"
                >
                  <p className="text-xs text-slate-600">
                    Menampilkan {activeItems.length} dari {activePagination.totalItems} ulasan
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={activePagination.page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="min-h-8 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      Sebelumnya
                    </button>

                    {pageNumbers.map((pageToken, idx) =>
                      typeof pageToken === "number" ? (
                        <button
                          key={pageToken}
                          type="button"
                          onClick={() => setPage(pageToken)}
                          aria-current={pageToken === activePagination.page ? "page" : undefined}
                          className={`min-h-8 min-w-8 rounded-lg px-2.5 text-xs font-bold transition ${
                            pageToken === activePagination.page
                              ? "bg-[#105fbe] text-white"
                              : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                          }`}
                        >
                          {pageToken}
                        </button>
                      ) : (
                        <span key={`${pageToken}-${idx}`} className="px-1 text-xs text-slate-400">
                          ...
                        </span>
                      )
                    )}

                    <button
                      type="button"
                      disabled={activePagination.page >= activePagination.totalPages}
                      onClick={() =>
                        setPage((p) => Math.min(activePagination.totalPages, p + 1))
                      }
                      className="min-h-8 rounded-lg border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                    >
                      Berikutnya
                    </button>
                  </div>
                </nav>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
