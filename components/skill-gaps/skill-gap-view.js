"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

const LEVEL_BADGE_TONES = {
  Advanced: "bg-emerald-50 text-emerald-700",
  Intermediate: "bg-blue-50 text-brand",
  Beginner: "bg-slate-100 text-slate-600",
};

function formatTargetLevelLabel(label) {
  const raw = String(label || "").trim();
  if (!raw) return "";
  const parts = raw.split(/\s*[–-]\s*/).map((part) => part.trim()).filter(Boolean);
  if (parts.length === 2 && parts[0].toLowerCase() === parts[1].toLowerCase()) {
    return parts[0];
  }
  return raw;
}

function CareerPathSelector({ careerPaths, selectedId, onSelect }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);
  const selected = careerPaths.find((item) => item.id === selectedId) || careerPaths[0] || null;

  useEffect(() => {
    if (!open) return undefined;
    function handleOutside(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setOpen(false);
      }
    }
    function handleEscape(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  if (!selected) return null;

  return (
    <div ref={containerRef} className="relative w-full sm:w-64">
      <p className="mb-1.5 text-xs font-medium text-muted">Pilih Career Path</p>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
        className="flex w-full items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-left text-sm font-semibold text-ink shadow-xs transition hover:border-blue-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
      >
        <span className="truncate">{selected.name}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-500 transition-transform ${
            open ? "rotate-180" : ""
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label="Daftar Career Path"
          className="absolute right-0 z-30 mt-1.5 w-full rounded-xl border border-slate-200 bg-white p-1.5 shadow-lg"
        >
          {careerPaths.map((item) => {
            const isActive = item.id === selected.id;
            return (
              <li key={item.id} role="option" aria-selected={isActive}>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    if (item.id !== selected.id) onSelect(item.id);
                  }}
                  className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition ${
                    isActive
                      ? "bg-blue-50 font-semibold text-brand"
                      : "font-medium text-ink hover:bg-slate-50"
                  }`}
                >
                  <span className="truncate">{item.name}</span>
                  {isActive && <Check className="h-4 w-4 shrink-0 text-brand" aria-hidden="true" />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

export default function SkillGapView({ careerPaths = [], initialCareerPathId = "" }) {
  const [selectedPathId, setSelectedPathId] = useState(
    () => initialCareerPathId || careerPaths[0]?.id || ""
  );
  const [state, setState] = useState({
    loading: Boolean(initialCareerPathId || careerPaths[0]?.id),
    data: null,
    error: "",
  });

  useEffect(() => {
    if (!selectedPathId) return undefined;
    const controller = new AbortController();
    fetch(`/api/skill-gaps?careerPathId=${encodeURIComponent(selectedPathId)}`, {
      credentials: "same-origin",
      cache: "no-store",
      signal: controller.signal,
    })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok || !payload?.success) {
          throw new Error(payload?.message || "Skill gap belum dapat dimuat.");
        }
        setState({ loading: false, data: payload.data, error: "" });
      })
      .catch((error) => {
        if (error.name !== "AbortError") {
          setState({ loading: false, data: null, error: error.message });
        }
      });
    return () => controller.abort();
  }, [selectedPathId]);

  function handleSelectCareerPath(nextId) {
    setState({ loading: true, data: null, error: "" });
    setSelectedPathId(nextId);
    if (typeof window !== "undefined") {
      const url = new URL(window.location.href);
      url.searchParams.delete("path");
      url.searchParams.set("careerPathId", nextId);
      window.history.replaceState(null, "", url.pathname + url.search);
    }
  }

  const activePathMeta =
    careerPaths.find((item) => item.id === selectedPathId) || state.data?.careerPath || null;
  const data = state.data;
  const skills = data?.skills || [];
  const hasCompleted = Boolean(data?.hasCompletedAssessment);
  const isIncomplete = Boolean(data?.isIncompleteAssessment);
  const summary = data?.assessmentSummary || null;
  const gapSkills = skills
    .filter((skill) => skill.status === "GAP")
    .sort((a, b) => (b.priority ?? 0) - (a.priority ?? 0));
  const recommendedPrograms = data?.recommendedPrograms || [];
  const relevantProgramsHref =
    recommendedPrograms.length > 0
      ? `/program-belajar?programs=${encodeURIComponent(
          recommendedPrograms.map((p) => p.slug).join(",")
        )}`
      : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* BREADCRUMB & HEADER + CAREER PATH SELECTOR */}
      <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-sm">
        <Link href="/dashboard" className="font-medium text-brand hover:underline">
          Dashboard
        </Link>
        <span aria-hidden="true" className="text-slate-400">
          /
        </span>
        <Link href="/skill-assessment" className="font-medium text-brand hover:underline">
          Skill Assessment
        </Link>
        <span aria-hidden="true" className="text-slate-400">
          /
        </span>
        <span className="font-medium text-ink">Skill Gap</span>
      </nav>

      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.08em] text-brand">
            Skill Gap Analysis
          </p>
          <h1 className="mt-1.5 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
            Analisis Kesenjangan Skill
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-6 text-body sm:text-[15px]">
            Perbandingan hasil assessment kamu dengan kompetensi target pada Career Path yang dipilih.
          </p>
        </div>

        <CareerPathSelector
          careerPaths={careerPaths}
          selectedId={selectedPathId}
          onSelect={handleSelectCareerPath}
        />
      </header>

      {state.loading && (
        <section
          role="status"
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
        >
          <div className="h-2 w-44 animate-pulse rounded-full bg-blue-100" />
          <p className="mt-3 text-sm font-medium text-body">
            Memuat analisis kesenjangan skill untuk {activePathMeta?.name || "Career Path"}…
          </p>
        </section>
      )}

      {!state.loading && state.error && (
        <section
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800"
        >
          <p className="font-semibold">Data Skill Gap belum dapat dimuat</p>
          <p className="mt-1">{state.error}</p>
          <button
            type="button"
            onClick={() => handleSelectCareerPath(selectedPathId)}
            className="mt-4 inline-flex min-h-10 items-center rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white"
          >
            Coba Lagi
          </button>
        </section>
      )}

      {!state.loading && !state.error && data && (
        <>
          {/* RINGKASAN ASSESSMENT HORIZONTAL */}
          <section
            aria-label="Ringkasan assessment Career Path"
            className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
          >
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-[1.4fr_0.85fr_0.9fr_0.9fr] lg:items-center">
              <div>
                <p className="text-xs font-medium text-brand">Career Path</p>
                <p className="mt-1 text-lg font-bold text-ink sm:text-xl">
                  {data.careerPath.name}
                </p>
              </div>

              <div>
                <p className="text-xs font-medium text-muted">Skor Assessment</p>
                {hasCompleted && summary?.overallScore !== null ? (
                  <p className="mt-1 text-2xl font-bold tabular-nums text-ink">
                    {summary.overallScore}
                    <span className="text-base font-semibold text-muted">/100</span>
                  </p>
                ) : (
                  <p className="mt-1 text-2xl font-bold text-slate-400">-</p>
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-muted">Level Saat Ini</p>
                {hasCompleted && summary?.currentLevelLabel ? (
                  <span
                    className={`mt-1.5 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                      LEVEL_BADGE_TONES[summary.currentLevelLabel] || LEVEL_BADGE_TONES.Beginner
                    }`}
                  >
                    {summary.currentLevelLabel}
                  </span>
                ) : (
                  <p className="mt-1 text-lg font-semibold text-slate-400">-</p>
                )}
              </div>

              <div>
                <p className="text-xs font-medium text-muted">Target Level</p>
                {summary?.targetLevelLabel ? (
                  <span className="mt-1.5 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                    {formatTargetLevelLabel(summary.targetLevelLabel)}
                  </span>
                ) : (
                  <p className="mt-1 text-lg font-semibold text-slate-400">-</p>
                )}
              </div>
            </div>
          </section>

          {/* LAYOUT DUA KOLOM UTAMA */}
          <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,0.85fr)] lg:items-start">
            {/* KOLOM KIRI: PERBANDINGAN KEMAMPUAN */}
            <section
              aria-labelledby="capability-comparison-title"
              className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_4px_16px_rgba(15,23,42,0.04)] sm:p-5"
            >
              <h2 id="capability-comparison-title" className="text-base font-bold text-ink">
                Perbandingan Kemampuan
              </h2>

              {/* TAMPILAN MOBILE (< md): CARD LIST BERTUMPUK */}
              <ul className="mt-4 space-y-3 md:hidden">
                {skills.map((skill) => {
                  const isTargetMet = skill.status === "AT_TARGET";
                  const isGap = skill.status === "GAP";
                  const barWidth =
                    skill.assessmentScore !== null
                      ? Math.min(100, Math.max(0, skill.assessmentScore))
                      : 0;
                  const barColor = isTargetMet
                    ? "bg-emerald-500"
                    : isGap
                      ? "bg-brand"
                      : "bg-slate-200";
                  const currentTone = skill.assessmentLevelLabel
                    ? LEVEL_BADGE_TONES[skill.assessmentLevelLabel] || LEVEL_BADGE_TONES.Beginner
                    : "";
                  const targetTone =
                    LEVEL_BADGE_TONES[skill.targetLevelLabel] || LEVEL_BADGE_TONES.Beginner;

                  return (
                    <li
                      key={skill.skillId}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/40 p-3.5"
                    >
                      <div className="flex items-start justify-between gap-2.5">
                        <p className="text-sm font-semibold leading-5 text-ink">
                          {skill.skillName}
                        </p>
                        <div className="shrink-0">
                          {isTargetMet ? (
                            <span className="inline-block rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                              Terpenuhi
                            </span>
                          ) : isGap ? (
                            <span className="inline-block rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-800">
                              Perlu ditingkatkan
                            </span>
                          ) : (
                            <span className="inline-block rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                              Belum dinilai
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="mt-2.5 flex items-center gap-3">
                        <div
                          className="h-2 flex-1 overflow-hidden rounded-full bg-slate-200/80"
                          role="progressbar"
                          aria-label={`Penguasaan ${skill.skillName}`}
                          aria-valuemin={0}
                          aria-valuemax={100}
                          aria-valuenow={skill.assessmentScore ?? 0}
                        >
                          <div
                            className={`h-full rounded-full transition-[width] duration-300 ${barColor}`}
                            style={{ width: `${barWidth}%` }}
                          />
                        </div>
                        <span
                          className={`shrink-0 text-xs font-bold tabular-nums ${
                            skill.assessmentScore !== null ? "text-ink" : "text-slate-400"
                          }`}
                        >
                          {skill.assessmentScore !== null ? `${skill.assessmentScore}%` : "-"}
                        </span>
                      </div>

                      <div className="mt-3 grid grid-cols-2 gap-3 border-t border-slate-200/70 pt-2.5">
                        <div>
                          <p className="text-[11px] font-medium text-muted">Level Saat Ini</p>
                          <div className="mt-1">
                            {skill.assessmentLevelLabel ? (
                              <span
                                className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${currentTone}`}
                              >
                                {skill.assessmentLevelLabel}
                              </span>
                            ) : (
                              <span className="text-xs font-semibold text-slate-400">-</span>
                            )}
                          </div>
                        </div>
                        <div>
                          <p className="text-[11px] font-medium text-muted">Target Level</p>
                          <div className="mt-1">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${targetTone}`}
                            >
                              {skill.targetLevelLabel}
                            </span>
                          </div>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* TAMPILAN DESKTOP (md: KE ATAS): TETAP TABEL */}
              <div className="mt-4 hidden overflow-x-auto md:block">
                <div className="min-w-[540px]">
                  <div className="grid grid-cols-[minmax(150px,1.4fr)_56px_110px_110px_130px] items-center gap-3 border-b border-slate-100 pb-2.5 text-xs font-semibold text-muted">
                    <span>Kompetensi</span>
                    <span>Skor</span>
                    <span>Level Saat Ini</span>
                    <span>Target Level</span>
                    <span className="text-right">Status</span>
                  </div>

                  <ul className="divide-y divide-slate-100">
                    {skills.map((skill) => {
                      const isTargetMet = skill.status === "AT_TARGET";
                      const isGap = skill.status === "GAP";
                      const barWidth =
                        skill.assessmentScore !== null
                          ? Math.min(100, Math.max(0, skill.assessmentScore))
                          : 0;
                      const barColor = isTargetMet
                        ? "bg-emerald-500"
                        : isGap
                          ? "bg-brand"
                          : "bg-slate-200";
                      const currentTone = skill.assessmentLevelLabel
                        ? LEVEL_BADGE_TONES[skill.assessmentLevelLabel] || LEVEL_BADGE_TONES.Beginner
                        : "";
                      const targetTone =
                        LEVEL_BADGE_TONES[skill.targetLevelLabel] || LEVEL_BADGE_TONES.Beginner;

                      return (
                        <li
                          key={skill.skillId}
                          className="grid grid-cols-[minmax(150px,1.4fr)_56px_110px_110px_130px] items-center gap-3 py-3.5"
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-ink">
                              {skill.skillName}
                            </p>
                            <div
                              className="mt-1.5 h-2 overflow-hidden rounded-full bg-slate-100"
                              role="progressbar"
                              aria-label={`Penguasaan ${skill.skillName}`}
                              aria-valuemin={0}
                              aria-valuemax={100}
                              aria-valuenow={skill.assessmentScore ?? 0}
                            >
                              <div
                                className={`h-full rounded-full transition-[width] duration-300 ${barColor}`}
                                style={{ width: `${barWidth}%` }}
                              />
                            </div>
                          </div>

                          <span
                            className={`text-sm font-semibold tabular-nums ${
                              skill.assessmentScore !== null ? "text-ink" : "text-slate-400"
                            }`}
                          >
                            {skill.assessmentScore !== null ? `${skill.assessmentScore}%` : "-"}
                          </span>

                          <div>
                            {skill.assessmentLevelLabel ? (
                              <span
                                className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${currentTone}`}
                              >
                                {skill.assessmentLevelLabel}
                              </span>
                            ) : (
                              <span className="text-sm font-semibold text-slate-400">-</span>
                            )}
                          </div>

                          <div>
                            <span
                              className={`inline-block rounded-full px-2.5 py-1 text-xs font-semibold ${targetTone}`}
                            >
                              {skill.targetLevelLabel}
                            </span>
                          </div>

                          <div className="text-right">
                            {isTargetMet ? (
                              <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                Terpenuhi
                              </span>
                            ) : isGap ? (
                              <span className="inline-block rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                                Perlu ditingkatkan
                              </span>
                            ) : (
                              <span className="inline-block rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                                Belum dinilai
                              </span>
                            )}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>
            </section>

            {/* KOLOM KANAN: RINGKASAN SKILL GAP & REKOMENDASI SELANJUTNYA */}
            <div className="space-y-5">
              {/* RINGKASAN SKILL GAP */}
              <section
                aria-labelledby="gap-summary-title"
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
              >
                <h2 id="gap-summary-title" className="text-base font-bold text-ink">
                  Ringkasan Skill Gap
                </h2>

                {isIncomplete ? (
                  <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-900">
                    <p className="font-semibold">Data hasil assessment terakhir tidak lengkap</p>
                    <p className="mt-1 leading-6">
                      Sebagian hasil kompetensi pada attempt terakhir belum tercatat. Lakukan ulang assessment agar analisis Skill Gap akurat.
                    </p>
                  </div>
                ) : !hasCompleted ? (
                  <div className="mt-3">
                    <div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
                      <span className="text-sm font-medium text-body">
                        Kompetensi perlu ditingkatkan
                      </span>
                      <span className="text-base font-bold text-slate-400">-</span>
                    </div>
                    <p className="mt-3 text-sm leading-6 text-body">
                      Belum ada hasil Skill Assessment yang selesai untuk Career Path{" "}
                      <strong className="text-ink">{data.careerPath.name}</strong>. Selesaikan assessment untuk melihat jumlah kesenjangan dan prioritas belajar.
                    </p>
                    <Link
                      href="/skill-assessment"
                      className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#00D2FF] via-[#0A98FF] to-[#005CE6] px-4 text-xs font-bold text-white shadow-[0_6px_18px_rgba(0,115,255,0.24)] transition hover:brightness-95"
                    >
                      Mulai Skill Assessment
                    </Link>
                  </div>
                ) : gapSkills.length === 0 ? (
                  <div className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-sm text-emerald-900">
                    <p className="font-semibold">Seluruh target kompetensi terpenuhi</p>
                    <p className="mt-1 leading-6">
                      Semua {skills.length} kompetensi pada Career Path {data.careerPath.name} sudah mencapai target level yang ditetapkan.
                    </p>
                  </div>
                ) : (
                  <div className="mt-3">
                    <p className="text-sm leading-6 text-body">
                      Terdapat <strong className="text-ink">{gapSkills.length} kompetensi</strong> yang masih perlu ditingkatkan pada Career Path {data.careerPath.name}.
                    </p>
                    <ul className="mt-3 space-y-2.5">
                      {gapSkills.map((skill) => (
                        <li
                          key={skill.skillId}
                          className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-sm"
                        >
                          <span className="font-semibold text-ink">{skill.skillName}</span>
                          <span className="shrink-0 font-semibold text-amber-700">
                            Selisih {skill.gapPercentage ?? 0}%
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>

              {/* REKOMENDASI SELANJUTNYA */}
              <section
                aria-labelledby="next-recommendation-title"
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_4px_16px_rgba(15,23,42,0.04)]"
              >
                <h2 id="next-recommendation-title" className="text-base font-bold text-ink">
                  Rekomendasi Selanjutnya
                </h2>

                {!hasCompleted ? (
                  <div className="mt-3">
                    <p className="text-sm leading-6 text-body">
                      {isIncomplete
                        ? `Selesaikan ulang Skill Assessment pada Career Path ${data.careerPath.name} untuk menghasilkan rekomendasi program yang lengkap.`
                        : `Selesaikan Skill Assessment pada Career Path ${data.careerPath.name} terlebih dahulu untuk mendapatkan rekomendasi program yang sesuai dengan kesenjangan kompetensimu.`}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-2.5">
                      <Link
                        href={`/skill-assessment?path=${encodeURIComponent(
                          data.careerPath.slug
                        )}&autostart=1`}
                        className="inline-flex min-h-10 items-center justify-center rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0d4ea0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                      >
                        Mulai Skill Assessment
                      </Link>
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        className="inline-flex min-h-10 cursor-not-allowed items-center justify-center rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-400"
                      >
                        Lihat Program Relevan
                      </button>
                    </div>
                  </div>
                ) : gapSkills.length === 0 ? (
                  <div className="mt-3">
                    <p className="text-sm leading-6 text-body">
                      Seluruh target kompetensi pada Career Path {data.careerPath.name} telah tercapai. Tidak ada program remedial yang perlu diambil saat ini.
                    </p>
                  </div>
                ) : (
                  <div className="mt-3">
                    <p className="text-sm leading-6 text-body">
                      Fokuskan pembelajaran pada program yang sesuai dengan kompetensi prioritas di atas:
                    </p>
                    {recommendedPrograms.length > 0 && (
                      <ul className="mt-3 space-y-2">
                        {recommendedPrograms.map((prog) => (
                          <li
                            key={prog.slug}
                            className="rounded-xl border border-blue-100 bg-[#f4f8ff] px-3.5 py-2.5 text-xs"
                          >
                            <p className="font-semibold text-ink">{prog.title}</p>
                            <p className="mt-0.5 text-muted">
                              Menutup gap: {prog.targetSkills.join(", ")}
                            </p>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="mt-4">
                      {relevantProgramsHref ? (
                        <Link
                          href={relevantProgramsHref}
                          className="inline-flex min-h-10 w-full items-center justify-center rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0d4ea0] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                        >
                          Lihat Program Relevan
                        </Link>
                      ) : (
                        <button
                          type="button"
                          disabled
                          aria-disabled="true"
                          className="inline-flex min-h-10 w-full cursor-not-allowed items-center justify-center rounded-xl border border-slate-200 bg-slate-100 px-5 py-2.5 text-sm font-semibold text-slate-400"
                        >
                          Lihat Program Relevan
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
