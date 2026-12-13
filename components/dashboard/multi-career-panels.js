import Link from "next/link";
import { LoaderCircle } from "lucide-react";

function ProgramStatus({ label, value, tone = "neutral", detail }) {
  const toneClass = tone === "good" ? "bg-emerald-50 text-emerald-700" : tone === "primary" ? "bg-blue-50 text-blue-800" : "bg-slate-100 text-slate-600";
  return <div className="flex min-w-0 flex-col gap-2 rounded-xl border border-[var(--bk-border)] p-3 sm:flex-row sm:items-center sm:justify-between">
    <div className="min-w-0"><p className="text-xs font-medium text-muted">{label}</p>{detail && <p className="mt-1 text-xs leading-5 text-body">{detail}</p>}</div>
    <span className={`inline-flex w-fit max-w-full items-center rounded-full px-2.5 py-1 text-xs font-semibold ${toneClass}`}>{value}</span>
  </div>;
}

export default function MultiCareerPanels({ paths, selectedPathId, onSelectPath, currentPath, contextLoading, contextError, roadmap, roadmapError, enrollmentEligible }) {
  return <>
    <section className="bk-surface mb-5 p-5 sm:p-6" aria-labelledby="my-paths-title">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="bk-eyebrow">Perjalanan karier</p><h2 id="my-paths-title" className="mt-2 text-xl font-bold text-ink">My Career Paths</h2><p className="mt-1 max-w-2xl text-sm leading-5 text-body">Path ditampilkan berdasarkan rekam assessment atau enrollment pada akunmu.</p></div>
        {paths.length > 0 && <label className="w-full text-sm font-semibold text-ink sm:max-w-xs">Career Path aktif
          <select value={selectedPathId} onChange={(event) => onSelectPath(event.target.value)} className="bk-input mt-2 h-11 px-3 text-sm font-medium" aria-label="Pilih konteks Career Path">
            {paths.map((path) => <option key={path.id} value={path.id}>{path.name}</option>)}
          </select>
        </label>}
      </div>
      {paths.length ? <div className="mt-5 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{paths.map((path) => {
        const pathIsActive = path.id === selectedPathId;
        const showLearningProgress = Boolean(path.enrollmentId && path.moduleCount);
        const progressTotal = showLearningProgress ? path.moduleCount : path.requiredSkillCount;
        const progressValue = showLearningProgress ? path.completedModuleCount : path.assessedSkillCount;
        const progress = progressTotal ? Math.round((progressValue / progressTotal) * 100) : 0;
        const status = path.enrollmentStatus === "ACTIVE" ? "Enrollment aktif" : path.enrollmentStatus === "COMPLETED" ? "Program selesai" : path.enrollmentStatus === "ARCHIVED" ? "Enrollment diarsipkan" : path.assessedSkillCount >= path.requiredSkillCount && path.requiredSkillCount > 0 && path.hasPublishedClass && path.hasPublishedModules ? "Siap untuk enrollment" : path.assessmentAttemptCount ? "Assessment berjalan" : "Path dimulai";
        return <article key={path.id} className={`bk-surface bk-card-interactive min-w-0 p-4 shadow-none ${pathIsActive ? "border-blue-300 ring-2 ring-blue-100" : ""}`}>
          <div className="flex items-start justify-between gap-3"><h3 className="min-w-0 break-words font-bold leading-5 text-ink">{path.name}</h3><span className="shrink-0 rounded-full bg-[var(--bk-primary-light)] px-2.5 py-1 text-xs font-semibold text-brand">{status}</span></div>
          <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-body">{path.description || "Deskripsi Career Path belum tersedia."}</p>
          <div className="mt-4"><div className="flex items-center justify-between gap-3 text-xs"><span className="text-muted">{showLearningProgress ? "Progres pembelajaran" : "Skill assessment"}</span><span className="font-semibold text-ink">{progressValue} / {progressTotal}</span></div><div className="bk-progress-track mt-2"><div className="bk-progress-fill" style={{ width: `${progress}%` }} /></div></div>
          <div className="mt-4 flex flex-wrap items-center gap-2"><button type="button" aria-pressed={pathIsActive} onClick={() => onSelectPath(path.id)} className={pathIsActive ? "bk-button-primary min-h-10 px-3 py-2 text-xs" : "bk-button-secondary min-h-10 px-3 py-2 text-xs"}>{pathIsActive ? "Konteks aktif" : "Gunakan konteks"}</button><Link href={`/career-paths/${encodeURIComponent(path.slug)}`} className="inline-flex min-h-10 items-center px-2 text-xs font-bold text-brand hover:underline">Detail Career Path</Link></div>
        </article>;
      })}</div> : <div className="mt-5 flex flex-col items-start gap-3 rounded-xl border border-dashed border-[var(--bk-border)] bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between"><p className="text-sm leading-5 text-body">Belum ada rekam assessment atau enrollment. Jelajahi Career Path untuk memulai.</p><Link href="/career-paths" className="bk-button-secondary shrink-0">Jelajahi Career Path</Link></div>}
      {contextLoading && <p role="status" className="mt-4 flex items-center gap-2 text-sm text-muted"><LoaderCircle className="h-4 w-4 animate-spin text-brand" aria-hidden="true" />Memuat data untuk {currentPath?.name || "Career Path"}…</p>}
      {contextError && <p role="status" className="mt-3 text-sm text-rose-700">{contextError}</p>}
    </section>

    <section className="bk-surface mb-5 p-5 sm:p-6" aria-labelledby="program-status-title">
      <div className="mb-4"><p className="bk-eyebrow">Status program</p><h2 id="program-status-title" className="mt-2 text-xl font-bold text-ink">Program Status Center</h2><p className="mt-1 text-sm text-body">{currentPath ? `Status untuk ${currentPath.name}.` : "Pilih Career Path untuk melihat status perjalanan."}</p></div>
      {currentPath ? <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <ProgramStatus label="Career Path" value="Terkait akun" tone="primary" detail="Didasarkan pada rekam assessment atau enrollment." />
        <ProgramStatus label="Funding registration" value="Data belum tersedia" detail="Sistem belum menyimpan pendaftaran atau status funding." />
        <ProgramStatus label="Enrollment" value={currentPath.enrollmentStatus === "ACTIVE" ? "Aktif" : currentPath.enrollmentStatus === "COMPLETED" ? "Selesai" : currentPath.enrollmentStatus === "ARCHIVED" ? "Diarsipkan" : "Belum terdaftar"} tone={currentPath.enrollmentStatus === "ACTIVE" ? "good" : "neutral"} />
        <ProgramStatus label="Eligibility enrollment" value={enrollmentEligible || currentPath.enrollmentStatus === "ACTIVE" ? "Terpenuhi" : "Belum terpenuhi"} tone={enrollmentEligible || currentPath.enrollmentStatus === "ACTIVE" ? "good" : "neutral"} detail={!currentPath.hasPublishedClass ? "Kelas aktif belum tersedia." : !currentPath.hasPublishedModules ? "Kelas belum memiliki modul aktif." : `${currentPath.assessedSkillCount} dari ${currentPath.requiredSkillCount} skill telah dinilai.`} />
        <ProgramStatus label="Learning access" value={currentPath.enrollmentStatus === "ACTIVE" && roadmap?.roadmapId ? "Tersedia" : "Belum tersedia"} tone={currentPath.enrollmentStatus === "ACTIVE" && roadmap?.roadmapId ? "good" : "neutral"} detail={roadmapError || undefined} />
        <ProgramStatus label="Roadmap" value={roadmap?.roadmapId ? "Aktif" : contextLoading ? "Memuat" : "Belum tersedia"} tone={roadmap?.roadmapId ? "primary" : "neutral"} />
      </div> : <p className="rounded-xl bg-slate-50 p-4 text-sm leading-5 text-body">Funding, eligibility, dan enrollment akan tampil berdasarkan data sistem setelah tersedia.</p>}
    </section>
  </>;
}
