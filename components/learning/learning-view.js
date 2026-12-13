"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen, Check, CircleCheck, ClipboardList, Code2,
  Download, FileText, FolderOpen, Info, LoaderCircle, Lock, Maximize,
  Play, RotateCcw, ShieldCheck, Video,
} from "lucide-react";

const TEMPORARY_VIDEO_SOURCE = "/api/videos/video1";
const TABS = [
  { id: "overview", label: "Deskripsi & Materi", icon: BookOpen },
  { id: "code", label: "Kode & Catatan", icon: Code2 },
  { id: "resources", label: "Materi Pendukung", icon: FolderOpen },
];

function isPlayableVideo(material) {
  return Boolean(material?.url && /video|mp4|stream/i.test(String(material.type || "")));
}

function statusLabel(status) {
  if (status === "COMPLETED") return "Selesai";
  if (status === "IN_PROGRESS") return "Berlangsung";
  if (status === "AVAILABLE") return "Tersedia";
  return "Terkunci";
}

function EmptyPanel({ icon: Icon, title, children }) {
  return <div className="flex min-h-44 flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--bk-border)] bg-slate-50 px-5 py-8 text-center">
    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-muted shadow-sm"><Icon className="h-5 w-5" aria-hidden="true" /></span>
    <h3 className="mt-3 font-semibold text-ink">{title}</h3>
    <p className="mt-1 max-w-md text-sm leading-6 text-body">{children}</p>
  </div>;
}

export default function LearningView() {
  const [state, setState] = useState({ loading: true, data: null, error: "", status: 0 });
  const [activeModuleId, setActiveModuleId] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [videoState, setVideoState] = useState("loading");
  const [playbackRate, setPlaybackRate] = useState("1");
  const videoRef = useRef(null);
  const playerRef = useRef(null);

  async function fetchRoadmap() {
    try {
      const response = await fetch("/api/roadmap", { credentials: "same-origin", cache: "no-store" });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.success) {
        return { loading: false, data: null, error: payload?.message || "Data Learning belum dapat dimuat.", status: response.status };
      }
      return { loading: false, data: payload.data, error: "", status: response.status };
    } catch {
      return { loading: false, data: null, error: "Koneksi terputus. Periksa jaringan lalu coba lagi.", status: 0 };
    }
  }

  function load() {
    setState({ loading: true, data: null, error: "", status: 0 });
    fetchRoadmap().then(setState);
  }

  useEffect(() => {
    let active = true;
    fetchRoadmap().then((value) => { if (active) setState(value); });
    return () => { active = false; };
  }, []);

  const modules = useMemo(() => state.data?.modules || [], [state.data]);
  const completedCount = modules.filter((module) => module.progress?.status === "COMPLETED").length;
  const progressPercent = modules.length ? Math.round(completedCount / modules.length * 100) : 0;
  const selectedModule = useMemo(() => modules.find((module) => module.id === activeModuleId)
    || modules.find((module) => module.progress?.status === "IN_PROGRESS")
    || modules.find((module) => module.progress?.status === "AVAILABLE")
    || modules.find((module) => module.progress?.status === "COMPLETED")
    || null, [modules, activeModuleId]);
  const playableMaterial = selectedModule?.materials?.find(isPlayableVideo);
  const videoSource = playableMaterial?.url || "";
  const selectedIndex = selectedModule ? modules.findIndex((module) => module.id === selectedModule.id) : -1;
  const previousModule = selectedIndex > 0 ? modules[selectedIndex - 1] : null;
  const nextModule = selectedIndex >= 0 && selectedIndex < modules.length - 1 ? modules[selectedIndex + 1] : null;
  const materials = selectedModule?.materials || [];
  const resources = materials.filter((material) => material.url && !isPlayableVideo(material));
  const textMaterials = materials.filter((material) => material.content);

  function changeSpeed(value) {
    setPlaybackRate(value);
    if (videoRef.current) videoRef.current.playbackRate = Number(value);
  }

  async function toggleFullscreen() {
    const player = playerRef.current;
    if (!player) return;
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else if (player.requestFullscreen) await player.requestFullscreen();
      else if (videoRef.current?.webkitEnterFullscreen) videoRef.current.webkitEnterFullscreen();
    } catch { /* Native controls remain available if fullscreen is restricted. */ }
  }

  const isPrerequisiteState = state.status === 409;

  return <main className="bk-page">
    <div className="bk-container max-w-[1440px] py-5 sm:py-7">
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-xs font-medium text-muted sm:text-sm">
        <Link href="/dashboard" className="hover:text-brand">Platform</Link><span aria-hidden="true">/</span>
        <Link href="/roadmap" className="hover:text-brand">Learning Roadmap</Link><span aria-hidden="true">/</span>
        <span className="text-ink" aria-current="page">Learning Module</span>
      </nav>

      <header className="bk-surface mb-5 overflow-hidden p-5 sm:mb-6 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex min-h-7 items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 text-xs font-semibold text-brand"><Video className="h-3.5 w-3.5" aria-hidden="true" /> Learning Module</span>
              {state.data?.careerPath && <span className="inline-flex min-h-7 items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 text-xs font-semibold text-emerald-800"><ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />{state.data.careerPath.name}</span>}
            </div>
            <h1 className="mt-3 text-2xl font-bold leading-tight tracking-tight text-ink sm:text-3xl">{selectedModule?.title || "Ruang belajar"}</h1>
            <p className="mt-2 max-w-3xl text-sm leading-6 text-body sm:text-base">{selectedModule?.summary || "Materi dan progres mengikuti enrollment serta roadmap aktif pada akun peserta."}</p>
          </div>
          <div className="w-full rounded-2xl border border-[var(--bk-border)] bg-slate-50 p-4 sm:w-[250px] sm:shrink-0">
            <div className="flex items-center justify-between gap-3 text-sm"><span className="font-semibold text-ink">Progres Modul</span><span className="font-bold text-brand">{modules.length ? `${progressPercent}%` : "—"}</span></div>
            <div className="bk-progress-track mt-3" role="progressbar" aria-label="Progres modul selesai" aria-valuemin={0} aria-valuemax={modules.length || 1} aria-valuenow={completedCount}><div className="bk-progress-fill" style={{ width: `${progressPercent}%` }} /></div>
            <div className="mt-2 flex justify-between gap-2 text-xs text-muted"><span>{modules.length ? `${completedCount} dari ${modules.length} modul selesai` : "Belum ada modul aktif"}</span><span>{state.loading ? "Memuat" : ""}</span></div>
          </div>
        </div>
      </header>

      {state.loading && <section className="bk-surface flex min-h-64 items-center justify-center gap-3 p-6" role="status"><LoaderCircle className="h-5 w-5 animate-spin text-brand" aria-hidden="true" />Memuat enrollment dan modul…</section>}

      {!state.loading && state.error && <>
        <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(300px,.92fr)]">
          <section className="bk-surface min-w-0 p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><div><p className="bk-eyebrow">Video player</p><h2 className="mt-1 text-base font-semibold text-ink">Pratinjau teknis</h2></div><span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">Video sementara</span></div>
            <div ref={playerRef} className="relative overflow-hidden rounded-2xl bg-slate-950">
              <video ref={videoRef} className="aspect-video w-full bg-slate-950" controls preload="metadata" playsInline src={TEMPORARY_VIDEO_SOURCE} onLoadStart={() => setVideoState("loading")} onCanPlay={() => setVideoState("ready")} onError={() => setVideoState("error")}>
                Browser Anda tidak mendukung pemutaran video.
              </video>
              {videoState === "loading" && <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/50 text-sm font-medium text-white" role="status"><LoaderCircle className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />Memuat video…</div>}
              {videoState === "error" && <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/95 p-6 text-center text-white"><Video className="h-8 w-8 text-slate-300" aria-hidden="true" /><p className="mt-3 font-semibold">Video belum dapat diputar</p><p className="mt-1 text-sm text-slate-300">Coba muat ulang player atau periksa koneksi.</p><button type="button" className="mt-4 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20" onClick={() => { setVideoState("loading"); if (videoRef.current) { videoRef.current.load(); } }}>Muat ulang video</button></div>}
            </div>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
              <p className="max-w-xl text-xs leading-5 text-muted">File lokal untuk pengujian kontrol player. Ini bukan materi resmi dan tidak memperbarui progres belajar.</p>
              <div className="flex items-center gap-2"><label htmlFor="preview-speed" className="text-xs font-medium text-muted">Kecepatan</label><select id="preview-speed" value={playbackRate} onChange={(event) => changeSpeed(event.target.value)} className="min-h-9 rounded-lg border bg-white px-2 text-xs font-semibold text-ink"><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select><button type="button" onClick={toggleFullscreen} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--bk-border)] text-body hover:bg-slate-50" aria-label="Layar penuh"><Maximize className="h-4 w-4" aria-hidden="true" /></button></div>
            </div>
          </section>
          <aside className="grid content-start gap-5">
            <section className="bk-surface p-5"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-brand"><ClipboardList className="h-5 w-5" aria-hidden="true" /></span><div><h2 className="font-bold text-ink">Syllabus modul</h2><p className="text-xs text-muted">Data dari roadmap aktif</p></div></div><div className="mt-4"><EmptyPanel icon={BookOpen} title="Syllabus belum tersedia">Modul muncul setelah assessment dan enrollment aktif tersedia pada akun ini.</EmptyPanel></div></section>
            <section className="bk-surface p-5"><div className="flex items-center gap-3"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><Check className="h-5 w-5" aria-hidden="true" /></span><div><h2 className="font-bold text-ink">Evaluasi & milestone</h2><p className="text-xs text-muted">Mengikuti materi yang dipublikasikan</p></div></div><div className="mt-4"><EmptyPanel icon={Lock} title="Evaluasi belum tersedia">Belum ada data evaluasi yang dapat dibuka dari Learning Module.</EmptyPanel></div></section>
          </aside>
        </div>
        <section className="bk-surface mt-5 p-5 sm:mt-6 sm:p-7" aria-labelledby="learning-empty-title">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-brand"><Info className="h-6 w-6" aria-hidden="true" /></span><div className="min-w-0 flex-1"><h2 id="learning-empty-title" className="text-xl font-bold text-ink">{isPrerequisiteState ? "Belum ada materi belajar untuk akun ini" : "Learning belum dapat dimuat"}</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-body">{state.error}</p>{!isPrerequisiteState && <p className="mt-2 text-sm text-muted">Periksa koneksi atau coba muat ulang halaman.</p>}</div><div className="flex w-full flex-wrap gap-3 sm:w-auto">{isPrerequisiteState && <Link href="/skill-assessment" className="bk-button-primary">Buka Skill Assessment</Link>}<button type="button" onClick={load} className="bk-button-secondary"><RotateCcw className="h-4 w-4" aria-hidden="true" />Coba lagi</button></div></div>
        </section>
      </>}

      {!state.loading && state.data && <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.8fr)_minmax(300px,.92fr)]">
        <div className="grid min-w-0 content-start gap-5">
          <section className="bk-surface min-w-0 p-4 sm:p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3"><div className="min-w-0"><p className="bk-eyebrow">{selectedModule ? `Modul ${selectedModule.modulePosition ?? selectedModule.position} · ${selectedModule.skill?.name || "Skill"}` : "Video pembelajaran"}</p><h2 className="mt-1 break-words text-base font-semibold text-ink">{playableMaterial?.title || selectedModule?.title || "Materi video belum tersedia"}</h2></div><span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-body">{videoSource ? "Video materi" : "Belum ada video"}</span></div>
            {videoSource ? <>
              <div ref={playerRef} className="relative overflow-hidden rounded-2xl bg-slate-950">
                <video key={`${selectedModule.id}-${playableMaterial.id}`} ref={videoRef} className="aspect-video w-full bg-slate-950" controls preload="metadata" playsInline src={videoSource} onLoadStart={() => setVideoState("loading")} onCanPlay={() => setVideoState("ready")} onError={() => setVideoState("error")}>
                  Browser Anda tidak mendukung pemutaran video.
                </video>
                {videoState === "loading" && <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-slate-950/50 text-sm font-medium text-white" role="status"><LoaderCircle className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />Memuat video…</div>}
                {videoState === "error" && <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-950/95 p-6 text-center text-white"><Video className="h-8 w-8 text-slate-300" aria-hidden="true" /><p className="mt-3 font-semibold">Video belum dapat diputar</p><p className="mt-1 text-sm text-slate-300">Coba muat ulang player atau periksa sumber materi.</p><button type="button" className="mt-4 rounded-lg bg-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/20" onClick={() => videoRef.current?.load()}>Muat ulang video</button></div>}
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-muted">Kontrol pemutaran disediakan oleh browser.</p><div className="flex items-center gap-2"><label htmlFor="lesson-speed" className="text-xs font-medium text-muted">Kecepatan</label><select id="lesson-speed" value={playbackRate} onChange={(event) => changeSpeed(event.target.value)} className="min-h-9 rounded-lg border bg-white px-2 text-xs font-semibold text-ink"><option value="0.75">0.75×</option><option value="1">1×</option><option value="1.25">1.25×</option><option value="1.5">1.5×</option><option value="2">2×</option></select><button type="button" onClick={toggleFullscreen} className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--bk-border)] text-body hover:bg-slate-50" aria-label="Layar penuh"><Maximize className="h-4 w-4" aria-hidden="true" /></button></div></div>
            </> : <EmptyPanel icon={Video} title={selectedModule ? "Video belum ditambahkan" : "Belum ada modul untuk diputar"}>{selectedModule ? "Modul ini belum memiliki materi video dengan URL yang dipublikasikan." : "Materi video akan tampil di sini setelah roadmap aktif menyediakan modul."}</EmptyPanel>}
            {selectedModule && <><div className="mt-5 border-b border-[var(--bk-border)] pb-4"><div className="flex flex-wrap items-start justify-between gap-3"><div className="min-w-0"><h3 className="break-words text-lg font-bold text-ink">{selectedModule.title}</h3>{selectedModule.summary && <p className="mt-2 text-sm leading-6 text-body">{selectedModule.summary}</p>}</div><span className="shrink-0 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-brand">{statusLabel(selectedModule.progress?.status)}</span></div></div><div className="flex flex-wrap justify-between gap-3 pt-4"><button type="button" disabled={!previousModule || previousModule.progress?.status === "LOCKED"} onClick={() => setActiveModuleId(previousModule?.id)} className="bk-button-secondary disabled:cursor-not-allowed disabled:opacity-50">Materi sebelumnya</button><button type="button" disabled={!nextModule || nextModule.progress?.status === "LOCKED"} onClick={() => setActiveModuleId(nextModule?.id)} className="bk-button-primary disabled:cursor-not-allowed disabled:opacity-50">Materi berikutnya</button></div></>}
          </section>

          <section className="bk-surface min-w-0 overflow-hidden">
            <div role="tablist" aria-label="Konten Learning Module" className="flex min-w-0 overflow-x-auto border-b border-[var(--bk-border)]">
              {TABS.map(({ id, label, icon: Icon }) => <button key={id} type="button" role="tab" id={`learning-tab-${id}`} aria-selected={activeTab === id} aria-controls="learning-tab-panel" onClick={() => setActiveTab(id)} className={`flex min-h-12 shrink-0 items-center gap-2 border-b-2 px-4 text-sm font-semibold transition sm:px-5 ${activeTab === id ? "border-brand text-brand" : "border-transparent text-muted hover:text-ink"}`}><Icon className="h-4 w-4" aria-hidden="true" />{label}</button>)}
            </div>
            <div id="learning-tab-panel" role="tabpanel" aria-labelledby={`learning-tab-${activeTab}`} className="p-4 sm:p-6">
              {activeTab === "overview" && (textMaterials.length ? <div className="space-y-4">{textMaterials.map((material) => <article key={material.id} className="rounded-xl border border-[var(--bk-border)] bg-white p-4"><h3 className="font-bold text-ink">{material.title}</h3><p className="mt-2 whitespace-pre-line text-sm leading-6 text-body">{material.content}</p></article>)}</div> : <EmptyPanel icon={FileText} title="Deskripsi materi belum tersedia">Ringkasan tambahan akan tampil setelah materi tersedia pada modul aktif.</EmptyPanel>)}
              {activeTab === "code" && <EmptyPanel icon={Code2} title="Belum ada catatan atau snippet">Konten kode hanya tampil jika disediakan sebagai materi pada modul ini.</EmptyPanel>}
              {activeTab === "resources" && (resources.length ? <div className="grid min-w-0 gap-3 sm:grid-cols-2">{resources.map((material) => <a key={material.id} href={material.url} target="_blank" rel="noreferrer" className="flex min-w-0 items-start gap-3 rounded-xl border border-[var(--bk-border)] p-4 transition hover:border-blue-200 hover:bg-blue-50/40"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand"><Download className="h-4 w-4" aria-hidden="true" /></span><span className="min-w-0"><span className="block break-words text-sm font-semibold text-ink">{material.title}</span><span className="mt-1 block text-xs text-muted">{material.type || "Materi pendukung"}</span></span></a>)}</div> : <EmptyPanel icon={FolderOpen} title="Belum ada materi pendukung">File atau tautan pendukung akan muncul di sini jika ditambahkan pada modul.</EmptyPanel>)}
            </div>
          </section>
        </div>

        <aside className="grid min-w-0 content-start gap-5">
          <section className="bk-surface min-w-0 p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3 border-b border-[var(--bk-border)] pb-4"><div className="flex min-w-0 items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-brand"><ClipboardList className="h-5 w-5" aria-hidden="true" /></span><div className="min-w-0"><h2 className="font-bold text-ink">Syllabus modul</h2><p className="text-xs text-muted">{modules.length} {modules.length === 1 ? "modul" : "modul"} · {completedCount} selesai</p></div></div></div>
            {modules.length ? <ol className="mt-4 space-y-2">{modules.map((module, index) => {
              const selected = selectedModule?.id === module.id;
              const locked = module.progress?.status === "LOCKED";
              return <li key={module.id}><button type="button" disabled={locked} aria-current={selected ? "step" : undefined} onClick={() => setActiveModuleId(module.id)} className={`flex min-h-[68px] w-full min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition disabled:cursor-not-allowed disabled:opacity-65 ${selected ? "border-2 border-brand bg-blue-50/50" : "border-[var(--bk-border)] hover:border-blue-200 hover:bg-slate-50"}`}>
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${module.progress?.status === "COMPLETED" ? "bg-emerald-100 text-emerald-700" : locked ? "bg-slate-100 text-muted" : "bg-blue-50 text-brand"}`}>{module.progress?.status === "COMPLETED" ? <CircleCheck className="h-4 w-4" aria-hidden="true" /> : locked ? <Lock className="h-4 w-4" aria-hidden="true" /> : selected ? <Play className="h-4 w-4 fill-current" aria-hidden="true" /> : <span className="text-xs font-bold">{index + 1}</span>}</span>
                <span className="min-w-0 flex-1"><span className="block break-words text-sm font-semibold leading-5 text-ink">{module.title}</span><span className="mt-1 block text-xs text-muted">{module.skill?.name || `Modul ${module.modulePosition ?? module.position}`} · {statusLabel(module.progress?.status)}</span></span>
              </button></li>;
            })}</ol> : <div className="mt-4"><EmptyPanel icon={BookOpen} title="Syllabus belum tersedia">Modul tampil sesuai roadmap aktif peserta.</EmptyPanel></div>}
            <Link href="/roadmap" className="mt-4 inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-brand hover:underline">Lihat Learning Roadmap</Link>
          </section>

          <section className="bk-surface p-4 sm:p-5"><div className="flex items-center gap-3 border-b border-[var(--bk-border)] pb-4"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700"><Check className="h-5 w-5" aria-hidden="true" /></span><div><h2 className="font-bold text-ink">Evaluasi & milestone</h2><p className="text-xs text-muted">Kuis dan milestone yang tersedia</p></div></div><div className="mt-4"><EmptyPanel icon={Lock} title="Evaluasi belum tersedia">Belum ada data kuis atau milestone yang terhubung pada materi ini.</EmptyPanel></div><p className="mt-3 text-xs leading-5 text-muted">Status progres modul ditampilkan dari roadmap peserta.</p></section>

          <section className="bk-surface p-4 sm:p-5"><div className="flex items-center justify-between gap-3"><div><p className="bk-eyebrow">Pendamping belajar</p><h2 className="mt-1 font-bold text-ink">Mentor</h2></div><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-muted">Belum tersedia</span></div><div className="mt-4 rounded-xl border border-dashed border-[var(--bk-border)] bg-slate-50 p-4 text-sm leading-6 text-body">Informasi mentor belum disediakan pada data Learning Module.</div></section>
        </aside>
      </div>}
    </div>
  </main>;
}
