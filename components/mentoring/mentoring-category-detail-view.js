"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Calendar,
  CheckCircle2,
  Tag,
} from "lucide-react";
import MentoringCheckoutModal from "@/components/mentoring/mentoring-checkout-modal";
import { formatIdr } from "@/components/mentoring/mentoring-status-badge";
import { CATEGORY_DETAILS_MAP } from "@/lib/mentoring/mentoring-category-meta";

const DETAIL_BANNER_THEMES = {
  CAREER_CONSULTATION: {
    background:
      "linear-gradient(112deg, #F4FAFF 0%, #FFFFFF 36%, #DDF1FF 65%, #67CEFF 88%, #0284C7 100%)",
    borderClass: "border-[#9BD8FF]",
    kickerClass: "text-[#0284C7]",
    accentHex: "#0EA5E9",
    ctaClass:
      "bg-gradient-to-r from-[#0EA5E9] via-[#0284C7] to-[#0369A1] shadow-[0_10px_24px_rgba(14,165,233,0.32)]",
    smoke: { primary: "#7DD3FC", secondary: "#0EA5E9", highlight: "#FFFFFF" },
  },
  PROJECT_MENTORING: {
    background:
      "linear-gradient(112deg, #F2F8FF 0%, #FFFFFF 36%, #D7EBFF 64%, #4DB8FF 86%, #086BFF 100%)",
    borderClass: "border-[#7CC4FF]",
    kickerClass: "text-[#086BFF]",
    accentHex: "#086BFF",
    ctaClass:
      "bg-gradient-to-r from-[#1D9BF0] via-[#086BFF] to-[#0052D4] shadow-[0_10px_24px_rgba(8,107,255,0.32)]",
    smoke: { primary: "#93C5FD", secondary: "#086BFF", highlight: "#FFFFFF" },
  },
  HUMAN_CV_REVIEW: {
    background:
      "linear-gradient(112deg, #F0FBFF 0%, #FFFFFF 36%, #D2F3FF 64%, #38D9F5 86%, #0077E6 100%)",
    borderClass: "border-[#7CE0FF]",
    kickerClass: "text-[#0077CC]",
    accentHex: "#0099FF",
    ctaClass:
      "bg-gradient-to-r from-[#00B4F0] via-[#0077E6] to-[#0051B3] shadow-[0_10px_24px_rgba(0,119,230,0.32)]",
    smoke: { primary: "#67E8F9", secondary: "#0088FF", highlight: "#FFFFFF" },
  },
  INTERVIEW_PREP: {
    background:
      "linear-gradient(112deg, #F2F6FF 0%, #FFFFFF 36%, #D9E8FF 64%, #539BFF 86%, #0047CC 100%)",
    borderClass: "border-[#8AB8FF]",
    kickerClass: "text-[#0055E6]",
    accentHex: "#1D4ED8",
    ctaClass:
      "bg-gradient-to-r from-[#2563EB] via-[#0856E8] to-[#003EB3] shadow-[0_10px_24px_rgba(37,99,235,0.32)]",
    smoke: { primary: "#93C5FD", secondary: "#1D4ED8", highlight: "#FFFFFF" },
  },
};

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
  const bannerTheme =
    DETAIL_BANNER_THEMES[category.code] || DETAIL_BANNER_THEMES.PROJECT_MENTORING;
  const bannerSrc = meta.detailBanner || "/images/mentoring/pricing-career-consultation.png";
  const bannerHighlights = meta.bannerHighlights || [];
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
        {/* 1. HERO BANNER — Sky Blue & Blue Electric + Smoke + Avatar Khusus Kategori */}
        <section
          className={`relative overflow-hidden rounded-3xl border shadow-[0_16px_40px_rgba(8,107,255,0.14)] ${bannerTheme.borderClass}`}
          style={{ background: bannerTheme.background }}
        >
          {/* Layered Sky Blue & Blue Electric Smoke Wave */}
          <svg
            aria-hidden="true"
            viewBox="0 0 960 360"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-90"
          >
            <defs>
              <linearGradient id={`detailSmokeA-${category.code}`} x1="10%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor={bannerTheme.smoke.highlight} stopOpacity="0" />
                <stop offset="48%" stopColor={bannerTheme.smoke.primary} stopOpacity="0.48" />
                <stop offset="100%" stopColor={bannerTheme.smoke.secondary} stopOpacity="0.62" />
              </linearGradient>
              <linearGradient id={`detailSmokeB-${category.code}`} x1="20%" y1="100%" x2="95%" y2="10%">
                <stop offset="0%" stopColor={bannerTheme.smoke.highlight} stopOpacity="0" />
                <stop offset="55%" stopColor={bannerTheme.smoke.highlight} stopOpacity="0.6" />
                <stop offset="100%" stopColor={bannerTheme.smoke.primary} stopOpacity="0.42" />
              </linearGradient>
              <filter id={`detailSmokeBlur-${category.code}`} x="-12%" y="-12%" width="124%" height="124%">
                <feGaussianBlur stdDeviation="14" />
              </filter>
            </defs>
            <path
              d="M220,360 C380,270 540,320 710,195 C815,118 890,50 980,0 L980,380 L220,380 Z"
              fill={`url(#detailSmokeA-${category.code})`}
              filter={`url(#detailSmokeBlur-${category.code})`}
            />
            <path
              d="M320,360 C490,260 640,290 800,175 C875,120 930,95 980,60"
              fill="none"
              stroke={`url(#detailSmokeB-${category.code})`}
              strokeWidth="26"
              strokeLinecap="round"
              filter={`url(#detailSmokeBlur-${category.code})`}
            />
            <path
              d="M440,360 C590,295 720,235 860,210 C920,200 955,165 980,140"
              fill="none"
              stroke={bannerTheme.smoke.highlight}
              strokeOpacity="0.52"
              strokeWidth="12"
              strokeLinecap="round"
              filter={`url(#detailSmokeBlur-${category.code})`}
            />
          </svg>

          <div className="relative z-10 grid items-end gap-6 px-6 pt-6 sm:px-9 sm:pt-8 lg:grid-cols-[minmax(0,1.32fr)_minmax(0,0.68fr)] lg:gap-4 lg:pt-0">
            {/* LEFT: Rich Informative Content */}
            <div className="pb-2 lg:py-8">
              <p className={`text-[11.5px] font-extrabold uppercase tracking-[0.08em] ${bannerTheme.kickerClass}`}>
                Mentoring 1-on-1{meta.focusLabel ? ` • ${meta.focusLabel}` : ""}
              </p>

              <h1 className="mt-1.5 text-2xl font-extrabold tracking-[-0.02em] text-[#072B61] sm:text-[2rem] lg:text-[2.25rem]">
                <span className="relative inline-block pb-1.5">
                  {category.name}
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 240 12"
                    fill="none"
                    preserveAspectRatio="none"
                    className="pointer-events-none absolute -bottom-0.5 left-0 h-[7px] w-full"
                  >
                    <path
                      d="M 2,8 C 72,3 168,2 238,7"
                      stroke={bannerTheme.accentHex}
                      strokeWidth="3.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="mt-2.5 max-w-2xl text-[13.5px] font-medium leading-[1.6] text-[#284470] sm:text-[14.5px]">
                {category.description || meta.tagline}
              </p>

              {/* Key Focus Highlights */}
              {bannerHighlights.length > 0 && (
                <ul className="mt-3.5 grid gap-1.5 sm:grid-cols-3 sm:gap-2">
                  {bannerHighlights.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2 rounded-xl border border-sky-200/75 bg-white/80 px-3 py-2 text-[11.5px] font-semibold leading-4 text-[#092B70] backdrop-blur-xs"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#086BFF]"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Action Buttons (No arrow icons) */}
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <a
                  href="#pilih-mentor-jadwal"
                  className={`inline-flex min-h-[42px] items-center justify-center rounded-full px-5 text-[13px] font-bold text-white transition-all duration-200 hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF] ${bannerTheme.ctaClass}`}
                >
                  Pilih Mentor &amp; Jadwal
                </a>
                <Link
                  href="/mentoring"
                  className="inline-flex min-h-[42px] items-center justify-center rounded-full border border-sky-200 bg-white/95 px-5 text-[13px] font-bold text-[#072B61] shadow-[0_4px_12px_rgba(14,116,214,0.08)] transition duration-200 hover:-translate-y-0.5 hover:border-[#38BDF8] hover:text-[#086BFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF]"
                >
                  Lihat Semua Layanan
                </Link>
              </div>
            </div>

            {/* RIGHT: Category-Specific Uncropped 3D Avatar */}
            <div className="relative flex h-[230px] w-full items-end justify-center sm:h-[265px] lg:h-[315px] lg:justify-end">
              <Image
                src={bannerSrc}
                alt={`Mentor ${category.name} BakatKita`}
                width={420}
                height={420}
                priority
                sizes="(max-width: 1024px) 260px, 340px"
                className="h-full w-auto max-w-full select-none object-contain object-bottom drop-shadow-[0_14px_26px_rgba(7,43,97,0.22)]"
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
        <section id="pilih-mentor-jadwal" className="scroll-mt-24 grid gap-6 lg:grid-cols-2">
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
