"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  RefreshCw,
  Save,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";

function getSkillKey(sk) {
  return String(sk?.key || sk?.name || "");
}

function ensureSkillKeys(list) {
  if (!Array.isArray(list)) return [];
  const used = new Set();
  return list.map((sk, idx) => {
    let key = String(sk?.key || sk?.name || `skill_${idx}`);
    while (used.has(key)) {
      key = `${key}_${idx}`;
    }
    used.add(key);
    return { ...sk, key };
  });
}

function countValidDraftQuestions(list = []) {
  return list.filter((q) => {
    const text = String(q?.questionText || "").trim();
    const opts = Array.isArray(q?.options) ? q.options.map((o) => String(o || "").trim()).filter(Boolean) : [];
    const cIdx = Number(q?.correctIndex);
    const exp = String(q?.explanation || "").trim();
    const w = Number(q?.weight ?? 1);
    return text.length >= 5 && opts.length === 4 && Number.isInteger(cIdx) && cIdx >= 0 && cIdx <= 3 && exp.length > 0 && Number.isInteger(w) && w >= 1 && w <= 10;
  }).length;
}

export default function AdminCareerAiModal({ careerPath, masterSkills = [], onClose, onApplied }) {
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [generatingSkill, setGeneratingSkill] = useState("");
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  const [draftId, setDraftId] = useState(null);
  const [draftVersion, setDraftVersion] = useState(1);
  const [isStale, setIsStale] = useState(false);
  const [staleAck, setStaleAck] = useState(false);
  const [snapshots, setSnapshots] = useState([]);
  const [existingValidBySkillId, setExistingValidBySkillId] = useState({});

  const [riasec, setRiasec] = useState({ r: 3, i: 3, a: 2, s: 2, e: 3, c: 3, rationale: "" });
  const [skillsDraft, setSkillsDraft] = useState([]);
  const [questionsDraft, setQuestionsDraft] = useState({});
  const [expandedSkill, setExpandedSkill] = useState("");
  const [newSkillInput, setNewSkillInput] = useState("");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`/api/admin/career/ai/draft?careerPathId=${careerPath.id}`, {
          cache: "no-store",
        });
        const data = await res.json();
        if (cancelled) return;
        if (!res.ok || !data.success) {
          setFeedback({ type: "error", text: data.message || "Gagal memuat draft AI." });
          return;
        }

        setExistingValidBySkillId(data.currentContext?.existingValidBySkillId || {});
        setSnapshots(data.draft?.sourceProgramSnapshots || data.currentContext?.sourceProgramSnapshots || []);
        setIsStale(Boolean(data.draft?.isReferenceStale));
        setStaleAck(false);

        if (data.draft) {
          setDraftId(data.draft.id);
          setDraftVersion(data.draft.draftVersion);
          if (data.draft.riasecDraft) setRiasec(data.draft.riasecDraft);
          setSkillsDraft(ensureSkillKeys(data.draft.skillsDraft));
          setQuestionsDraft(data.draft.questionsDraft || {});
        } else {
          setDraftId(null);
          setDraftVersion(1);
          if (careerPath.riasecProfile) {
            setRiasec({ ...careerPath.riasecProfile, rationale: "" });
          }
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [careerPath.id, careerPath.riasecProfile]);

  async function handleGenerateStructure() {
    setBusy(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch("/api/admin/career/ai/structure", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          careerPathId: careerPath.id,
          draftId,
          expectedVersion: draftVersion,
          preserveQuestions: true,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: "error", text: data.message || "Gagal generate struktur AI." });
        return;
      }
      setDraftId(data.draftId);
      setDraftVersion(data.draftVersion);
      setRiasec(data.riasecDraft);
      setSkillsDraft(ensureSkillKeys(data.skillsDraft || []));
      setSnapshots(data.sourceProgramSnapshots || []);
      setIsStale(false);
      setFeedback({ type: "success", text: "Struktur RIASEC & Target Skill berhasil di-generate AI." });
    } finally {
      setBusy(false);
    }
  }

  async function handleGenerateQuestions(skillItem) {
    const qKey = getSkillKey(skillItem);
    setGeneratingSkill(qKey);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch("/api/admin/career/ai/questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          careerPathId: careerPath.id,
          skillName: skillItem.name,
          skillType: skillItem.skillType,
          targetLevel: skillItem.targetLevel,
          count: 5,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: "error", text: data.message || `Gagal generate soal untuk ${skillItem.name}.` });
        return;
      }
      setQuestionsDraft((prev) => ({
        ...prev,
        [qKey]: [...(prev[qKey] || []), ...(data.questions || [])],
      }));
      setExpandedSkill(qKey);
      setFeedback({ type: "success", text: `${data.questions?.length || 0} soal untuk "${skillItem.name}" ditambahkan ke draft.` });
    } finally {
      setGeneratingSkill("");
    }
  }

  async function saveDraftToServer({ refreshReference = false } = {}) {
    const method = "PATCH";
    const res = await fetch("/api/admin/career/ai/draft", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        careerPathId: careerPath.id,
        draftId,
        expectedVersion: draftVersion,
        riasecDraft: riasec,
        skillsDraft,
        questionsDraft,
        refreshReference,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      setFeedback({ type: "error", text: data.message || "Gagal menyimpan draft." });
      return null;
    }
    setDraftId(data.draftId);
    setDraftVersion(data.draftVersion);
    if (refreshReference) {
      setIsStale(false);
      setStaleAck(false);
    }
    return data;
  }

  async function handleSaveDraft() {
    setBusy(true);
    setFeedback({ type: "", text: "" });
    try {
      const saved = await saveDraftToServer();
      if (saved) {
        setFeedback({ type: "success", text: `Draft tersimpan (versi ${saved.draftVersion}).` });
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleApplyDraft() {
    setBusy(true);
    setFeedback({ type: "", text: "" });
    try {
      const saved = await saveDraftToServer();
      if (!saved) return;

      const res = await fetch("/api/admin/career/ai/apply", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          draftId: saved.draftId,
          expectedVersion: saved.draftVersion,
          acknowledgeStale: staleAck,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setFeedback({ type: "error", text: data.message || "Gagal menerapkan draft ke database." });
        return;
      }
      await onApplied?.(data.message);
      onClose();
    } finally {
      setBusy(false);
    }
  }

  async function handleDiscard() {
    if (!draftId) {
      onClose();
      return;
    }
    setBusy(true);
    try {
      await fetch(`/api/admin/career/ai/draft?draftId=${draftId}`, { method: "DELETE" });
      onClose();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-xs sm:p-5">
      <div className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-bold text-[#105fbe]">
              <Sparkles className="h-3.5 w-3.5" />
              AI Ecosystem Assistant
            </span>
            <h3 className="mt-1 text-lg font-extrabold text-public-navy">
              Konfigurasi Ekosistem: {careerPath.name}
            </h3>
            <p className="text-xs text-slate-500">
              Referensi program terdeteksi: {snapshots.length} program ·{" "}
              {draftId ? `Draft #${draftId} (v${draftVersion})` : "Belum ada draft tersimpan"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-6 text-xs">
          {isStale && !staleAck && (
            <div className="flex flex-col gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                <div>
                  <p className="font-extrabold">Referensi Materi Program Telah Berubah</p>
                  <p className="mt-0.5">
                    Ada pembaruan/penambahan/penghapusan materi pada program di bidang ini setelah draft dibuat. Suntingan manual Anda tetap aman.
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    setBusy(true);
                    try {
                      await saveDraftToServer({ refreshReference: true });
                    } finally {
                      setBusy(false);
                    }
                  }}
                  className="inline-flex items-center gap-1 rounded-xl bg-amber-600 px-3 py-1.5 font-bold text-white hover:bg-amber-700"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  Perbarui Referensi
                </button>
                <button
                  type="button"
                  onClick={() => setStaleAck(true)}
                  className="rounded-xl border border-amber-400 bg-white px-3 py-1.5 font-bold text-amber-900"
                >
                  Lanjutkan Referensi Lama
                </button>
              </div>
            </div>
          )}

          {feedback.text && (
            <div
              className={`rounded-2xl border px-4 py-3 font-semibold ${
                feedback.type === "error"
                  ? "border-rose-200 bg-rose-50 text-rose-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-700"
              }`}
            >
              {feedback.text}
            </div>
          )}

          {loading ? (
            <p className="py-10 text-center text-sm text-slate-500">Memuat konteks & draft...</p>
          ) : (
            <>
              {/* Panel 1: Struktur RIASEC & Target Skill */}
              <section className="rounded-2xl border border-slate-200 p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-extrabold text-public-navy">
                      Tahap 1: Profil RIASEC &amp; Target Skill
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      AI menganalisis seluruh program milik {careerPath.name} dan mencocokkan master skill existing.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleGenerateStructure}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#105fbe] px-4 py-2 font-bold text-white hover:bg-[#0b4f9c] disabled:opacity-60"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {busy ? "Memproses..." : "Generate Struktur AI"}
                  </button>
                </div>

                {/* RIASEC */}
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {["r", "i", "a", "s", "e", "c"].map((dim) => (
                    <div key={dim} className="rounded-xl bg-slate-50 p-2">
                      <label className="block font-bold uppercase text-slate-600">{dim} (1–5)</label>
                      <input
                        type="number"
                        min={1}
                        max={5}
                        value={riasec[dim] ?? 3}
                        onChange={(e) => setRiasec((prev) => ({ ...prev, [dim]: Number(e.target.value) }))}
                        className="mt-1 h-8 w-full rounded-lg border border-slate-200 bg-white text-center font-bold text-public-navy"
                      />
                    </div>
                  ))}
                </div>

                {/* Target Skills */}
                <div className="space-y-2">
                  {skillsDraft.map((sk, idx) => {
                    const qKey = getSkillKey(sk);
                    const existingCount = sk.matchedSkillId
                      ? existingValidBySkillId[String(sk.matchedSkillId)] || 0
                      : 0;
                    const draftList = questionsDraft[qKey] || [];
                    const draftValid = countValidDraftQuestions(draftList);
                    const totalValid = existingCount + draftValid;
                    const isReady = totalValid >= 5;

                    return (
                      <div key={qKey || idx} className="rounded-xl border border-slate-200 bg-slate-50/60 p-3">
                        <div className="grid gap-2 sm:grid-cols-[1.4fr_1fr_0.7fr_0.6fr_0.6fr_auto] sm:items-center">
                          <input
                            type="text"
                            value={sk.name}
                            onChange={(e) => {
                              const nextName = e.target.value;
                              setSkillsDraft((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, name: nextName } : item))
                              );
                            }}
                            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 font-bold text-public-navy"
                          />
                          <select
                            value={sk.matchedSkillId || ""}
                            onChange={(e) => {
                              const sid = e.target.value ? Number(e.target.value) : null;
                              const found = masterSkills.find((m) => m.id === sid);
                              setSkillsDraft((prev) =>
                                prev.map((item, i) =>
                                  i === idx
                                    ? {
                                        ...item,
                                        matchedSkillId: sid,
                                        name: found ? found.name : item.name,
                                        matchType: sid ? "EXACT" : "NEW",
                                      }
                                    : item
                                )
                              );
                            }}
                            className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-[11px]"
                          >
                            <option value="">+ Buat Skill Baru</option>
                            {masterSkills.map((m) => (
                              <option key={m.id} value={m.id}>
                                Existing: {m.name} (#{m.id})
                              </option>
                            ))}
                          </select>
                          <select
                            value={sk.skillType}
                            onChange={(e) =>
                              setSkillsDraft((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, skillType: e.target.value } : item))
                              )
                            }
                            className="h-9 rounded-lg border border-slate-200 bg-white px-2 font-bold"
                          >
                            <option value="CORE">CORE</option>
                            <option value="SUPPORT">SUPPORT</option>
                          </select>
                          <input
                            type="number"
                            min={1}
                            max={5}
                            value={sk.targetLevel}
                            onChange={(e) =>
                              setSkillsDraft((prev) =>
                                prev.map((item, i) =>
                                  i === idx ? { ...item, targetLevel: Number(e.target.value) } : item
                                )
                              )
                            }
                            title="Target Level (1-5)"
                            className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-center font-bold"
                          />
                          <input
                            type="number"
                            min={0.1}
                            max={10}
                            step={0.1}
                            value={sk.weight}
                            onChange={(e) =>
                              setSkillsDraft((prev) =>
                                prev.map((item, i) => (i === idx ? { ...item, weight: Number(e.target.value) } : item))
                              )
                            }
                            title="Bobot Skill"
                            className="h-9 rounded-lg border border-slate-200 bg-white px-2 text-center font-bold"
                          />
                          <button
                            type="button"
                            onClick={() => setSkillsDraft((prev) => prev.filter((_, i) => i !== idx))}
                            className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                            title="Hapus Skill"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                isReady ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {totalValid}/5 Soal Valid ({isReady ? "Siap" : "Perlu min. 5"})
                            </span>
                            {existingCount > 0 && (
                              <span className="text-[10px] text-slate-500">
                                ({existingCount} existing + {draftValid} draft)
                              </span>
                            )}
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => setExpandedSkill(expandedSkill === qKey ? "" : qKey)}
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700"
                            >
                              {expandedSkill === qKey ? "Tutup Soal" : `Review Soal (${draftList.length})`}
                            </button>
                            <button
                              type="button"
                              disabled={Boolean(generatingSkill)}
                              onClick={() => handleGenerateQuestions(sk)}
                              className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-indigo-700 disabled:opacity-60"
                            >
                              <Sparkles className="h-3 w-3" />
                              {generatingSkill === qKey ? "Generating..." : "Generate 5 Soal AI"}
                            </button>
                          </div>
                        </div>

                        {expandedSkill === qKey && (
                          <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
                            {draftList.length === 0 ? (
                              <p className="text-[11px] text-slate-500">
                                Belum ada soal draft untuk skill ini. Klik &quot;Generate 5 Soal AI&quot;.
                              </p>
                            ) : (
                              draftList.map((q, qIdx) => (
                                <div key={qIdx} className="rounded-xl border border-slate-200 bg-white p-3 space-y-2">
                                  <div className="flex items-start justify-between gap-2">
                                    <textarea
                                      rows={2}
                                      value={q.questionText}
                                      onChange={(e) => {
                                        const val = e.target.value;
                                        setQuestionsDraft((prev) => ({
                                          ...prev,
                                          [qKey]: prev[qKey].map((item, j) =>
                                            j === qIdx ? { ...item, questionText: val } : item
                                          ),
                                        }));
                                      }}
                                      className="w-full rounded-lg border border-slate-200 p-2 font-semibold text-public-navy"
                                    />
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setQuestionsDraft((prev) => ({
                                          ...prev,
                                          [qKey]: prev[qKey].filter((_, j) => j !== qIdx),
                                        }))
                                      }
                                      className="rounded-lg p-1.5 text-rose-600 hover:bg-rose-50"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                  <div className="grid gap-1.5 sm:grid-cols-2">
                                    {(q.options || []).map((opt, oIdx) => (
                                      <input
                                        key={oIdx}
                                        type="text"
                                        value={opt}
                                        onChange={(e) => {
                                          const val = e.target.value;
                                          setQuestionsDraft((prev) => ({
                                            ...prev,
                                            [qKey]: prev[qKey].map((item, j) =>
                                              j === qIdx
                                                ? {
                                                    ...item,
                                                    options: item.options.map((o, k) => (k === oIdx ? val : o)),
                                                  }
                                                : item
                                            ),
                                          }));
                                        }}
                                        placeholder={`Opsi ${["A", "B", "C", "D"][oIdx]}`}
                                        className="h-8 rounded-lg border border-slate-200 px-2"
                                      />
                                    ))}
                                  </div>
                                  <div className="grid gap-2 sm:grid-cols-4">
                                    <select
                                      value={q.correctIndex}
                                      onChange={(e) =>
                                        setQuestionsDraft((prev) => ({
                                          ...prev,
                                          [qKey]: prev[qKey].map((item, j) =>
                                            j === qIdx ? { ...item, correctIndex: Number(e.target.value) } : item
                                          ),
                                        }))
                                      }
                                      className="h-8 rounded-lg border border-slate-200 px-2 font-bold text-emerald-700"
                                    >
                                      {[0, 1, 2, 3].map((k) => (
                                        <option key={k} value={k}>
                                          Kunci: {["A", "B", "C", "D"][k]}
                                        </option>
                                      ))}
                                    </select>
                                    <select
                                      value={q.difficulty}
                                      onChange={(e) =>
                                        setQuestionsDraft((prev) => ({
                                          ...prev,
                                          [qKey]: prev[qKey].map((item, j) =>
                                            j === qIdx ? { ...item, difficulty: e.target.value } : item
                                          ),
                                        }))
                                      }
                                      className="h-8 rounded-lg border border-slate-200 px-2"
                                    >
                                      <option value="beginner">Beginner</option>
                                      <option value="intermediate">Intermediate</option>
                                      <option value="advanced">Advanced</option>
                                    </select>
                                    <input
                                      type="number"
                                      min={1}
                                      max={10}
                                      value={q.weight ?? 1}
                                      onChange={(e) =>
                                        setQuestionsDraft((prev) => ({
                                          ...prev,
                                          [qKey]: prev[qKey].map((item, j) =>
                                            j === qIdx ? { ...item, weight: Number(e.target.value) } : item
                                          ),
                                        }))
                                      }
                                      className="h-8 rounded-lg border border-slate-200 px-2"
                                    />
                                    <select
                                      value={q.contextCareerPathId === null ? "GENERIC" : "FIELD"}
                                      onChange={(e) =>
                                        setQuestionsDraft((prev) => ({
                                          ...prev,
                                          [qKey]: prev[qKey].map((item, j) =>
                                            j === qIdx
                                              ? {
                                                  ...item,
                                                  contextCareerPathId:
                                                    e.target.value === "GENERIC" ? null : careerPath.id,
                                                }
                                              : item
                                          ),
                                        }))
                                      }
                                      className="h-8 rounded-lg border border-slate-200 px-2"
                                    >
                                      <option value="FIELD">Khusus Bidang Ini</option>
                                      <option value="GENERIC">Generik Lintas Bidang</option>
                                    </select>
                                  </div>
                                  <input
                                    type="text"
                                    value={q.explanation || ""}
                                    onChange={(e) =>
                                      setQuestionsDraft((prev) => ({
                                        ...prev,
                                        [sk.name]: prev[sk.name].map((item, j) =>
                                          j === qIdx ? { ...item, explanation: e.target.value } : item
                                        ),
                                      }))
                                    }
                                    placeholder="Pembahasan jawaban wajib diisi"
                                    className="h-8 w-full rounded-lg border border-slate-200 px-2"
                                  />
                                </div>
                              ))
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Add Manual Skill Row */}
                  <div className="flex gap-2 pt-2">
                    <input
                      type="text"
                      value={newSkillInput}
                      onChange={(e) => setNewSkillInput(e.target.value)}
                      placeholder="Tambah skill manual ke draft..."
                      className="h-9 flex-1 rounded-xl border border-slate-200 px-3"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        const clean = newSkillInput.trim();
                        if (clean.length < 2) return;
                        setSkillsDraft((prev) => [
                          ...prev,
                          {
                            key: `manual_${Date.now()}_${prev.length}`,
                            name: clean,
                            matchedSkillId: null,
                            matchType: "NEW",
                            skillType: "CORE",
                            targetLevel: 4,
                            weight: 1,
                          },
                        ]);
                        setNewSkillInput("");
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-3 font-bold text-slate-700"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Tambah Skill
                    </button>
                  </div>
                </div>
              </section>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-6 py-4 text-xs">
          <button
            type="button"
            disabled={busy}
            onClick={handleDiscard}
            className="rounded-xl border border-rose-200 bg-white px-3.5 py-2 font-bold text-rose-700 hover:bg-rose-50"
          >
            Buang Draft
          </button>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              disabled={busy || loading}
              onClick={handleSaveDraft}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 font-bold text-slate-700 hover:bg-slate-100"
            >
              <Save className="h-3.5 w-3.5" />
              Simpan Draft
            </button>
            <button
              type="button"
              disabled={busy || loading || skillsDraft.length === 0 || (isStale && !staleAck)}
              onClick={handleApplyDraft}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              {busy ? "Menerapkan..." : "Terapkan Konfigurasi"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
