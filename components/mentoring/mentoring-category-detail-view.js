"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Tag,
} from "lucide-react";
import MentoringCheckoutModal from "@/components/mentoring/mentoring-checkout-modal";
import { formatIdr } from "@/components/mentoring/mentoring-status-badge";
import { CATEGORY_DETAILS_MAP } from "@/lib/mentoring/mentoring-category-meta";

function todayWibString() {
  const now = new Date();
  const wib = new Date(now.getTime() + 7 * 60 * 60 * 1000);
  return wib.toISOString().slice(0, 10);
}

export default function MentoringCategoryDetailView({
  category,
  initialMentors = [],
  isAuthenticated = false,
  allowLocalSimulation = false,
}) {
  const router = useRouter();
  const meta = CATEGORY_DETAILS_MAP[category.code] || {};
  const bannerSrc = meta.detailBanner || "/images/mentoring/detail-banner.png";
  const [selectedMentor, setSelectedMentor] = useState(initialMentors[0] || null);
  const [dateWib, setDateWib] = useState(todayWibString);
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [slotNotice, setSlotNotice] = useState("");
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [slotRefreshKey, setSlotRefreshKey] = useState(0);

  const hasValidDate = Boolean(
    selectedMentor && /^\d{4}-\d{2}-\d{2}$/.test(dateWib) && Number(dateWib.slice(0, 4)) >= 2024
  );
  const visibleSlots = hasValidDate ? slots : [];
  const visibleSlotNotice = hasValidDate ? slotNotice : "";

  useEffect(() => {
    if (!hasValidDate) {
      return;
    }
    let active = true;
    async function loadSlots() {
      setLoadingSlots(true);
      setSlotNotice("");
      setSelectedSlot(null);
      try {
        const qs = new URLSearchParams({
          date: dateWib,
          categoryCode: category.code,
        });
        const res = await fetch(
          `/api/mentoring/mentors/${selectedMentor.mentorUserId}/slots?${qs.toString()}`
        );
        const json = await res.json();
        if (!active) return;
        if (!res.ok || !json?.success) {
          setSlots([]);
          setSlotNotice(json?.message || "Gagal memuat jadwal mentor.");
          return;
        }
        setSlots(json.slots || []);
        if (json.dailyLimitReached) {
          setSlotNotice("Kuota sesi harian mentor pada tanggal ini sudah penuh.");
        } else if ((json.slots || []).length === 0) {
          setSlotNotice("Belum ada slot tersedia pada tanggal ini.");
        }
      } catch {
        if (active) setSlotNotice("Gagal memuat slot ketersediaan.");
      } finally {
        if (active) setLoadingSlots(false);
      }
    }
    loadSlots();
    return () => {
      active = false;
    };
  }, [hasValidDate, selectedMentor, dateWib, category.code, slotRefreshKey]);

  function handleOpenCheckout() {
    if (!isAuthenticated) {
      router.push(
        `/login?redirect=${encodeURIComponent(`/mentoring/${meta.slug || category.code.toLowerCase()}`)}`
      );
      return;
    }
    if (!selectedMentor || !selectedSlot) return;
    setCheckoutOpen(true);
  }

  return (
    <main className="min-h-screen overflow-x-clip bg-[#f4f9ff] pb-16 pt-6 sm:pt-8">
      <div className="mx-auto max-w-6xl space-y-6 px-4 sm:px-6 lg:px-8">
        {/* 1. HERO BANNER */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#042d72] via-[#0d57bf] to-[#1c7be6] text-white shadow-[0_18px_42px_rgba(10,64,148,0.22)]">
          <svg
            aria-hidden="true"
            viewBox="0 0 900 300"
            className="pointer-events-none absolute inset-0 h-full w-full opacity-45"
            preserveAspectRatio="none"
          >
            <path
              d="M440 290 C580 195, 750 230, 900 170"
              fill="none"
              stroke="rgba(165, 224, 255, 0.75)"
              strokeWidth="4"
            />
            <ellipse
              cx="765"
              cy="240"
              rx="220"
              ry="40"
              fill="none"
              stroke="rgba(147, 210, 255, 0.4)"
              strokeWidth="2.5"
            />
          </svg>

          <div className="relative grid items-center gap-6 px-6 pt-7 sm:px-10 sm:pt-9 lg:grid-cols-[1.25fr_0.75fr] lg:gap-4 lg:py-0">
            <div className="z-10 pb-2 lg:py-9">
              <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                {category.name}
              </h1>
              <p className="mt-2.5 max-w-xl text-sm leading-6 text-sky-100 sm:text-base">
                {category.description || meta.tagline}
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-slate-950/20 px-3.5 py-2 text-white">
                  <Clock className="h-4 w-4 text-sky-200" aria-hidden="true" />
                  Durasi {category.durationMinutes} Menit
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-slate-950/20 px-3.5 py-2 text-white">
                  <ShieldCheck className="h-4 w-4 text-sky-200" aria-hidden="true" />
                  Jaminan Refund H-6 Jam
                </span>
                <Link
                  href="/mentoring"
                  className="inline-flex items-center rounded-xl border border-white/40 bg-white/10 px-3.5 py-2 text-white transition hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  Lihat Semua Layanan
                </Link>
              </div>
            </div>

            <div className="relative flex items-end justify-center lg:h-full lg:justify-end">
              <Image
                src={bannerSrc}
                alt={`Mentor ${category.name} BakatKita`}
                width={380}
                height={340}
                priority
                className="h-[210px] w-auto select-none object-contain object-bottom sm:h-[250px] lg:h-[275px]"
              />
            </div>
          </div>
        </section>

        {/* 2. PRICING STRIP */}
        <section
          aria-label="Informasi biaya per sesi"
          className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-100 bg-white px-5 py-4 shadow-[0_8px_24px_rgba(16,43,85,0.05)] sm:px-7"
        >
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <span className="inline-flex items-center gap-2 rounded-xl bg-sky-50 px-3.5 py-2 text-xs font-extrabold text-[#105fbe] sm:text-sm">
              <Tag className="h-4 w-4" aria-hidden="true" />
              Biaya per Sesi
            </span>
            <span className="hidden h-7 w-px bg-slate-200 sm:inline-block" aria-hidden="true" />
            <p className="text-2xl font-extrabold tracking-tight text-public-navy sm:text-3xl">
              {formatIdr(category.priceIdr)}
            </p>
          </div>

          <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            Biaya transparan, tanpa biaya tersembunyi.
          </span>
        </section>

        {/* 3. DUA CARD INFORMASI KATEGORI */}
        <section className="grid gap-5 md:grid-cols-2">
          <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white p-6 shadow-[0_8px_24px_rgba(16,43,85,0.04)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-sky-50/80"
            />
            <h2 className="relative text-base font-extrabold text-public-navy sm:text-lg">
              Cocok Untuk Siapa
            </h2>
            <ul className="relative mt-4 space-y-3 text-xs leading-5 text-slate-700 sm:text-sm">
              {(meta.suitableFor || []).map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#105fbe]" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-sky-100 bg-white p-6 shadow-[0_8px_24px_rgba(16,43,85,0.04)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-emerald-50/80"
            />
            <h2 className="relative text-base font-extrabold text-public-navy sm:text-lg">
              Hasil yang Anda Dapatkan
            </h2>
            <ul className="relative mt-4 space-y-3 text-xs leading-5 text-slate-700 sm:text-sm">
              {(meta.outcomes || []).map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 4. PEMILIHAN MENTOR TERVERIFIKASI & JADWAL (WIB) */}
        <section className="grid gap-6 lg:grid-cols-2">
          {/* Card Kiri: Pilih Mentor */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_8px_24px_rgba(16,43,85,0.04)]">
            <h2 className="text-base font-extrabold text-public-navy sm:text-lg">
              1. Pilih Mentor Terverifikasi
            </h2>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              Menampilkan mentor aktif yang membuka layanan {category.name}.
            </p>

            <div className="mt-4 space-y-3">
              {initialMentors.length === 0 ? (
                <p className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-xs text-slate-600">
                  Belum ada mentor aktif yang membuka layanan untuk kategori ini.
                </p>
              ) : (
                initialMentors.map((m) => {
                  const active = selectedMentor?.mentorUserId === m.mentorUserId;
                  return (
                    <button
                      key={m.mentorUserId}
                      type="button"
                      onClick={() => setSelectedMentor(m)}
                      aria-pressed={active}
                      className={`flex w-full items-center gap-3.5 rounded-2xl border p-4 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#105fbe] ${
                        active
                          ? "border-[#105fbe] bg-[#f8fbff] ring-2 ring-[#105fbe]/15 shadow-xs"
                          : "border-slate-200 bg-white hover:border-sky-300 hover:bg-slate-50/50"
                      }`}
                    >
                      <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-sky-100 bg-sky-50">
                        <Image
                          src={m.avatarUrl || "/images/mentoring/ava-banner.png"}
                          alt={m.name}
                          fill
                          sizes="56px"
                          className="object-cover object-top"
                        />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="truncate text-sm font-extrabold text-public-navy">
                            {m.name}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                            Verified
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-slate-600">
                          {m.headline || "Mentor Praktisi BakatKita"}
                        </p>
                        {m.expertise && (
                          <p className="mt-1 truncate text-[11px] font-bold text-[#105fbe]">
                            {m.expertise}
                          </p>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Card Kanan: Pilih Tanggal & Slot (WIB) */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_8px_24px_rgba(16,43,85,0.04)]">
            <div>
              <h2 className="text-base font-extrabold text-public-navy sm:text-lg">
                2. Pilih Tanggal &amp; Slot (WIB)
              </h2>
              <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                Seluruh jadwal ditampilkan dalam zona waktu Indonesia Barat (WIB).
              </p>

              <div className="mt-4">
                <label htmlFor="mentoring-date-wib" className="block text-xs font-bold text-slate-700">
                  Tanggal Sesi
                </label>
                <input
                  id="mentoring-date-wib"
                  type="date"
                  value={dateWib}
                  min={todayWibString()}
                  onChange={(e) => {
                    setDateWib(e.target.value);
                    setSelectedSlot(null);
                  }}
                  className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-800 focus:border-[#105fbe] focus:outline-none"
                />
              </div>

              <div className="mt-4">
                {loadingSlots ? (
                  <p className="rounded-xl bg-slate-50 p-3.5 text-xs text-slate-500">
                    Memuat slot tersedia...
                  </p>
                ) : visibleSlots.length > 0 ? (
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {visibleSlots.map((s) => {
                      const active = selectedSlot?.startTimeWib === s.startTimeWib;
                      return (
                        <button
                          key={s.startTimeWib}
                          type="button"
                          onClick={() => setSelectedSlot(s)}
                          aria-pressed={active}
                          className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#105fbe] ${
                            active
                              ? "border-[#105fbe] bg-[#105fbe] text-white shadow-xs"
                              : "border-slate-200 bg-slate-50 text-slate-800 hover:border-sky-300 hover:bg-sky-50/50"
                          }`}
                        >
                          {s.startTimeWib} – {s.endTimeWib}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="rounded-xl border border-slate-100 bg-slate-50 p-3.5 text-xs text-slate-600">
                    {visibleSlotNotice || "Pilih mentor dan tanggal untuk melihat slot."}
                  </p>
                )}
              </div>
            </div>

            <button
              type="button"
              disabled={!selectedMentor || !selectedSlot}
              onClick={handleOpenCheckout}
              className="mt-6 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#105fbe]"
            >
              <Calendar className="h-4 w-4" aria-hidden="true" />
              {isAuthenticated ? "Lanjut ke Pembayaran" : "Masuk & Pesan Sesi"}
            </button>
          </div>
        </section>
      </div>

      {checkoutOpen && selectedMentor && selectedSlot && (
        <MentoringCheckoutModal
          category={category}
          mentor={selectedMentor}
          dateWib={dateWib}
          slot={selectedSlot}
          allowLocalSimulation={allowLocalSimulation}
          onClose={() => {
            setCheckoutOpen(false);
            setSlotRefreshKey((prev) => prev + 1);
          }}
        />
      )}
    </main>
  );
}
