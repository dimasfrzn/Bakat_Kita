"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpen, CheckCircle2, Circle, ClipboardList, Info, LoaderCircle, LockKeyhole, RotateCcw } from "lucide-react";
import { catalogSlugForCurriculumSlug } from "@/lib/elearning/curriculum-contract";
import { markLessonVideoCompleted, readCompletedLessonIds } from "@/lib/elearning/local-video-progress";

function lessonHref(programSlug, stageId, lesson) {
  if (!lesson) return null;
  return `/learning?programSlug=${encodeURIComponent(programSlug)}&stageId=${encodeURIComponent(stageId)}&lessonId=${encodeURIComponent(lesson.id)}&lessonOrder=${lesson.order}`;
}

function formatMediaTime(totalSeconds) {
  if (!Number.isFinite(totalSeconds) || totalSeconds < 0) return "--:--";
  const seconds = Math.floor(totalSeconds);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  return hours > 0
    ? `${hours}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`
    : `${minutes}:${String(remainder).padStart(2, "0")}`;
}

export default function CurriculumLessonView({ userId, programSlug, stageId, lessonId, lessonOrder }) {
  const [state, setState] = useState({ status: "loading", context: null, message: "" });
  const [completedIds, setCompletedIds] = useState([]);
  const [quizState, setQuizState] = useState({ status: "locked", quiz: null, message: "" });
  const [answers, setAnswers] = useState({});
  const [quizResult, setQuizResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [videoStatus, setVideoStatus] = useState("loading");
  const [videoDuration, setVideoDuration] = useState(null);
  const playbackRef = useRef({ started: false, seeked: false });
  const videoRef = useRef(null);

  useEffect(() => {
    let active = true;
    async function loadLesson() {
      setState({ status: "loading", context: null, message: "" });
      playbackRef.current = { started: false, seeked: false };
      setVideoStatus("loading");
      setVideoDuration(null);
      if (!programSlug || !stageId || !lessonId || !lessonOrder) {
        setState({ status: "invalid", context: null, message: "Tautan Lesson belum memiliki konteks Program, Stage, Lesson, dan urutan yang lengkap." });
        return;
      }
      const catalogProgramSlug = catalogSlugForCurriculumSlug(programSlug);
      try {
        const ordersRes = await fetch("/api/orders", { credentials: "same-origin", cache: "no-store" });
        const ordersPayload = await ordersRes.json().catch(() => null);
        const purchases = ordersRes.ok && ordersPayload?.success && Array.isArray(ordersPayload.purchases)
          ? ordersPayload.purchases
          : [];
        const ownedPurchase = purchases.find((purchase) => purchase.userId === userId
          && purchase.programSlug === catalogProgramSlug && purchase.program?.slug === catalogProgramSlug
          && purchase.paymentStatus === "SUCCESS" && purchase.accessStatus === "ACTIVE"
          && purchase.transaction?.userId === userId && purchase.transaction?.status === "SUCCESS");
        if (!ownedPurchase) {
          if (active) setState({ status: "denied", context: null, message: "Program ini belum ditemukan pada Program Saya sebagai successful purchase akun ini." });
          return;
        }
        const query = new URLSearchParams({ programSlug, stageId, lessonId, lessonOrder: String(lessonOrder) });
        const response = await fetch(`/api/curriculum/lesson?${query}`, { credentials: "same-origin", cache: "no-store" });
        const payload = await response.json().catch(() => null);
        if (!response.ok || !payload?.success || !payload.data) {
          if (active) setState({ status: response.status === 404 ? "not-found" : "error", context: null, message: payload?.message || "Data Lesson belum dapat dimuat." });
          return;
        }
        const context = payload.data;
        if (context.programSlug !== catalogProgramSlug || context.stageId !== stageId || context.lesson.id !== lessonId || context.lesson.order !== Number(lessonOrder)) {
          if (active) setState({ status: "invalid", context: null, message: "Identitas Lesson tidak cocok dengan Program atau Stage yang diminta." });
          return;
        }
        if (active) setState({ status: "ready", context, message: "" });
      } catch {
        if (active) setState({ status: "error", context: null, message: "Koneksi ke data kurikulum gagal. Silakan coba muat ulang halaman." });
      }
    }
    loadLesson();
    return () => { active = false; };
  }, [userId, programSlug, stageId, lessonId, lessonOrder]);

  const context = state.context;
  const stageLessons = context?.stageLessons || [];
  const allVideosComplete = stageLessons.length === 5 && stageLessons.every((lesson) => completedIds.includes(lesson.id));

  useEffect(() => {
    if (!context) return;
    setCompletedIds(readCompletedLessonIds(userId, context.programId, context.stageId, context.stageLessons));
    setQuizState({ status: "locked", quiz: null, message: "" });
    setAnswers({});
    setQuizResult(null);
  }, [context, userId]);

  useEffect(() => {
    if (!context || !allVideosComplete) return;
    let active = true;
    async function loadQuiz() {
      setQuizState({ status: "loading", quiz: null, message: "" });
      try {
        const query = new URLSearchParams({ programSlug: context.programSlug, stageId: context.stageId });
        const response = await fetch(`/api/curriculum/quiz?${query}`, { credentials: "same-origin", cache: "no-store" });
        const payload = await response.json().catch(() => null);
        if (!response.ok || !payload?.success || !payload.data) throw new Error(payload?.message || "Quiz belum dapat dimuat.");
        if (!payload.data.questions?.length || !Number.isFinite(payload.data.passingScore)) throw new Error("Konfigurasi Quiz tidak valid; penilaian tidak tersedia.");
        if (active) setQuizState({ status: "ready", quiz: payload.data, message: "" });
      } catch (error) {
        if (active) setQuizState({ status: "error", quiz: null, message: error.message || "Quiz belum dapat dimuat." });
      }
    }
    loadQuiz();
    return () => { active = false; };
  }, [context, allVideosComplete]);

  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);

  if (state.status === "loading") return <main className="bk-page"><div className="bk-container max-w-5xl py-8"><section className="bk-surface flex min-h-52 items-center justify-center gap-3 p-6 text-sm text-body" role="status"><LoaderCircle className="h-5 w-5 animate-spin text-brand" aria-hidden="true" />Memverifikasi Program Saya dan memuat Lesson…</section></div></main>;

  const backHref = `/roadmap?program=${encodeURIComponent(catalogSlugForCurriculumSlug(programSlug || ""))}${stageId ? `&stage=${encodeURIComponent(stageId)}` : ""}`;
  if (!context) return <main className="bk-page"><div className="bk-container max-w-3xl py-6 sm:py-8">
    <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-sm text-muted"><Link href="/dashboard" className="hover:text-brand">Platform</Link><span aria-hidden="true">/</span><Link href={backHref} className="hover:text-brand">Learning Roadmap</Link><span aria-hidden="true">/</span><span aria-current="page" className="text-ink">Learning Module</span></nav>
    <section className="bk-surface p-5 sm:p-8" role={state.status === "denied" ? "status" : "alert"}><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><LockKeyhole className="h-5 w-5" aria-hidden="true" /></span><h1 className="mt-4 text-xl font-bold text-ink">{state.status === "denied" ? "Program belum dimiliki" : state.status === "not-found" ? "Lesson tidak ditemukan" : "Learning Module belum dapat dibuka"}</h1><p className="mt-2 leading-6 text-body">{state.message}</p>{state.status === "error" && <button type="button" onClick={() => window.location.reload()} className="bk-button-secondary mt-5"><RotateCcw className="h-4 w-4" aria-hidden="true" />Coba lagi</button>}<Link href={backHref} className="bk-button-secondary mt-5">Kembali ke Roadmap</Link>{state.status === "denied" && <Link href="/program-belajar" className="bk-button-primary mt-5">Jelajahi Program</Link>}</section>
  </div></main>;

  const { lesson } = context;
  const videoUrl = context.video?.url || null;
  const onVideoEnded = () => {
    if (!videoUrl || !playbackRef.current.started || playbackRef.current.seeked) return;
    try {
      if (!markLessonVideoCompleted(userId, context.programId, context.stageId, lesson.id)) throw new Error("local storage unavailable");
      setCompletedIds(readCompletedLessonIds(userId, context.programId, context.stageId, stageLessons));
    } catch {
      setQuizState({ status: "error", quiz: null, message: "Penyimpanan lokal tidak tersedia; Lesson belum dapat ditandai selesai." });
    }
  };

  async function submitQuiz(event) {
    event.preventDefault();
    if (!quizState.quiz || answeredCount !== quizState.quiz.questions.length || submitting) return;
    setSubmitting(true);
    setQuizResult(null);
    try {
      const response = await fetch("/api/curriculum/quiz", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programSlug: context.programSlug,
          stageId: context.stageId,
          quizId: quizState.quiz.id,
          answers: quizState.quiz.questions.map((question) => ({ questionId: question.id, option: answers[question.id] })),
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.success || !payload.data) throw new Error(payload?.message || "Jawaban Quiz belum dapat dinilai.");
      setQuizResult(payload.data);
    } catch (error) {
      setQuizState((current) => ({ ...current, message: error.message || "Pengiriman Quiz gagal." }));
    } finally {
      setSubmitting(false);
    }
  }

  return <main className="bk-page"><div className="bk-container max-w-6xl py-5 sm:py-7">
    <nav aria-label="Breadcrumb" className="mb-5 flex flex-wrap items-center gap-2 text-sm text-muted"><Link href="/dashboard" className="hover:text-brand">Platform</Link><span aria-hidden="true">/</span><Link href={backHref} className="hover:text-brand">Learning Roadmap</Link><span aria-hidden="true">/</span><span className="text-ink" aria-current="page">Learning Module</span></nav>

    <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full bg-blue-700 px-4 py-2 text-sm font-bold text-white"><BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="break-words">{context.programName}</span></div>
    <header className="rounded-2xl border border-blue-100 bg-gradient-to-r from-blue-50 to-blue-100/70 p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4"><div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-wide text-brand">{context.programName}</p><h1 className="mt-2 break-words text-2xl font-bold leading-tight text-slate-950 sm:text-3xl">{lesson.title}</h1><p className="mt-2 text-sm font-medium text-slate-700">Stage {context.stageNumber} · {context.stageTitle} · Lesson {lesson.order} dari {stageLessons.length}</p></div><div className="flex shrink-0 flex-col items-start gap-2 sm:items-end">{lesson.contentStatus === "PROPOSED" ? <span className="rounded-full bg-violet-100 px-3 py-1.5 text-xs font-bold text-violet-800">PROPOSED</span> : <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-slate-600">Status editorial belum ditetapkan</span>}<span className="text-sm text-slate-700">Materi {videoUrl ? "tersedia" : "belum tersedia"}</span>{videoUrl && <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800">{context.video?.label || "Video demo bersama"}</span>}</div></div>
    </header>

    <div className="mt-5 grid min-w-0 gap-5 lg:grid-cols-[minmax(0,1.55fr)_minmax(300px,0.95fr)]">
      <article className="bk-surface min-w-0 p-4 sm:p-6">
        {allVideosComplete ? <section aria-labelledby="quiz-title">
          <div className="flex items-start gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700"><ClipboardList className="h-5 w-5" aria-hidden="true" /></span><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wide text-violet-700">Evaluasi Stage {context.stageNumber}</p><h2 id="quiz-title" className="break-words text-xl font-bold text-ink sm:text-2xl">{quizState.quiz?.title || context.quiz?.title || `Quiz Stage ${context.stageNumber}`}</h2><p className="mt-1 text-sm text-body">{quizState.quiz ? `${quizState.quiz.questions.length} pertanyaan · Nilai kelulusan ${quizState.quiz.passingScore}%` : `${context.quiz?.questionCount || ""} pertanyaan`}</p></div></div>
          {quizState.status === "loading" && <p className="mt-6 flex items-center gap-2 text-sm text-body" role="status"><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />Memuat pertanyaan Quiz…</p>}
          {quizState.status === "error" && <div className="mt-5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950" role="alert">{quizState.message}</div>}
          {quizState.status === "ready" && <form onSubmit={submitQuiz} className="mt-5 space-y-4">
            {quizState.quiz.questions.map((question, index) => <fieldset key={question.id} className="min-w-0 rounded-xl border border-slate-200 p-4"><legend className="max-w-full px-1 text-sm font-bold leading-6 text-slate-950">{index + 1}. {question.question}</legend><div className="mt-2 grid gap-2">{question.options.map((option) => <label key={`${question.id}-${option.key}`} className={`flex min-h-11 min-w-0 cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm leading-5 ${answers[question.id] === option.key ? "border-blue-400 bg-blue-50 text-blue-950" : "border-slate-200 hover:bg-slate-50"}`}><input type="radio" name={question.id} value={option.key} checked={answers[question.id] === option.key} onChange={() => { setAnswers((current) => ({ ...current, [question.id]: option.key })); setQuizResult(null); }} className="mt-0.5 accent-blue-600" /><span className="min-w-0 break-words">{option.text}</span></label>)}</div></fieldset>)}
            <div className="rounded-xl bg-slate-50 p-4 text-sm text-slate-700">{answeredCount} dari {quizState.quiz.questions.length} pertanyaan sudah dijawab. Jawaban dapat diubah sebelum dikirim.</div>
            {quizState.message && <p className="text-sm text-rose-700" role="alert">{quizState.message}</p>}
            <button type="submit" disabled={answeredCount !== quizState.quiz.questions.length || submitting} className="bk-button-primary min-h-12 w-full justify-center disabled:cursor-not-allowed disabled:opacity-50">{submitting ? "Menilai Quiz…" : "Kirim Jawaban Quiz"}</button>
            {quizResult && <section className={`rounded-xl border p-4 ${quizResult.passed ? "border-emerald-200 bg-emerald-50" : "border-amber-200 bg-amber-50"}`} aria-live="polite"><h3 className="font-bold text-slate-950">{quizResult.passed ? "Quiz lulus" : "Belum mencapai nilai kelulusan"}</h3><p className="mt-1 text-sm leading-6 text-slate-700">Nilai {quizResult.score}% · Batas lulus {quizResult.passingScore}%. Hasil ini hanya untuk sesi prototipe dan tidak disimpan permanen.</p><Link href={backHref} className="bk-button-secondary mt-3">Kembali ke Roadmap</Link></section>}
          </form>}
        </section> : <>
          <div className="flex items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand"><BookOpen className="h-5 w-5" aria-hidden="true" /></span><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wide text-brand">Ringkasan Lesson</p><h2 className="break-words text-xl font-bold text-ink sm:text-2xl">{lesson.title}</h2></div></div>
          <p className="mt-3 whitespace-pre-line break-words text-base leading-7 text-slate-700">{lesson.description}</p>
          {videoUrl ? <><div className="relative mt-5 overflow-hidden rounded-xl bg-black"><video ref={videoRef} key={`${lesson.id}-${videoUrl}`} src={videoUrl} controls playsInline preload="metadata" className="aspect-video w-full" aria-label={`Video demo bersama untuk ${lesson.title}`} onLoadStart={() => setVideoStatus("loading")} onLoadedMetadata={(event) => { setVideoDuration(event.currentTarget.duration); setVideoStatus("ready"); }} onCanPlay={() => setVideoStatus("ready")} onPlay={() => { playbackRef.current.started = true; }} onSeeking={() => { playbackRef.current.seeked = true; }} onEnded={onVideoEnded} onError={() => { playbackRef.current.started = false; setVideoStatus("error"); }}>Browser Anda tidak mendukung pemutaran video.</video>{videoStatus === "loading" && <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/60 text-sm font-semibold text-white" role="status"><LoaderCircle className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />Memuat video…</div>}{videoStatus === "error" && <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/95 p-5 text-center text-white" role="alert"><Info className="h-7 w-7 text-slate-300" aria-hidden="true" /><p className="mt-2 font-semibold">Video gagal dimuat</p><p className="mt-1 text-sm text-slate-300">Lesson belum ditandai selesai. Periksa koneksi lalu muat ulang video.</p><button type="button" className="mt-3 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20" onClick={() => { setVideoStatus("loading"); videoRef.current?.load(); }}>Muat ulang video</button></div>}</div><div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600"><span className="rounded-full bg-blue-50 px-2.5 py-1 font-semibold text-blue-800">{context.video?.label || "Video demo bersama"}</span><span>Durasi {formatMediaTime(videoDuration)}</span></div></> : <div className="mt-5 flex aspect-video flex-col items-center justify-center rounded-xl border border-blue-100 bg-gradient-to-br from-blue-50 to-slate-100 p-6 text-center" role="status"><span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-blue-700 shadow-sm"><Info className="h-6 w-6" aria-hidden="true" /></span><h3 className="mt-3 text-base font-bold text-slate-900">Video Lesson belum tersedia</h3><p className="mt-1 max-w-lg text-sm leading-6 text-slate-600">Belum ada sumber video yang dipetakan ke Lesson ini.</p></div>}
          <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50 p-4"><p className="flex items-center gap-2 text-sm font-bold text-blue-950"><Info className="h-4 w-4 shrink-0" aria-hidden="true" />{lesson.type === "material" ? "Konten pembelajaran lengkap belum tersedia" : "Materi pendukung belum tersedia"}</p><p className="mt-1 text-sm leading-6 text-blue-900">Judul dan deskripsi Lesson berasal dari kurikulum. {lesson.contentStatus === "PROPOSED" ? "Lesson berstatus editorial PROPOSED dan belum dinyatakan siap dipublikasikan." : "Konten video atau lampiran khusus belum dipetakan."}</p></div>
          <div className="mt-5 grid gap-3 rounded-xl border border-slate-200 p-4 sm:grid-cols-3"><div><p className="text-xs text-slate-500">Program</p><p className="mt-1 break-words text-sm font-semibold text-slate-900">{context.programName}</p></div><div><p className="text-xs text-slate-500">Stage</p><p className="mt-1 break-words text-sm font-semibold text-slate-900">Stage {context.stageNumber} · {context.stageTitle}</p></div><div><p className="text-xs text-slate-500">Lesson</p><p className="mt-1 text-sm font-semibold text-slate-900">Lesson {lesson.order} dari {stageLessons.length}</p></div></div>
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-4"><p className="text-sm font-semibold text-slate-900">Progress video prototipe</p><p className="mt-1 text-sm leading-6 text-slate-600">{completedIds.includes(lesson.id) ? "Video Lesson selesai diputar. Status tersimpan lokal pada perangkat ini." : "Lesson ditandai selesai hanya setelah event video ended, tanpa seek manual dan tanpa kegagalan pemutaran."}</p></div>
        </>}
      </article>

      <aside className="grid min-w-0 content-start gap-4">
        <section className="bk-surface min-w-0 p-4 sm:p-5"><h2 className="break-words text-lg font-bold text-ink">Daftar Lesson — {context.stageTitle}</h2><p className="mt-1 text-sm text-body">{stageLessons.length} Lesson dalam Stage {context.stageNumber}</p><ol className="mt-3 space-y-2">{stageLessons.map((stageLesson) => { const isCurrent = stageLesson.id === lesson.id; const isComplete = completedIds.includes(stageLesson.id); return <li key={stageLesson.id}><Link href={lessonHref(context.programSlug, context.stageId, stageLesson)} aria-current={isCurrent ? "page" : undefined} className={`flex min-h-12 min-w-0 items-start gap-3 rounded-xl border p-3 transition ${isCurrent ? "border-blue-200 bg-blue-50" : "border-slate-200 hover:bg-slate-50"}`}><span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${isCurrent ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-700"}`}>{isComplete ? <CheckCircle2 className="h-4 w-4" aria-label="Selesai" /> : stageLesson.order}</span><span className="min-w-0 flex-1"><span className="block break-words text-sm font-semibold leading-5 text-slate-900">{stageLesson.title}</span><span className="mt-1 flex flex-wrap gap-1.5">{stageLesson.contentStatus === "PROPOSED" && <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-bold text-violet-800">PROPOSED</span>}{isComplete && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">Selesai diputar · lokal</span>}</span></span></Link></li>; })}</ol></section>
        <section className="bk-surface min-w-0 p-4 sm:p-5"><div className="flex items-start gap-3 rounded-xl bg-violet-50 p-4"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 text-violet-700"><ClipboardList className="h-5 w-5" aria-hidden="true" /></span><div className="min-w-0"><h2 className="break-words font-bold text-slate-950">{context.quiz?.title || `Quiz Stage ${context.stageNumber}`}</h2><p className="mt-1 text-sm leading-5 text-slate-700">{allVideosComplete ? `${context.quiz?.questionCount || ""} pertanyaan · evaluasi terpisah` : `Quiz tersedia setelah ${stageLessons.length} video Lesson selesai diputar.`}</p></div></div>{!allVideosComplete && <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-slate-600"><LockKeyhole className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />Tuntaskan setiap video Lesson untuk membuka Quiz Stage.</p>}{allVideosComplete && quizState.status === "ready" && <p className="mt-3 flex items-center gap-2 text-xs text-slate-600"><Circle className="h-3.5 w-3.5 text-violet-600" aria-hidden="true" />Jawaban tidak disimpan permanen.</p>}</section>
        <Link href={backHref} className="bk-surface flex min-h-14 items-center justify-center gap-2 px-4 text-sm font-semibold text-brand hover:bg-blue-50"><BookOpen className="h-4 w-4" aria-hidden="true" />Kembali ke Roadmap</Link>
        <p className="rounded-xl border border-blue-100 bg-blue-50 p-4 text-xs leading-5 text-blue-950"><Info className="mr-1 inline h-4 w-4 align-text-bottom" aria-hidden="true" />Status pembelian dan penyelesaian saat ini menggunakan prototipe localStorage, bukan otorisasi atau progress server-side.</p>
      </aside>
    </div>
  </div></main>;
}
