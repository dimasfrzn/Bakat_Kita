"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { CalendarDays, CircleCheck, CirclePlay, Layers3 } from "lucide-react";

function subscribeToClock() {
  return () => {};
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 11) return "Selamat pagi";
  if (hour < 15) return "Selamat siang";
  if (hour < 18) return "Selamat sore";
  return "Selamat malam";
}

function getServerGreeting() {
  return "Selamat datang";
}

function formatDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium" }).format(date);
}

function SummaryCard({ icon: Icon, tone, label, value }) {
  return <article className="flex min-h-[88px] min-w-0 items-center gap-4 rounded-2xl border border-[var(--bk-border)] bg-white p-4 shadow-sm sm:p-5">
    <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${tone}`}><Icon className="h-6 w-6" aria-hidden="true" /></span>
    <div className="min-w-0"><p className="text-2xl font-bold leading-none tracking-tight text-ink sm:text-3xl">{value}</p><p className="mt-2 text-sm font-medium leading-5 text-body">{label}</p></div>
  </article>;
}

function ProgramCard({ purchase }) {
  return <article className="grid min-w-0 gap-4 rounded-2xl border border-[var(--bk-border)] bg-white p-4 shadow-sm md:grid-cols-[136px_minmax(0,1fr)_minmax(150px,0.7fr)_auto] md:items-center md:gap-5 md:px-5">
    <div className="relative h-24 overflow-hidden rounded-xl bg-blue-50 md:h-[76px]">
      <Image src={purchase.program.image} alt={`Ilustrasi ${purchase.program.title}`} fill sizes="(max-width: 640px) 100vw, 136px" className="object-contain p-2" />
    </div>
    <div className="min-w-0">
      <p className="text-xs font-bold uppercase leading-5 tracking-wide text-brand">{purchase.program.pathName}</p>
      <h3 className="mt-1 text-lg font-bold leading-6 tracking-tight text-ink">{purchase.program.title}</h3>
    </div>
    <div className="min-w-0 md:border-l md:border-[var(--bk-border)] md:pl-5">
      <p className="text-sm text-body">Progres belajar</p>
      <p className="mt-1 font-semibold text-muted">Belum tersedia</p>
    </div>
    <Link href={`/roadmap?program=${encodeURIComponent(purchase.programSlug)}`} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand md:min-w-36">Mulai Belajar</Link>
  </article>;
}

export default function DashboardView({ participantName, userId }) {
  const [purchases, setPurchases] = useState(null);
  const [unmappedPurchaseCount, setUnmappedPurchaseCount] = useState(0);
  const greeting = useSyncExternalStore(subscribeToClock, getGreeting, getServerGreeting);

  useEffect(() => {
    let active = true;
    async function loadPurchases() {
      try {
        const res = await fetch("/api/orders", { credentials: "same-origin", cache: "no-store" });
        const data = await res.json().catch(() => null);
        if (active && res.ok && data?.success) {
          setPurchases(Array.isArray(data.purchases) ? data.purchases : []);
          setUnmappedPurchaseCount(0);
        } else if (active) {
          setPurchases([]);
          setUnmappedPurchaseCount(0);
        }
      } catch {
        if (active) {
          setPurchases([]);
          setUnmappedPurchaseCount(0);
        }
      }
    }
    loadPurchases();
    return () => { active = false; };
  }, [userId]);

  const activities = useMemo(() => (purchases || []).map((purchase) => ({
    key: purchase.purchaseId,
    title: "Pembelian Program berhasil",
    detail: purchase.program.title,
    date: purchase.transaction?.paidAt || purchase.purchasedAt,
  })).filter((activity) => activity.date)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 3), [purchases]);


  return <main className="min-h-[calc(100vh-68px)] bg-[var(--bk-secondary)] px-4 py-5 text-ink sm:px-7 sm:py-7">
    <div className="mx-auto max-w-7xl space-y-5 sm:space-y-6">
      <section className="grid min-w-0 items-center gap-4 overflow-hidden rounded-3xl bg-[#e8f2ff] px-5 py-6 sm:grid-cols-[minmax(0,1.2fr)_minmax(260px,0.8fr)] sm:gap-5 sm:px-8 sm:py-5 lg:px-9" aria-labelledby="welcome-title">
        <div className="min-w-0 py-1">
          <p className="text-xs font-bold uppercase tracking-wide text-brand">Dashboard Peserta</p>
          <h1 id="welcome-title" className="mt-2 text-3xl font-bold leading-tight tracking-tight text-slate-950 sm:text-[2.15rem]">{greeting}, {participantName}!</h1>
          <p className="mt-2 text-lg font-medium leading-6 text-slate-800">Siap melanjutkan perjalanan belajarmu?</p>
          <p className="mt-3 max-w-xl text-sm leading-6 text-slate-700">Pantau Program yang kamu miliki, lihat progres belajarmu, dan temukan langkah berikutnya.</p>
        </div>
        <div className="relative mx-auto h-[150px] w-full max-w-[440px] sm:h-[155px] sm:max-w-none">
          <Image src="/images/dashboard/dashboard-hero.png" alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 40vw, 440px" className="object-contain" priority />
        </div>
      </section>

      <section aria-labelledby="learning-summary-title">
        <header className="mb-3"><h2 id="learning-summary-title" className="text-xl font-bold tracking-tight text-ink sm:text-2xl">Ringkasan Belajarmu</h2><p className="mt-1 text-sm text-body">Gambaran singkat progres dan pencapaian belajarmu di BakatKita.</p></header>
        {purchases === null ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"><div className="h-24 animate-pulse rounded-2xl bg-white" /><div className="h-24 animate-pulse rounded-2xl bg-white" /><div className="h-24 animate-pulse rounded-2xl bg-white" /></div> : <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <SummaryCard icon={Layers3} tone="bg-blue-100 text-brand" label="Program Dimiliki" value={purchases.length} />
          <SummaryCard icon={CirclePlay} tone="bg-emerald-100 text-emerald-700" label="Sedang Dipelajari" value="Belum tersedia" />
          <SummaryCard icon={CircleCheck} tone="bg-violet-100 text-violet-700" label="Program Selesai" value="Belum tersedia" />
        </div>}
      </section>

      <section id="program-saya" className="scroll-mt-24 border-t border-[var(--bk-border)] pt-5 sm:pt-6" aria-labelledby="my-programs-title">
        <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
          <div><h2 id="my-programs-title" className="text-xl font-bold tracking-tight text-ink sm:text-2xl">Program Saya</h2><p className="mt-1 text-sm text-body">Daftar Program yang telah kamu miliki.</p></div>
          <a href="#program-saya" className="inline-flex min-h-10 items-center justify-center rounded-xl border border-[var(--bk-border)] bg-white px-5 text-sm font-bold text-brand shadow-sm transition hover:border-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">Lihat Semua Program</a>
        </header>
        {unmappedPurchaseCount > 0 && <p className="mb-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900" role="status">{unmappedPurchaseCount} purchase sukses tidak dapat dipetakan ke Program katalog, sehingga tidak tampil di Program Saya.</p>}
        {purchases === null ? <div className="space-y-3" role="status"><div className="h-32 animate-pulse rounded-2xl bg-white" /><div className="h-32 animate-pulse rounded-2xl bg-white" /></div> : purchases.length ? <div className="space-y-3">{purchases.map((purchase) => <ProgramCard key={purchase.purchaseId} purchase={purchase} />)}</div> : <div className="rounded-2xl border border-dashed border-blue-200 bg-white px-5 py-8 text-center sm:px-8">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-brand"><Layers3 className="h-6 w-6" aria-hidden="true" /></span>
          <h3 className="mt-3 font-bold text-ink">Belum ada Program yang kamu miliki</h3>
          <p className="mt-1 text-sm text-body">Program yang berhasil kamu beli akan muncul di sini.</p>
          <Link href="/program-belajar" className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-5 text-sm font-bold text-white hover:bg-blue-700">Jelajahi Program Belajar</Link>
        </div>}
      </section>

      <section className="rounded-2xl border border-[var(--bk-border)] bg-white p-5 shadow-sm sm:p-6" aria-labelledby="recent-activity-title">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand"><CalendarDays className="h-5 w-5" aria-hidden="true" /></span>
          <div><h2 id="recent-activity-title" className="text-xl font-bold tracking-tight text-ink">Aktivitas Terbaru</h2><p className="mt-1 text-sm text-body">Ringkasan aktivitas penting dari akunmu.</p></div>
        </div>
        {purchases === null ? <p className="mt-5 text-sm text-muted" role="status">Memuat aktivitas…</p> : activities.length ? <ol className="relative mt-4 divide-y divide-[var(--bk-border)] before:absolute before:bottom-5 before:left-[7px] before:top-5 before:w-px before:bg-blue-200">{activities.map((activity) => <li key={activity.key} className="flex items-start gap-3 py-3 first:pt-1 last:pb-0">
          <span className="relative z-[1] mt-1 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-white"><span className="h-3 w-3 rounded-full border-2 border-emerald-600 bg-emerald-100" /></span>
          <div className="min-w-0 flex-1 sm:flex sm:items-start sm:justify-between sm:gap-5"><div><p className="text-sm font-bold text-ink">{activity.title}</p><p className="mt-0.5 text-sm text-body">{activity.detail}</p></div><time className="mt-1 shrink-0 text-xs text-muted sm:mt-0 sm:text-sm" dateTime={activity.date}>{formatDate(activity.date)}</time></div>
        </li>)}</ol> : <div className="mt-4 rounded-xl bg-slate-50 p-4"><p className="text-sm font-semibold text-ink">Belum ada aktivitas tersimpan</p><p className="mt-1 text-sm text-body">Aktivitas akun yang tersedia akan muncul di sini.</p></div>}
      </section>

      <section className="grid min-w-0 items-center gap-4 overflow-hidden rounded-3xl bg-[#e8f2ff] px-5 py-6 sm:grid-cols-[minmax(0,1.1fr)_minmax(260px,0.9fr)] sm:gap-5 sm:px-8 sm:py-5 lg:px-9" aria-labelledby="discover-programs-title">
        <div className="min-w-0 py-1">
          <h2 id="discover-programs-title" className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">Temukan Program Lainnya</h2>
          <p className="mt-2 max-w-lg text-sm leading-6 text-slate-700">Kembangkan skill baru dan perluas peluang kariermu dengan berbagai Program pembelajaran di BakatKita.</p>
          <Link href="/program-belajar" className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-brand px-5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand">Jelajahi Program Belajar</Link>
        </div>
        <div className="relative mx-auto h-[140px] w-full max-w-[440px] sm:h-[155px] sm:max-w-none">
          <Image src="/images/dashboard/dashboard-program-banner.png" alt="" fill sizes="(max-width: 640px) 100vw, (max-width: 1280px) 40vw, 440px" className="object-contain" />
        </div>
      </section>
    </div>
  </main>;
}
