"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen, ChartNoAxesColumnIncreasing, CheckCircle2, Circle, CircleCheck, CircleHelp, Clock3,
  Layers3, LockKeyhole, Play, RotateCcw, Sparkles,
} from "lucide-react";
import { selectOwnedCurriculumPrograms } from "@/lib/elearning/curriculum-contract";
import { readCompletedLessonIds } from "@/lib/elearning/local-video-progress";

function formatRupiah(amount) {
  if (!Number.isFinite(amount)) return null;
  return new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(amount);
}

function LessonLink({ program, stage, lesson, isCompleted }) {
  return <Link href={`/learning?programSlug=${encodeURIComponent(program.slug)}&stageId=${encodeURIComponent(stage.id)}&lessonId=${encodeURIComponent(lesson.id)}&lessonOrder=${lesson.order}`} className="group flex min-w-0 items-start gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-blue-200 hover:bg-blue-50/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:items-center sm:px-4">
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-sm font-bold text-blue-700">{lesson.order}</span>
    <span className="min-w-0 flex-1">
      <span className="block break-words font-semibold leading-5 text-slate-900 group-hover:text-blue-700">{lesson.title}</span>
      {lesson.description && <span className="mt-1 block text-sm leading-5 text-slate-600">{lesson.description}</span>}
      <span className="mt-2 flex flex-wrap gap-1.5">
        {lesson.type && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-700">{lesson.type}</span>}
        {lesson.requiredness && <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">Kurikulum: {lesson.requiredness}</span>}
        {isCompleted && <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800"><CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />Selesai diputar · lokal</span>}
        <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700">Akses prototipe</span>
        {lesson.contentStatus === "PROPOSED" ? <span className="rounded-full bg-amber-50 px-2.5 py-1 text-[11px] font-semibold text-amber-800">Konten PROPOSED</span> : <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">Status editorial belum ditetapkan</span>}
      </span>
    </span>
    <span className="mt-1 inline-flex shrink-0 items-center gap-1 text-xs font-bold text-blue-700 sm:mt-0"><span>Belajar</span><BookOpen className="h-4 w-4" aria-hidden="true" /></span>
  </Link>;
}

function SummaryCard({ icon: Icon, tone, value, label }) {
  return <article className="flex min-h-[86px] min-w-0 items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
    <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${tone}`}><Icon className="h-5 w-5" aria-hidden="true" /></span>
    <div className="min-w-0"><p className="truncate text-xl font-bold tracking-tight text-slate-950 sm:text-2xl">{value}</p><p className="text-sm text-slate-600">{label}</p></div>
  </article>;
}

function InformationCard({ title, icon: Icon, children, className = "", dark = false }) {
  return <section className={`rounded-2xl border border-slate-200 bg-white p-5 shadow-sm ${className}`}>
    <div className="mb-4 flex items-center gap-3"><span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${dark ? "bg-white/15 text-white" : "bg-blue-50 text-blue-700"}`}><Icon className="h-5 w-5" aria-hidden="true" /></span><h2 className={`font-bold ${dark ? "text-white" : "text-slate-950"}`}>{title}</h2></div>
    {children}
  </section>;
}

export default function RoadmapView({ userId, requestedProgramSlug = "", requestedStageId = "" }) {
  const router = useRouter();
  const [ownership, setOwnership] = useState({ loading: true, programs: [], purchaseCount: 0, unmappedPurchaseCount: 0, error: "" });
  const [retryKey, setRetryKey] = useState(0);
  const [completedLessonIds, setCompletedLessonIds] = useState([]);

  useEffect(() => {
    let active = true;
    async function loadOwnedPrograms() {
      setOwnership({ loading: true, programs: [], purchaseCount: 0, unmappedPurchaseCount: 0, error: "" });
      try {
        const ordersRes = await fetch("/api/orders", { credentials: "same-origin", cache: "no-store" });
        const ordersData = await ordersRes.json().catch(() => null);
        const purchases = ordersRes.ok && ordersData?.success && Array.isArray(ordersData.purchases)
          ? ordersData.purchases
          : [];
        const purchaseSummary = { purchases, unmappedPurchaseCount: 0 };
        if (!purchases.length) {
          if (active) setOwnership({ loading: false, programs: [], purchaseCount: 0, unmappedPurchaseCount: purchaseSummary.unmappedPurchaseCount, error: "" });
          return;
        }

        const slugs = [...new Set(purchases.map((purchase) => purchase.programSlug))];
        const responses = await Promise.all(slugs.map(async (slug) => {
          const response = await fetch(`/api/curriculum/program/${encodeURIComponent(slug)}`, { credentials: "same-origin", cache: "no-store" });
          if (response.status === 404) return null;
          const payload = await response.json().catch(() => null);
          if (!response.ok || !payload?.success || !payload.data) throw new Error("Data kurikulum belum dapat dimuat.");
          return payload.data;
        }));
        const availablePrograms = responses.filter(Boolean);
        const mapped = selectOwnedCurriculumPrograms({ userId, purchases, programs: availablePrograms });
        if (active) setOwnership({ loading: false, programs: mapped.programs, purchaseCount: purchases.length, unmappedPurchaseCount: purchaseSummary.unmappedPurchaseCount + mapped.unmappedPurchaseCount, error: "" });
      } catch {
        if (active) setOwnership({ loading: false, programs: [], purchaseCount: 0, unmappedPurchaseCount: 0, error: "Program milik akun ini belum dapat dimuat. Silakan coba lagi." });
      }
    }
    loadOwnedPrograms();
    return () => { active = false; };
  }, [userId, retryKey]);

  const programs = ownership.programs;
  const selectedProgram = requestedProgramSlug
    ? programs.find((program) => program.slug === requestedProgramSlug || program.sourceSlug === requestedProgramSlug) || null
    : programs[0] || null;
  const invalidSelection = Boolean(requestedProgramSlug && !ownership.loading && !selectedProgram);
  const error = ownership.error;
  const firstStage = selectedProgram?.stages[0];
  const firstLesson = firstStage?.lessons[0];
  const lessonCount = selectedProgram?.stages.reduce((count, stage) => count + stage.lessons.length, 0) || 0;
  const validRequestedStage = selectedProgram?.stages.some((stage) => stage.id === requestedStageId) || false;

  useEffect(() => {
    if (!selectedProgram) return undefined;
    let active = true;
    const completed = selectedProgram.stages.flatMap((stage) => (
      readCompletedLessonIds(userId, selectedProgram.id, stage.id, stage.lessons)
    ));
    queueMicrotask(() => {
      if (active) setCompletedLessonIds(completed);
    });
    return () => { active = false; };
  }, [selectedProgram, userId]);

  function selectProgram(event) {
    const slug = event.target.value;
    router.replace(slug ? `/roadmap?program=${encodeURIComponent(slug)}` : "/roadmap", { scroll: false });
  }

  return <main className="min-h-full bg-slate-50/70">
    <div className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8">
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-sm text-slate-500 min-[1280px]:hidden">
        <Link href="/dashboard" className="hover:text-blue-700">Platform</Link><span aria-hidden="true">/</span><span className="font-semibold text-slate-900" aria-current="page">Learning Roadmap</span>
      </nav>

      <section className="overflow-hidden rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 via-blue-50 to-blue-100/80 shadow-sm" aria-labelledby="roadmap-title">
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[minmax(0,1fr)_minmax(280px,.58fr)] lg:items-center lg:px-8 lg:py-7">
          <div className="min-w-0">
            <p className="text-xs font-bold uppercase tracking-wider text-blue-700">Learning Roadmap</p>
            <h1 id="roadmap-title" className="mt-2 text-2xl font-bold leading-tight tracking-tight text-slate-950 sm:text-3xl lg:text-[2rem]">{selectedProgram ? `Roadmap belajar ${selectedProgram.name}` : "Roadmap belajar BakatKita"}</h1>
            <p className="mt-3 max-w-3xl text-sm leading-6 text-slate-700 sm:text-base">{selectedProgram?.description || "Pilih Program untuk melihat urutan Stage, materi, dan Quiz dalam kurikulumnya."}</p>
            {selectedProgram?.catalog.price != null && <p className="mt-2 text-xs text-slate-600">Harga katalog: {formatRupiah(selectedProgram.catalog.price)}{selectedProgram.catalog.contentIsIllustrative ? " · informasi prototipe, bukan penawaran resmi" : ""}</p>}
          </div>
          <div className="min-w-0 border-t border-blue-200/80 pt-5 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
            <label htmlFor="roadmap-program" className="block text-sm font-semibold text-slate-800">Program</label>
            <select id="roadmap-program" value={selectedProgram?.slug || ""} onChange={selectProgram} disabled={ownership.loading || !programs.length} className="mt-2 min-h-12 w-full rounded-xl border border-blue-200 bg-white px-4 text-sm font-semibold text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100">
              <option value="">{ownership.loading ? "Memuat Program Saya…" : "Pilih Program"}</option>
              {programs.map((program) => <option key={program.id} value={program.slug}>{program.name}</option>)}
            </select>
            {invalidSelection && <p className="mt-2 text-sm text-red-700" role="alert">Program pada tautan tidak ditemukan. Silakan pilih dari daftar.</p>}
            {error && <p className="mt-2 text-sm text-red-700" role="alert">{error}</p>}
            {ownership.unmappedPurchaseCount > 0 && <p className="mt-2 text-sm text-amber-800" role="status">{ownership.unmappedPurchaseCount} purchase sukses tidak dapat dipetakan ke katalog atau kurikulum dan tidak ditampilkan.</p>}
          </div>
        </div>
      </section>

      <section className="mt-4 grid grid-cols-1 gap-3 min-[440px]:grid-cols-2 xl:grid-cols-4" aria-label="Ringkasan roadmap">
        <SummaryCard icon={Layers3} tone="bg-blue-100 text-blue-700" value={selectedProgram ? selectedProgram.stages.length : "—"} label="Tahap belajar" />
        <SummaryCard icon={BookOpen} tone="bg-violet-100 text-violet-700" value={selectedProgram ? lessonCount : "—"} label="Lesson" />
        <SummaryCard icon={Clock3} tone="bg-amber-100 text-amber-700" value="Tidak tersedia" label="Estimasi belajar" />
        <SummaryCard icon={CircleCheck} tone="bg-emerald-100 text-emerald-700" value="Belum tersedia" label="Progres roadmap" />
      </section>

      {ownership.loading && <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 text-sm text-slate-600" role="status" aria-live="polite">Memuat Program Saya dan roadmap…</section>}

      {!ownership.loading && !ownership.error && !programs.length && <section className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-white p-6 text-center" aria-live="polite">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-50 text-blue-700"><Layers3 className="h-6 w-6" aria-hidden="true" /></span>
        <h2 className="mt-3 font-bold text-slate-900">{ownership.purchaseCount || ownership.unmappedPurchaseCount ? "Kurikulum Program belum tersedia" : "Kamu belum memiliki Program"}</h2>
        <p className="mx-auto mt-1 max-w-xl text-sm leading-6 text-slate-600">{ownership.purchaseCount || ownership.unmappedPurchaseCount ? "Purchase sukses ada, tetapi identitasnya tidak cocok dengan katalog dan kurikulum yang tersedia." : "Roadmap menampilkan Program yang sudah berhasil dibeli dan tercatat pada Program Saya."}</p>
        <Link href="/program-belajar" className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-bold text-white hover:bg-blue-700">Jelajahi Program Belajar</Link>
      </section>}

      {error && <section className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-200 bg-white p-5" role="alert"><p className="text-sm text-red-800">{error}</p><button type="button" onClick={() => setRetryKey((key) => key + 1)} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700"><RotateCcw className="h-4 w-4" aria-hidden="true" />Coba lagi</button></section>}

      {selectedProgram && <div className="mt-6 grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1fr)_300px] 2xl:grid-cols-[minmax(0,1fr)_340px]">
        <section className="min-w-0" aria-labelledby="stages-heading">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
            <div><p className="text-xs font-bold uppercase tracking-wider text-blue-700">Learning journey</p><h2 id="stages-heading" className="mt-1 text-xl font-bold text-slate-950 sm:text-2xl">Tahapan belajar</h2></div>
            <p className="text-sm text-slate-600">{selectedProgram.stages.length} Stage · {lessonCount} Lesson · {selectedProgram.stages.length} Quiz</p>
          </div>
          <ol className="space-y-3">
            {selectedProgram.stages.map((stage, stageIndex) => <li key={stage.id}>
              <details open={validRequestedStage ? stage.id === requestedStageId : stageIndex === 0} className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm open:border-blue-200 open:ring-1 open:ring-blue-100">
                <summary className="flex min-h-[82px] cursor-pointer list-none items-center gap-3 p-4 marker:hidden sm:gap-4 sm:px-5 [&::-webkit-details-marker]:hidden">
                  <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-base font-bold ${stageIndex === 0 ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"}`}>{stage.number}</span>
                  <span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2"><span className="font-bold text-slate-950">{stage.title}</span>{stageIndex === 0 && <span className="rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-700">Outline</span>}</span><span className="mt-1 block text-xs text-slate-500">{stage.lessons.length} Lesson · 1 Quiz</span></span>
                  <span className="hidden shrink-0 text-xs font-medium text-slate-500 sm:block">{stage.level}</span>
                  <Circle className="ml-1 h-4 w-4 shrink-0 text-slate-400 group-open:text-blue-600" aria-hidden="true" />
                </summary>
                <div className="border-t border-slate-100 px-4 pb-4 pt-4 sm:px-5 sm:pb-5">
                  {stage.goal && <p className="mb-4 max-w-3xl text-sm leading-6 text-slate-600">{stage.goal}</p>}
                  <ol className="space-y-2">
                    {stage.lessons.map((lesson) => <li key={lesson.id}><LessonLink program={selectedProgram} stage={stage} lesson={lesson} isCompleted={completedLessonIds.includes(lesson.id)} /></li>)}
                  </ol>
                  <section className="mt-3 rounded-xl border border-violet-200 bg-violet-50/60 p-4" aria-label={`Quiz module Stage ${stage.number}`}>
                    <div className="flex items-start gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-violet-700"><CircleHelp className="h-5 w-5" aria-hidden="true" /></span>
                      <div className="min-w-0 flex-1"><p className="text-[11px] font-bold uppercase tracking-wider text-violet-800">Evaluasi · Quiz tingkat Module</p><h3 className="mt-1 font-bold text-slate-950">{stage.quiz.title}</h3>{stage.quiz.description && <p className="mt-1 text-sm leading-5 text-slate-600">{stage.quiz.description}</p>}<p className="mt-2 text-xs font-medium text-slate-600">{stage.quiz.questionCount} pertanyaan · Nilai lulus {stage.quiz.passingScore}%</p></div>
                      <span className="mt-1 inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600"><LockKeyhole className="h-3 w-3" aria-hidden="true" />Belum tersedia</span>
                    </div>
                  </section>
                </div>
              </details>
            </li>)}
          </ol>
          <p className="mt-4 text-xs leading-5 text-slate-500">Konten berstatus PROPOSED belum berarti disetujui atau siap dipublikasikan. Gate publikasi tetap mengikuti K-41.</p>
        </section>

        <aside className="grid min-w-0 content-start gap-4" aria-label="Informasi roadmap">
          <InformationCard title="Langkah berikutnya" icon={Play} dark className="border-blue-200 bg-gradient-to-br from-blue-700 to-blue-800 text-white">
            {firstLesson ? <>
              <p className="text-xs font-semibold uppercase tracking-wide text-blue-100">Lesson pertama dalam urutan · Stage {firstStage.number}</p>
              <h3 className="mt-2 text-lg font-bold leading-6 text-white">{firstLesson.title}</h3>
              <p className="mt-2 text-sm leading-5 text-blue-100">{firstLesson.description}</p>
              <p className="mt-4 rounded-lg bg-white/10 px-3 py-2 text-xs font-semibold text-white">Akses prototipe melalui successful purchase lokal.</p>
              <Link href={`/learning?programSlug=${encodeURIComponent(selectedProgram.slug)}&stageId=${encodeURIComponent(firstStage.id)}&lessonId=${encodeURIComponent(firstLesson.id)}&lessonOrder=${firstLesson.order}`} className="mt-3 flex min-h-10 items-center justify-center rounded-xl bg-white px-4 text-sm font-bold text-blue-700 hover:bg-blue-50">Belajar Sekarang</Link>
            </> : <p className="text-sm text-blue-100">Belum ada Lesson pada Program ini.</p>}
          </InformationCard>

          <InformationCard title="Skill pada metadata Program" icon={ChartNoAxesColumnIncreasing}>
            {selectedProgram.catalog.skills.length ? <>
              <div className="flex flex-wrap gap-2">{selectedProgram.catalog.skills.map((skill) => <span key={skill} className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700">{skill}</span>)}</div>
              {selectedProgram.catalog.contentIsIllustrative && <p className="mt-3 text-xs leading-5 text-slate-500">Skill berasal dari metadata katalog prototipe dan perlu validasi sebelum diperlakukan sebagai hasil kurikulum resmi.</p>}
            </> : <p className="text-sm leading-6 text-slate-600">Data skill belum tersedia pada metadata Program.</p>}
          </InformationCard>

          <InformationCard title="Keterangan status" icon={Sparkles}>
            <ul className="space-y-4 text-sm">
              <li className="flex gap-3"><span className="mt-1.5 h-3 w-3 shrink-0 rounded-full bg-amber-400" /><span><strong className="text-slate-900">PROPOSED</strong><span className="mt-0.5 block text-xs leading-5 text-slate-600">Status editorial konten; belum menunjukkan persetujuan atau akses.</span></span></li>
              <li className="flex gap-3"><span className="mt-1.5 h-3 w-3 shrink-0 rounded-full bg-slate-300" /><span><strong className="text-slate-900">Editorial belum ditetapkan</strong><span className="mt-0.5 block text-xs leading-5 text-slate-600">Status yang tidak tercatat bukan bukti konten sudah disetujui.</span></span></li>
              <li className="flex gap-3"><span className="mt-1.5 h-3 w-3 shrink-0 rounded-full border-2 border-blue-500 bg-white" /><span><strong className="text-slate-900">Akses prototipe</strong><span className="mt-0.5 block text-xs leading-5 text-slate-600">Berdasarkan purchase lokal; bukan otorisasi server untuk produksi.</span></span></li>
              <li className="flex gap-3"><span className="mt-1.5 h-3 w-3 shrink-0 rounded-full bg-slate-300" /><span><strong className="text-slate-900">Progres belum tersedia</strong><span className="mt-0.5 block text-xs leading-5 text-slate-600">Belum ada progres aktual yang ditampilkan.</span></span></li>
            </ul>
          </InformationCard>
        </aside>
      </div>}
    </div>
  </main>;
}
