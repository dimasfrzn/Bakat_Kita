"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, CircleHelp, ClipboardCheck, LoaderCircle, RotateCcw, Target } from "lucide-react";

async function requestJson(url, options) {
  const response = await fetch(url, { credentials: "same-origin", cache: "no-store", ...options, headers: { "content-type": "application/json", ...options?.headers } });
  const payload = await response.json().catch(() => null);
  if (!response.ok || !payload?.success) throw new Error(payload?.message || "Permintaan belum berhasil. Coba kembali.");
  return payload.data;
}

function formatDate(value) {
  if (!value) return "";
  const utcValue = typeof value === "string" && /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value) ? `${value.replace(" ", "T")}Z` : value;
  return new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short" }).format(new Date(utcValue));
}

export default function SkillAssessmentPreview({ careerPaths, loadError, defaultPathSlug = "" }) {
  const [selectedPathId, setSelectedPathId] = useState(() => careerPaths.find((path) => path.slug === defaultPathSlug)?.id || "");
  const [selectedSkillId, setSelectedSkillId] = useState("");
  const [status, setStatus] = useState(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const [attempt, setAttempt] = useState(null);
  const [gap, setGap] = useState(null);
  const [pathAssessmentComplete, setPathAssessmentComplete] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const dialogRef = useRef(null);

  const selectedPath = careerPaths.find((path) => path.id === selectedPathId);
  const selectedSkill = selectedPath?.skills.find((skill) => skill.id === selectedSkillId);
  const questions = attempt?.questions || [];
  const currentQuestion = questions[currentIndex];
  const answeredCount = questions.filter((question) => question.selectedOptionId).length;
  const progress = questions.length ? (answeredCount / questions.length) * 100 : 0;
  const result = attempt?.status === "COMPLETED" ? attempt.result : null;

  useEffect(() => {
    if (!selectedPathId || !selectedSkillId) return undefined;
    const controller = new AbortController();
    fetch(`/api/skill-assessment/status?careerPathId=${encodeURIComponent(selectedPathId)}&skillId=${encodeURIComponent(selectedSkillId)}`, { credentials: "same-origin", cache: "no-store", signal: controller.signal })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok || !payload?.success) throw new Error(payload?.message || "Status assessment tidak dapat dimuat.");
        setStatus(payload.data);
      })
      .catch((loadFailure) => { if (loadFailure.name !== "AbortError") { setStatus(null); setError(loadFailure.message); } })
      .finally(() => { if (!controller.signal.aborted) setStatusLoading(false); });
    return () => controller.abort();
  }, [selectedPathId, selectedSkillId]);

  useEffect(() => {
    if (!confirmSubmit) return undefined;
    const previousFocus = document.activeElement;
    dialogRef.current?.querySelector("button")?.focus();
    function onKeyDown(event) { if (event.key === "Escape") setConfirmSubmit(false); }
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("keydown", onKeyDown); previousFocus?.focus?.(); };
  }, [confirmSubmit]);

  async function loadAttempt(attemptId) {
    const data = await requestJson(`/api/skill-assessment/attempts/${encodeURIComponent(attemptId)}`);
    setAttempt(data);
    const selectedIndex = data.questions.findIndex((question) => !question.selectedOptionId);
    setCurrentIndex(selectedIndex < 0 ? 0 : selectedIndex);
    if (data.status === "COMPLETED") {
      const skillGaps = await requestJson(`/api/skill-gaps?careerPathId=${encodeURIComponent(data.careerPathId)}`);
      setGap(skillGaps.skills.find((item) => item.skillId === data.skillId) || null);
      setPathAssessmentComplete(skillGaps.skills.length > 0 && skillGaps.skills.every((item) => item.assessmentLevel !== null));
    }
  }

  function choosePath(pathId) {
    setSelectedPathId(pathId);
    setSelectedSkillId("");
    setStatus(null);
    setStatusLoading(false);
    setError("");
    setAttempt(null);
    setGap(null);
    setPathAssessmentComplete(false);
    setSuccessMessage("");
  }

  function chooseSkill(skillId) {
    setSelectedSkillId(skillId);
    setStatus(null);
    setStatusLoading(true);
    setError("");
    setAttempt(null);
    setGap(null);
    setPathAssessmentComplete(false);
    setSuccessMessage("");
  }

  async function beginAssessment() {
    if (!selectedPath || !selectedSkill || busy || statusLoading) return;
    setBusy(true); setError(""); setSuccessMessage("");
    try {
      let attemptId = status?.openAttempt?.skillId === selectedSkillId ? status.openAttempt.attemptId : null;
      if (!attemptId) {
        const data = await requestJson("/api/skill-assessment/attempts", { method: "POST", body: JSON.stringify({ careerPathId: selectedPathId, skillId: selectedSkillId }) });
        attemptId = data.attemptId;
      }
      await loadAttempt(attemptId);
      setStatus(await requestJson(`/api/skill-assessment/status?careerPathId=${encodeURIComponent(selectedPathId)}&skillId=${encodeURIComponent(selectedSkillId)}`));
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }

  async function viewLatestResult() {
    if (!status?.latestResult?.attemptId || busy) return;
    setBusy(true); setError("");
    try { await loadAttempt(status.latestResult.attemptId); }
    catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }

  async function selectOption(optionId) {
    if (!attempt || !currentQuestion || busy || attempt.status !== "IN_PROGRESS") return;
    setBusy(true); setError(""); setSuccessMessage("");
    try {
      await requestJson(`/api/skill-assessment/attempts/${encodeURIComponent(attempt.attemptId)}/answers`, { method: "PATCH", body: JSON.stringify({ answers: [{ questionId: currentQuestion.id, optionId }] }) });
      setAttempt((previous) => ({ ...previous, questions: previous.questions.map((question) => question.id === currentQuestion.id ? { ...question, selectedOptionId: optionId } : question) }));
      setSuccessMessage("Jawaban tersimpan.");
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }

  async function completeAssessment() {
    if (!attempt || answeredCount !== 8 || busy) return;
    setBusy(true); setError(""); setConfirmSubmit(false);
    try {
      await requestJson(`/api/skill-assessment/attempts/${encodeURIComponent(attempt.attemptId)}/complete`, { method: "POST", body: "{}" });
      await loadAttempt(attempt.attemptId);
      setStatus(await requestJson(`/api/skill-assessment/status?careerPathId=${encodeURIComponent(selectedPathId)}&skillId=${encodeURIComponent(selectedSkillId)}`));
    } catch (failure) { setError(failure.message); }
    finally { setBusy(false); }
  }

  function resetSelection() {
    setAttempt(null); setGap(null); setPathAssessmentComplete(false); setSelectedPathId(""); setSelectedSkillId(""); setStatus(null); setError(""); setSuccessMessage("");
  }

  function continueSkills() {
    setAttempt(null); setGap(null); setStatus(null); setSelectedSkillId(""); setError(""); setSuccessMessage("");
  }

  const startLabel = status?.openAttempt?.skillId === selectedSkillId ? "Lanjutkan assessment" : status?.latestResult ? "Mulai retake assessment" : "Mulai assessment";

  return (
    <main className="bk-page">
      <div className="bk-container max-w-5xl py-8 sm:py-12">
        <div className="mb-7 flex items-center gap-2 text-sm text-muted"><Target className="h-4 w-4 text-brand" aria-hidden="true" /><span>Pengembangan skill</span><span aria-hidden="true">/</span><span className="font-semibold text-ink">Skill Assessment</span></div>

        {loadError ? <section className="bk-surface p-6 sm:p-9" role="alert"><p className="bk-eyebrow">Data belum tersedia</p><h1 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">Career Path belum dapat dimuat</h1><p className="mt-3 max-w-2xl leading-7 text-body">Daftar path dan skill dari database belum bisa ditampilkan.</p><button type="button" onClick={() => window.location.reload()} className="bk-button-primary mt-6"><RotateCcw className="h-4 w-4" aria-hidden="true" /> Coba lagi</button></section>
          : careerPaths.length === 0 ? <section className="bk-surface p-6 sm:p-9"><p className="bk-eyebrow">Skill Assessment</p><h1 className="mt-2 text-2xl font-bold text-ink">Belum ada Career Path aktif</h1><p className="mt-3 text-body">Path dan skill akan muncul setelah tersedia pada katalog.</p><Link href="/career-discovery" className="bk-button-secondary mt-6">Jelajahi Career Discovery</Link></section>
          : attempt?.status === "COMPLETED" && result ? <section className="bk-surface p-6 sm:p-10" aria-labelledby="result-title"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bk-soft)] text-brand"><Check className="h-6 w-6" aria-hidden="true" /></span><p className="bk-eyebrow mt-6">Hasil assessment tersimpan</p><h1 id="result-title" className="mt-2 text-2xl font-bold text-ink sm:text-3xl">{attempt.skillName}</h1><p className="mt-2 text-body">{attempt.careerPathName}</p><div className="mt-7 grid gap-4 sm:grid-cols-3"><div className="rounded-2xl border border-[var(--bk-border)] bg-white p-5"><p className="text-sm text-muted">Skor</p><p className="mt-1 text-3xl font-bold text-ink">{result.score}%</p><p className="mt-1 text-sm text-body">{result.correctCount} dari {result.totalCount} jawaban benar</p></div><div className="rounded-2xl border border-[var(--bk-border)] bg-white p-5"><p className="text-sm text-muted">Level skill</p><p className="mt-1 text-3xl font-bold text-ink">{result.level}</p></div><div className="rounded-2xl border border-[var(--bk-border)] bg-white p-5"><p className="text-sm text-muted">Skill gap path ini</p><p className="mt-1 text-3xl font-bold text-ink">{gap ? gap.gap : "—"}</p><p className="mt-1 text-sm text-body">Prioritas {gap ? gap.priority : "belum tersedia"}</p></div></div><p className="mt-5 text-sm leading-6 text-body">Level hasil mengikuti persentase benar tanpa pembulatan sebelum pemetaan. Assessment berikutnya untuk skill ini tersedia {formatDate(status?.availableAt) || "setelah jeda retake berakhir"}.</p>{!pathAssessmentComplete && <p className="mt-3 rounded-xl bg-[var(--background)] p-4 text-sm leading-6 text-body">Selesaikan assessment semua skill pada path ini sebelum enrollment dan roadmap dapat dibuka.</p>}<div className="mt-7 flex flex-col gap-3 sm:flex-row">{pathAssessmentComplete ? <Link href={`/career-paths/${encodeURIComponent(selectedPath?.slug || "")}`} className="bk-button-primary">Lanjut ke Career Path </Link> : <button type="button" onClick={continueSkills} className="bk-button-primary">Lanjutkan skill berikutnya </button>}<button type="button" onClick={resetSelection} className="bk-button-secondary">Pilih Career Path lain</button></div></section>
          : attempt?.status === "IN_PROGRESS" && currentQuestion ? <section className="space-y-6"><div className="bk-surface p-5 sm:p-7"><div className="flex flex-wrap items-start justify-between gap-4"><div><p className="bk-eyebrow">{attempt.careerPathName}</p><h1 className="mt-1 text-xl font-bold text-ink sm:text-2xl">{attempt.skillName}</h1><p className="mt-2 text-sm text-body">Jawaban tersimpan otomatis di server. Kamu dapat melanjutkan attempt ini setelah halaman dimuat ulang.</p></div><span className="rounded-full bg-[var(--bk-soft)] px-3 py-1.5 text-sm font-semibold text-brand">{answeredCount} / {questions.length} dijawab</span></div><div className="mt-6 h-2 overflow-hidden rounded-full bg-[var(--bk-border)]" role="progressbar" aria-label="Progres assessment" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answeredCount}><div className="h-full rounded-full bg-brand transition-all" style={{ width: `${progress}%` }} /></div><nav className="mt-4 flex flex-wrap gap-2" aria-label="Navigasi pertanyaan">{questions.map((question, index) => <button key={question.id} type="button" onClick={() => setCurrentIndex(index)} disabled={busy} aria-current={index === currentIndex ? "step" : undefined} aria-label={`Pertanyaan ${index + 1}${question.selectedOptionId ? ", sudah dijawab" : ", belum dijawab"}`} className={`flex h-9 w-9 items-center justify-center rounded-lg border text-sm font-semibold ${index === currentIndex ? "border-brand bg-brand text-white" : question.selectedOptionId ? "border-brand/30 bg-[var(--bk-soft)] text-brand" : "border-[var(--bk-border)] bg-white text-body"}`}>{index + 1}</button>)}</nav></div>
            <article className="bk-surface p-5 sm:p-8"><div className="flex items-center gap-2 text-sm font-semibold text-brand"><ClipboardCheck className="h-4 w-4" aria-hidden="true" />Pertanyaan {currentIndex + 1} dari {questions.length}</div><h2 className="mt-4 text-lg font-semibold leading-8 text-ink sm:text-xl">{currentQuestion.text}</h2><div className="mt-6 space-y-3">{currentQuestion.options.map((option, index) => <button key={option.id} type="button" onClick={() => selectOption(option.id)} disabled={busy} aria-pressed={currentQuestion.selectedOptionId === option.id} className={`flex w-full items-start gap-3 rounded-xl border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand disabled:cursor-wait disabled:opacity-70 ${currentQuestion.selectedOptionId === option.id ? "border-brand bg-[var(--bk-soft)]" : "border-[var(--bk-border)] bg-white hover:border-brand/50"}`}><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current text-sm font-bold">{String.fromCharCode(65 + index)}</span><span className="pt-0.5 text-sm leading-6 text-ink">{option.text}</span>{busy && currentQuestion.selectedOptionId !== option.id && index === 0 && <LoaderCircle className="ml-auto h-4 w-4 animate-spin" aria-hidden="true" />}</button>)}</div><div className="mt-7 flex flex-col-reverse gap-3 border-t border-[var(--bk-border)] pt-5 sm:flex-row sm:items-center sm:justify-between"><button type="button" onClick={() => setCurrentIndex((index) => Math.max(0, index - 1))} disabled={currentIndex === 0 || busy} className="bk-button-secondary">Sebelumnya</button><div className="flex flex-col gap-3 sm:flex-row"><button type="button" onClick={() => setCurrentIndex((index) => Math.min(questions.length - 1, index + 1))} disabled={currentIndex === questions.length - 1 || busy} className="bk-button-secondary">Berikutnya</button><button type="button" onClick={() => setConfirmSubmit(true)} disabled={answeredCount !== questions.length || busy} className="bk-button-primary">{busy ? <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Check className="h-4 w-4" aria-hidden="true" />}Selesaikan assessment</button></div></div>{successMessage && <p className="mt-3 text-sm text-brand" role="status">{successMessage}</p>}</article></section>
          : <div className="space-y-6"><section className="bk-surface p-6 sm:p-9"><p className="bk-eyebrow">Assessment skill berbasis data</p><h1 className="mt-2 text-2xl font-bold text-ink sm:text-3xl">Kenali kemampuan yang sudah kamu kuasai</h1><p className="mt-3 max-w-3xl leading-7 text-body">Pilih Career Path dan satu skill. Assessment berisi 8 soal pilihan ganda dari bank demo yang sudah diremediasi secara struktural; kontennya tetap berstatus demo dan belum menjadi validasi pakar. Jawaban tersimpan di server, dan hasil hanya dibuat setelah seluruh soal dijawab.</p><div className="bk-alert-info mt-5 flex items-start gap-3 p-4 text-sm leading-6" role="note"><CircleHelp className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" /><p><strong>Mode demo konten.</strong> Hasil dicatat di database development dan tidak mewakili asesmen psikometrik atau sertifikasi resmi.</p></div></section>
            <section className="bk-surface p-5 sm:p-7" aria-labelledby="path-title"><p className="bk-eyebrow">Langkah 1</p><h2 id="path-title" className="mt-1 text-xl font-bold text-ink">Pilih Career Path</h2><div className="mt-5 grid gap-3 md:grid-cols-3">{careerPaths.map((path) => <button key={path.id} type="button" aria-pressed={path.id === selectedPathId} onClick={() => choosePath(path.id)} className={`rounded-xl border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${path.id === selectedPathId ? "border-brand bg-[var(--bk-soft)]" : "border-[var(--bk-border)] bg-white hover:border-brand/50"}`}><span className="text-xs font-bold uppercase tracking-wide text-brand">{path.skills.length} skill</span><span className="mt-2 block font-bold text-ink">{path.name}</span><span className="mt-2 block text-sm leading-5 text-body">{path.description || "Deskripsi belum tersedia."}</span></button>)}</div></section>
            {selectedPath && <section className="bk-surface p-5 sm:p-7" aria-labelledby="skill-title"><p className="bk-eyebrow">Langkah 2</p><h2 id="skill-title" className="mt-1 text-xl font-bold text-ink">Pilih skill untuk dinilai</h2><p className="mt-2 text-sm text-body">Skill dan target level dibaca dari mapping Career Path di database.</p>{selectedPath.skills.length ? <div className="mt-5 grid gap-3 sm:grid-cols-2">{selectedPath.skills.map((skill) => <button key={skill.id} type="button" aria-pressed={skill.id === selectedSkillId} onClick={() => chooseSkill(skill.id)} className={`rounded-xl border p-4 text-left transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${skill.id === selectedSkillId ? "border-brand bg-[var(--bk-soft)]" : "border-[var(--bk-border)] bg-white hover:border-brand/50"}`}><span className="flex flex-wrap items-center justify-between gap-2"><span className="font-semibold text-ink">{skill.name}</span><span className="rounded-full bg-[var(--background)] px-2.5 py-1 text-xs font-semibold text-body">{skill.type === "CORE" ? "Inti" : "Pendukung"}</span></span>{skill.description && <span className="mt-2 block text-sm leading-5 text-body">{skill.description}</span>}<span className="mt-2 block text-xs text-muted">Target level {skill.targetLevel}</span></button>)}</div> : <p className="mt-5 rounded-xl border border-dashed border-[var(--bk-border)] p-5 text-sm text-body">Skill belum terdaftar pada path ini.</p>}
              {selectedSkill && <div className="mt-5 rounded-xl border border-[var(--bk-border)] bg-white p-4 sm:p-5">{statusLoading ? <p className="flex items-center gap-2 text-sm text-body"><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />Memeriksa status assessment…</p> : status?.openAttempt && status.openAttempt.skillId !== selectedSkillId ? <p className="text-sm leading-6 text-body">Ada attempt aktif untuk skill <strong>{status.openAttempt.skillName || "lain"}</strong>. Lanjutkan atau selesaikan attempt tersebut sebelum memulai skill lain pada path ini.</p> : status?.cooldown ? <p className="text-sm leading-6 text-body">Retake tersedia pada <strong>{formatDate(status.availableAt)}</strong>. Hasil terakhir: level {status.latestResult?.level}, skor {status.latestResult?.score}%.</p> : status?.latestResult ? <p className="text-sm leading-6 text-body">Hasil terakhir: level {status.latestResult.level}, skor {status.latestResult.score}%. Kamu dapat memulai retake sekarang.</p> : <p className="text-sm leading-6 text-body">Belum ada hasil assessment tersimpan untuk skill ini.</p>}
                <div className="mt-5 flex flex-wrap gap-3"><button type="button" onClick={beginAssessment} disabled={!selectedSkill || busy || statusLoading || status?.cooldown || Boolean(status?.openAttempt && status.openAttempt.skillId !== selectedSkillId)} className="bk-button-primary w-full sm:w-auto">{busy ? <><LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />Menyiapkan assessment…</> : <>{startLabel}</>}</button>{status?.latestResult && !status?.openAttempt && <button type="button" onClick={viewLatestResult} disabled={busy || statusLoading} className="bk-button-secondary w-full sm:w-auto">Lihat hasil terakhir</button>}</div>
              </div>}</section>}
          </div>}
        {error && <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-800">{error}<button type="button" onClick={() => setError("")} className="ml-2 font-semibold underline">Tutup</button></div>}
      </div>
      {confirmSubmit && <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/40 p-0 sm:items-center sm:p-5" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setConfirmSubmit(false); }}><section ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="confirm-title" className="w-full max-w-md rounded-t-3xl border border-[var(--bk-border)] bg-white p-6 shadow-xl sm:rounded-3xl"><p className="bk-eyebrow">Konfirmasi</p><h2 id="confirm-title" className="mt-2 text-xl font-bold text-ink">Selesaikan assessment?</h2><p className="mt-3 text-sm leading-6 text-body">Jawaban akan dinilai dan hasil level disimpan. Setelah selesai, jawaban pada attempt ini tidak dapat diubah.</p><div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end"><button type="button" onClick={() => setConfirmSubmit(false)} className="bk-button-secondary">Periksa kembali</button><button type="button" onClick={completeAssessment} disabled={busy} className="bk-button-primary">{busy ? "Menyimpan…" : "Ya, selesaikan"}</button></div></section></div>}
    </main>
  );
}
