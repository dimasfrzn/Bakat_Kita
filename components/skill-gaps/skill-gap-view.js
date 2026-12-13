"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, CircleHelp, LoaderCircle, RefreshCw, TrendingUp } from "lucide-react";

function SkillGapRow({ skill, pathSlug }) {
  const percent = skill.targetLevel > 0 ? Math.min(100, Math.round((skill.effectiveLevel / skill.targetLevel) * 100)) : 0;
  const statusLabel = skill.status === "AT_TARGET" ? "Target tercapai" : skill.status === "NOT_ASSESSED" ? "Belum dinilai" : `Gap ${skill.gap}`;
  const statusTone = skill.status === "AT_TARGET" ? "bg-emerald-50 text-emerald-700" : skill.status === "GAP" ? "bg-blue-50 text-blue-800" : "bg-slate-100 text-slate-600";

  return <article className="bk-surface bk-card-interactive min-w-0 p-4 sm:p-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--bk-primary-light)] text-brand"><TrendingUp className="h-5 w-5" aria-hidden="true" /></span><div className="min-w-0"><h3 className="break-words font-semibold text-ink">{skill.skillName}</h3><p className="mt-1 text-sm text-muted">Level {skill.effectiveLevel} dari target {skill.targetLevel}</p></div></div>
      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusTone}`}>{statusLabel}</span>
    </div>
    <div className="mt-4 h-1 overflow-hidden rounded-full bg-slate-100" role="progressbar" aria-label={`Progres ${skill.skillName}`} aria-valuemin={0} aria-valuemax={skill.targetLevel} aria-valuenow={skill.effectiveLevel}>
      <div className="h-full rounded-full bg-brand transition-[width]" style={{ width: `${percent}%` }} />
    </div>
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><p className="text-xs text-muted">Prioritas belajar: {skill.priority}{skill.assessmentLevel === null ? " · Belum ada hasil assessment" : ` · Assessment level ${skill.assessmentLevel}`}</p><Link href={`/skill-assessment?path=${encodeURIComponent(pathSlug || "")}`} className="inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-brand hover:underline">{skill.status === "AT_TARGET" ? "Lihat hasil" : "Lanjutkan assessment"}</Link></div>
  </article>;
}

export default function SkillGapView() {
  const [state, setState] = useState({ loading: true, data: null, error: "" });
  const [filter, setFilter] = useState("ALL");
  const load = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: "" }));
    try {
      const roadmapResponse = await fetch("/api/roadmap", { credentials: "same-origin", cache: "no-store" });
      const roadmapPayload = await roadmapResponse.json().catch(() => null);
      const pathId = roadmapPayload?.data?.careerPath?.id;
      if (roadmapResponse.ok && roadmapPayload?.success && pathId) {
        const response = await fetch(`/api/skill-gaps?careerPathId=${encodeURIComponent(pathId)}`, { credentials: "same-origin", cache: "no-store" });
        const payload = await response.json().catch(() => null);
        if (!response.ok || !payload?.success) throw new Error(payload?.message || "Skill gap belum dapat dimuat.");
        setState({ loading: false, data: payload.data, error: "" });
        return;
      }

      const dashboardResponse = await fetch("/api/dashboard", { credentials: "same-origin", cache: "no-store" });
      const dashboardPayload = await dashboardResponse.json().catch(() => null);
      if (!dashboardResponse.ok || !dashboardPayload?.success) {
        throw new Error(dashboardPayload?.message || "Data Career Path peserta belum dapat dimuat.");
      }

      const paths = dashboardPayload.data?.careerPaths || [];
      const recommendedPathId = dashboardPayload.data?.latestCompleted?.recommendations?.find(
        (recommendation) => paths.some((path) => path.id === recommendation.careerPathId)
      )?.careerPathId;
      const activeEnrollmentPath = paths.find((path) => path.enrollmentStatus === "ACTIVE");
      const recommendedPath = paths.find((path) => path.id === recommendedPathId);
      const latestAssessmentPath = [...paths].sort((left, right) =>
        new Date(right.latestAssessmentAt || 0) - new Date(left.latestAssessmentAt || 0)
      )[0];
      const currentPath = activeEnrollmentPath || recommendedPath || latestAssessmentPath;

      if (!currentPath?.id) {
        throw new Error("Skill Gap tersedia setelah hasil Skill Assessment atau enrollment tercatat.");
      }

      const response = await fetch(`/api/skill-gaps?careerPathId=${encodeURIComponent(currentPath.id)}`, { credentials: "same-origin", cache: "no-store" });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.success) throw new Error(payload?.message || "Skill gap belum dapat dimuat.");
      setState({ loading: false, data: payload.data, error: "" });
    } catch (error) {
      setState({ loading: false, data: null, error: error.message });
    }
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => { void load(); }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

  const skills = state.data?.skills || [];
  const atTargetCount = skills.filter((skill) => skill.status === "AT_TARGET").length;
  const gapCount = skills.filter((skill) => skill.status === "GAP").length;
  const filteredSkills = filter === "ALL" ? skills : skills.filter((skill) => skill.status === filter);

  return <main className="bk-page"><div className="bk-container max-w-6xl py-6 sm:py-8">
    <header className="mb-7"><p className="bk-eyebrow">Skill Gap Analysis</p><h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Peta kesenjangan skill</h1><p className="mt-3 max-w-2xl leading-7 text-body">Bandingkan level assessment dan progres pembelajaran dengan target pada Career Path. Angka mengikuti data dan perhitungan server.</p></header>
    {state.loading && <section role="status" className="bk-surface flex items-center gap-3 p-6"><LoaderCircle className="h-5 w-5 animate-spin text-brand" aria-hidden="true" />Memuat data skill gap…</section>}
    {!state.loading && state.error && <section className="bk-surface p-6 sm:p-8"><CircleHelp className="h-9 w-9 text-brand" aria-hidden="true" /><h2 className="mt-4 text-xl font-bold text-ink">Data Skill Gap belum tersedia</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-body">{state.error}</p><div className="mt-5 flex flex-wrap gap-3"><Link href="/career-paths" className="bk-button-primary">Pilih Career Path </Link><Link href="/skill-assessment" className="bk-button-secondary">Buka assessment</Link><button type="button" onClick={() => void load()} className="bk-button-secondary"><RefreshCw className="h-4 w-4" aria-hidden="true" />Coba lagi</button></div></section>}
    {!state.loading && state.data && <>
      <section className="bk-surface mb-6 p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4"><div><p className="bk-eyebrow">Analisis kesiapan karier</p><h2 className="mt-2 text-2xl font-bold text-ink">{state.data.careerPath.name}</h2><p className="mt-2 max-w-2xl text-sm leading-6 text-body">Perbandingan level assessment dan progres modul dengan target skill yang tersimpan untuk Career Path ini.</p></div><span className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-800"><CheckCircle2 className="h-4 w-4" aria-hidden="true" />Data akun aktual</span></div>
        <div className="mt-6 grid gap-3 sm:grid-cols-3"><div className="rounded-xl border border-[var(--bk-border)] bg-slate-50 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-muted">Skill dipetakan</p><p className="mt-2 text-2xl font-bold text-ink">{skills.length}</p></div><div className="rounded-xl border border-[var(--bk-border)] bg-emerald-50/60 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-emerald-800">Target tercapai</p><p className="mt-2 text-2xl font-bold text-emerald-800">{atTargetCount}</p></div><div className="rounded-xl border border-[var(--bk-border)] bg-blue-50/60 p-4"><p className="text-xs font-semibold uppercase tracking-wide text-blue-800">Perlu ditingkatkan</p><p className="mt-2 text-2xl font-bold text-blue-800">{gapCount}</p></div></div>
      </section>
      <section aria-labelledby="skill-gap-details">
        <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"><div><p className="bk-eyebrow">Kompetensi</p><h2 id="skill-gap-details" className="mt-2 text-xl font-bold text-ink">Analisis rincian keterampilan</h2></div><div role="group" aria-label="Filter status skill" className="flex flex-wrap gap-2">{[{ id: "ALL", label: `Semua (${skills.length})` }, { id: "GAP", label: `Perlu ditingkatkan (${gapCount})` }, { id: "AT_TARGET", label: `Target tercapai (${atTargetCount})` }].map((item) => <button key={item.id} type="button" aria-pressed={filter === item.id} onClick={() => setFilter(item.id)} className={`min-h-10 rounded-lg border px-3 text-xs font-semibold transition ${filter === item.id ? "border-brand bg-blue-50 text-brand" : "border-[var(--bk-border)] bg-white text-muted hover:border-slate-300"}`}>{item.label}</button>)}</div></div>
        {filteredSkills.length ? <div className="grid gap-3 xl:grid-cols-2">{filteredSkills.map((skill) => <SkillGapRow key={skill.skillId} skill={skill} pathSlug={state.data.careerPath.slug} />)}</div> : <p className="rounded-xl border border-dashed border-[var(--bk-border)] p-5 text-sm text-body">Tidak ada skill pada kategori ini.</p>}
      </section>
      <div className="mt-5 flex flex-wrap gap-3"><Link href={`/skill-assessment?path=${encodeURIComponent(state.data.careerPath.slug)}`} className="bk-button-secondary">Lanjutkan Skill Assessment</Link><Link href="/roadmap" className="bk-button-primary">Buka Learning Roadmap </Link></div>
    </>}
  </div></main>;
}
