"use client";

import { useState } from "react";
import { ClipboardCheck, Compass, Layers, MapPinned, Plus, Sparkles, Trash2, X } from "lucide-react";
import AdminCareerAiModal from "@/components/admin/admin-career-ai-modal";

const TABS = [
  { id: "paths", label: "Career Path", icon: MapPinned },
  { id: "mapping", label: "Skill Mapping", icon: Layers },
  { id: "discovery", label: "Career Discovery (RIASEC)", icon: Compass },
  { id: "assessment", label: "Skill Assessment", icon: ClipboardCheck },
];

export default function AdminCareerView({ initialData }) {
  const [data, setData] = useState(initialData);
  const [tab, setTab] = useState("paths");
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // Career Path Modal
  const [pathModal, setPathModal] = useState(null); // null | { id?, name, description, isActive }
  const [savingPath, setSavingPath] = useState(false);

  // Skill Mapping state
  const [selectedPathId, setSelectedPathId] = useState(initialData?.careerPaths?.[0]?.id || "");
  const [mapSkillId, setMapSkillId] = useState(initialData?.skills?.[0]?.id || "");
  const [mapSkillType, setMapSkillType] = useState("CORE");
  const [mapTargetLevel, setMapTargetLevel] = useState(4);
  const [newSkillName, setNewSkillName] = useState("");

  // Discovery Question state
  const [riasecDim, setRiasecDim] = useState("R");
  const [riasecStatement, setRiasecStatement] = useState("");
  const [riasecFilter, setRiasecFilter] = useState("");

  // Skill Question state
  const [sqFilterSkillId, setSqFilterSkillId] = useState("");
  const [editingSqId, setEditingSqId] = useState(null);
  const [sqSkillId, setSqSkillId] = useState(initialData?.skills?.[0]?.id || "");
  const [sqDifficulty, setSqDifficulty] = useState("beginner");
  const [sqWeight, setSqWeight] = useState(1);
  const [sqExplanation, setSqExplanation] = useState("");
  const [sqText, setSqText] = useState("");
  const [sqOpts, setSqOpts] = useState(["", "", "", ""]);
  const [sqCorrect, setSqCorrect] = useState(0);

  // RIASEC Profile per Career Path state
  const firstCp = initialData?.careerPaths?.[0];
  const [riasecPathId, setRiasecPathId] = useState(firstCp?.id || "");
  const [riasecScores, setRiasecScores] = useState({
    r: firstCp?.riasecProfile?.r ?? 3,
    i: firstCp?.riasecProfile?.i ?? 3,
    a: firstCp?.riasecProfile?.a ?? 3,
    s: firstCp?.riasecProfile?.s ?? 3,
    e: firstCp?.riasecProfile?.e ?? 3,
    c: firstCp?.riasecProfile?.c ?? 3,
  });
  const [uploadingImg, setUploadingImg] = useState(false);
  const [aiModalPath, setAiModalPath] = useState(null);

  async function reloadWorkspace() {
    const res = await fetch("/api/admin/career", { cache: "no-store" });
    const json = await res.json();
    if (res.ok && json.success) setData(json.data);
  }

  async function postCareer(target, payload) {
    setFeedback({ type: "", text: "" });
    const res = await fetch("/api/admin/career", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target, payload }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      setFeedback({ type: "error", text: json.message || "Gagal menyimpan data." });
      return false;
    }
    setFeedback({ type: "success", text: json.message || "Berhasil disimpan." });
    await reloadWorkspace();
    return true;
  }

  async function patchCareer(target, id, payload) {
    setFeedback({ type: "", text: "" });
    const res = await fetch("/api/admin/career", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ target, id, payload }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      setFeedback({ type: "error", text: json.message || "Gagal memperbarui data." });
      return false;
    }
    setFeedback({ type: "success", text: json.message || "Perubahan disimpan." });
    await reloadWorkspace();
    return true;
  }

  async function handleSavePath(e) {
    e.preventDefault();
    if (!pathModal || savingPath) return;
    setSavingPath(true);
    try {
      const ok = pathModal.id
        ? await patchCareer("careerPath", pathModal.id, pathModal)
        : await postCareer("careerPath", pathModal);
      if (ok) setPathModal(null);
    } finally {
      setSavingPath(false);
    }
  }

  async function handleRemoveSkillMapping(careerPathId, skillId) {
    const res = await fetch(`/api/admin/career?careerPathId=${careerPathId}&skillId=${skillId}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (res.ok && json.success) {
      setFeedback({ type: "success", text: "Skill mapping dihapus." });
      await reloadWorkspace();
    }
  }

  async function handleUploadPathImage(careerPathId, file) {
    if (!careerPathId || !file) return;
    setUploadingImg(true);
    setFeedback({ type: "", text: "" });
    try {
      const fd = new FormData();
      fd.append("careerPathId", String(careerPathId));
      fd.append("file", file);
      const res = await fetch("/api/admin/career/image", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal mengunggah gambar." });
        return;
      }
      setPathModal((prev) => (prev ? { ...prev, imageUrl: json.imageUrl, effectiveImageUrl: json.imageUrl } : prev));
      setFeedback({ type: "success", text: "Gambar bidang berhasil diperbarui." });
      await reloadWorkspace();
    } finally {
      setUploadingImg(false);
    }
  }

  async function handleRemovePathImage(careerPathId) {
    if (!careerPathId) return;
    setUploadingImg(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch(`/api/admin/career/image?careerPathId=${careerPathId}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal menghapus gambar." });
        return;
      }
      setPathModal((prev) => (prev ? { ...prev, imageUrl: null } : prev));
      setFeedback({ type: "success", text: "Gambar kustom bidang dihapus (kembali ke fallback)." });
      await reloadWorkspace();
    } finally {
      setUploadingImg(false);
    }
  }

  function resetSkillQuestionForm() {
    setEditingSqId(null);
    setSqDifficulty("beginner");
    setSqWeight(1);
    setSqExplanation("");
    setSqText("");
    setSqOpts(["", "", "", ""]);
    setSqCorrect(0);
  }

  function startEditSkillQuestion(sq) {
    setEditingSqId(sq.id);
    setSqSkillId(sq.skillId);
    setSqDifficulty(sq.difficulty || "beginner");
    setSqWeight(sq.weight || 1);
    setSqExplanation(sq.explanation || "");
    setSqText(sq.questionText || "");
    const opts = Array.isArray(sq.options) ? sq.options : [];
    setSqOpts([
      opts[0]?.optionText || "",
      opts[1]?.optionText || "",
      opts[2]?.optionText || "",
      opts[3]?.optionText || "",
    ]);
    const cIdx = opts.findIndex((o) => o.isCorrect);
    setSqCorrect(cIdx >= 0 ? cIdx : 0);
  }

  const careerPaths = data?.careerPaths || [];
  const skills = data?.skills || [];
  const discoveryQuestions = (data?.discoveryQuestions || []).filter(
    (q) => !riasecFilter || q.dimension === riasecFilter
  );
  const skillQuestions = data?.skillQuestions || [];
  const selectedPath = careerPaths.find((p) => String(p.id) === String(selectedPathId)) || careerPaths[0];

  return (
    <div className="space-y-4">
      {/* Header + Tabs */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.04)] sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-extrabold text-public-navy">
              Manajemen Career Discovery, Career Path &amp; Skill
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Atur daftar profesi, pemetaan Core/Support Skills, pernyataan RIASEC, dan bank soal Skill Assessment.
            </p>
          </div>
          {tab === "paths" && (
            <button
              type="button"
              onClick={() => setPathModal({ name: "", description: "", isActive: true })}
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#105fbe] px-4 text-xs font-bold text-white hover:bg-[#0b4f9c]"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              Tambah Career Path
            </button>
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                tab === id
                  ? "bg-[#105fbe] text-white shadow-xs"
                  : "border border-slate-200 bg-slate-50 text-slate-600 hover:text-[#105fbe]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {feedback.text && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-semibold ${
            feedback.type === "error"
              ? "border-rose-200 bg-rose-50 text-rose-700"
              : "border-emerald-200 bg-emerald-50 text-emerald-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* TAB 1: CAREER PATH */}
      {tab === "paths" && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {careerPaths.map((cp) => (
            <div
              key={cp.id}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]"
            >
              <div className="mb-3 flex items-center gap-3">
                <img
                  src={cp.effectiveImageUrl || "/images/learning-fields/web-development.png"}
                  alt={cp.name}
                  className="h-14 w-20 shrink-0 rounded-xl border border-slate-200 object-cover bg-slate-50"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-extrabold text-public-navy">{cp.name}</h3>
                      <p className="truncate font-mono text-[11px] text-slate-400">/{cp.slug}</p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                        cp.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {cp.isActive ? "AKTIF" : "NONAKTIF"}
                    </span>
                  </div>
                </div>
              </div>
              <p className="flex-1 text-xs leading-5 text-slate-600">{cp.description}</p>
              {cp.readiness && (
                <div className="mt-3 rounded-xl border border-slate-100 bg-slate-50 p-2.5 text-[11px]">
                  <div className="flex flex-wrap gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 font-bold ${
                        cp.readiness.catalogReady ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      Katalog: {cp.readiness.catalogReady ? "Siap" : "Belum"}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 font-bold ${
                        cp.readiness.careerReady ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      Ekosistem Karier: {cp.readiness.careerReady ? "Siap" : "Belum"}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[10px] text-slate-500">
                    Program aktif: {cp.activeProgramCount ?? 0} · Skill:{" "}
                    {cp.readiness.checks.targetSkills ? "Lengkap" : "Belum"} · RIASEC:{" "}
                    {cp.readiness.checks.riasecProfile ? `v${cp.riasecProfile?.version || 1}` : "Belum"} · Bank Soal:{" "}
                    {cp.readiness.checks.skillQuestions ? "Lengkap" : "Belum"}
                  </p>
                </div>
              )}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {cp.skills.map((s) => (
                  <span
                    key={s.skillId}
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                      s.skillType === "CORE" ? "bg-sky-50 text-[#105fbe]" : "bg-indigo-50 text-indigo-700"
                    }`}
                  >
                    {s.skillName} ({s.skillType})
                  </span>
                ))}
              </div>
              <div className="mt-4 flex justify-end gap-2 border-t border-slate-100 pt-3">
                <button
                  type="button"
                  onClick={() => setAiModalPath(cp)}
                  className="inline-flex items-center gap-1 rounded-xl bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-700 hover:bg-indigo-100"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  AI Generator
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setPathModal({
                      id: cp.id,
                      name: cp.name,
                      description: cp.description,
                      imageUrl: cp.imageUrl,
                      effectiveImageUrl: cp.effectiveImageUrl,
                      isActive: cp.isActive,
                    })
                  }
                  className="rounded-xl bg-sky-50 px-3 py-1.5 text-xs font-bold text-[#105fbe] hover:bg-sky-100"
                >
                  Edit Career Path
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 2: SKILL MAPPING */}
      {tab === "mapping" && (
        <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-sm font-extrabold text-public-navy">Skill pada Career Path</h3>
              <select
                value={selectedPath?.id || ""}
                onChange={(e) => setSelectedPathId(e.target.value)}
                className="h-9 rounded-xl border border-slate-200 px-3 text-xs font-bold text-public-navy"
              >
                {careerPaths.map((cp) => (
                  <option key={cp.id} value={cp.id}>
                    {cp.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 space-y-2">
              {(selectedPath?.skills || []).map((s) => (
                <div
                  key={s.skillId}
                  className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <span className="font-bold text-public-navy">{s.skillName}</span>
                    <span className="ml-2 rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#105fbe]">
                      {s.skillType} · Target Lv.{s.targetLevel}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveSkillMapping(selectedPath.id, s.skillId)}
                    className="text-rose-500 hover:text-rose-700"
                    title="Hapus mapping"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                postCareer("pathSkill", {
                  careerPathId: selectedPath?.id,
                  skillId: mapSkillId,
                  skillType: mapSkillType,
                  targetLevel: mapTargetLevel,
                });
              }}
              className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5 text-xs shadow-[0_6px_20px_rgba(16,43,85,.04)]"
            >
              <h3 className="text-sm font-extrabold text-public-navy">Tambahkan / Perbarui Mapping Skill</h3>
              <select
                value={mapSkillId}
                onChange={(e) => setMapSkillId(e.target.value)}
                className="h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
              >
                {skills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={mapSkillType}
                  onChange={(e) => setMapSkillType(e.target.value)}
                  className="h-10 rounded-xl border border-slate-200 px-3 text-public-navy"
                >
                  <option value="CORE">CORE</option>
                  <option value="SUPPORT">SUPPORT</option>
                </select>
                <input
                  type="number"
                  min="1"
                  max="5"
                  value={mapTargetLevel}
                  onChange={(e) => setMapTargetLevel(Number(e.target.value))}
                  className="h-10 rounded-xl border border-slate-200 px-3 text-public-navy"
                />
              </div>
              <button type="submit" className="h-10 w-full rounded-xl bg-[#105fbe] font-bold text-white">
                Simpan Mapping
              </button>
            </form>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (await postCareer("skill", { name: newSkillName })) setNewSkillName("");
              }}
              className="flex gap-2 rounded-2xl border border-slate-200 bg-white p-4 text-xs shadow-[0_6px_20px_rgba(16,43,85,.04)]"
            >
              <input
                type="text"
                required
                value={newSkillName}
                onChange={(e) => setNewSkillName(e.target.value)}
                placeholder="Tambah master skill baru..."
                className="h-10 flex-1 rounded-xl border border-slate-200 px-3 text-public-navy"
              />
              <button type="submit" className="h-10 rounded-xl bg-slate-900 px-4 font-bold text-white">
                Tambah
              </button>
            </form>
          </div>
        </div>
      )}

      {/* TAB 3: DISCOVERY RIASEC */}
      {tab === "discovery" && (
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-public-navy">
                Pertanyaan Tes RIASEC ({discoveryQuestions.length})
              </h3>
              <select
                value={riasecFilter}
                onChange={(e) => setRiasecFilter(e.target.value)}
                className="h-9 rounded-xl border border-slate-200 px-3 text-xs font-bold text-public-navy"
              >
                <option value="">Semua Dimensi</option>
                {["R", "I", "A", "S", "E", "C"].map((d) => (
                  <option key={d} value={d}>
                    Dimensi {d}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-4 max-h-[420px] space-y-2 overflow-y-auto pr-1">
              {discoveryQuestions.map((dq) => (
                <div
                  key={dq.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
                >
                  <div className="min-w-0">
                    <span className="mr-2 rounded-md bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold text-[#105fbe]">
                      {dq.dimension}
                    </span>
                    <span className="font-semibold text-public-navy">{dq.statement}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => patchCareer("discoveryQuestion", dq.id, { isActive: !dq.isActive })}
                    className={`shrink-0 rounded-lg px-2.5 py-1 text-[10px] font-extrabold ${
                      dq.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-200 text-slate-600"
                    }`}
                  >
                    {dq.isActive ? "AKTIF" : "NONAKTIF"}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (await postCareer("discoveryQuestion", { dimension: riasecDim, statement: riasecStatement })) {
                setRiasecStatement("");
              }
            }}
            className="h-fit space-y-3 rounded-2xl border border-slate-200 bg-white p-5 text-xs shadow-[0_6px_20px_rgba(16,43,85,.04)]"
          >
            <h3 className="text-sm font-extrabold text-public-navy">Tambah Pernyataan RIASEC</h3>
            <select
              value={riasecDim}
              onChange={(e) => setRiasecDim(e.target.value)}
              className="h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
            >
              <option value="R">R — Realistic</option>
              <option value="I">I — Investigative</option>
              <option value="A">A — Artistic</option>
              <option value="S">S — Social</option>
              <option value="E">E — Enterprising</option>
              <option value="C">C — Conventional</option>
            </select>
            <textarea
              rows={3}
              required
              value={riasecStatement}
              onChange={(e) => setRiasecStatement(e.target.value)}
              placeholder="Tulis pernyataan minat..."
              className="w-full rounded-xl border border-slate-200 p-3 text-public-navy"
            />
            <button type="submit" className="h-10 w-full rounded-xl bg-[#105fbe] font-bold text-white">
              Simpan Pertanyaan
            </button>
          </form>

          {/* Profil RIASEC per Bidang (Versioning) */}
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              await postCareer("riasecProfile", { careerPathId: riasecPathId, ...riasecScores });
            }}
            className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 text-xs shadow-[0_6px_20px_rgba(16,43,85,.04)]"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-public-navy">
                  Profil RIASEC per Bidang Karier (Versioning Non-Destruktif)
                </h3>
                <p className="mt-0.5 text-[11px] text-slate-500">
                  Setiap pembaruan menyimpan versi baru tanpa menghapus versi lama. Hanya bidang dengan profil aktif yang masuk rekomendasi Career Discovery.
                </p>
              </div>
              <select
                value={riasecPathId}
                onChange={(e) => {
                  const id = Number(e.target.value);
                  setRiasecPathId(id);
                  const found = careerPaths.find((c) => c.id === id);
                  setRiasecScores({
                    r: found?.riasecProfile?.r ?? 3,
                    i: found?.riasecProfile?.i ?? 3,
                    a: found?.riasecProfile?.a ?? 3,
                    s: found?.riasecProfile?.s ?? 3,
                    e: found?.riasecProfile?.e ?? 3,
                    c: found?.riasecProfile?.c ?? 3,
                  });
                }}
                className="h-9 rounded-xl border border-slate-200 px-3 font-bold text-public-navy"
              >
                {careerPaths.map((cp) => (
                  <option key={cp.id} value={cp.id}>
                    {cp.name} {cp.riasecProfile ? `(v${cp.riasecProfile.version})` : "(Belum ada profil)"}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {["r", "i", "a", "s", "e", "c"].map((dim) => (
                <div key={dim}>
                  <label className="block font-bold uppercase text-slate-600">{dim} (1–5)</label>
                  <input
                    type="number"
                    min={1}
                    max={5}
                    required
                    value={riasecScores[dim]}
                    onChange={(e) => setRiasecScores((prev) => ({ ...prev, [dim]: Number(e.target.value) }))}
                    className="mt-1 h-9 w-full rounded-xl border border-slate-200 px-2.5 text-center font-bold text-public-navy"
                  />
                </div>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div className="text-[11px] text-slate-500">
                {(() => {
                  const activeCp = careerPaths.find((c) => c.id === Number(riasecPathId));
                  const hist = activeCp?.riasecHistory || [];
                  return hist.length > 0
                    ? `Riwayat versi tersimpan: ${hist.map((h) => `v${h.version}${h.isCurrent ? " (Aktif)" : ""}`).join(", ")}`
                    : "Belum ada versi profil RIASEC untuk bidang ini.";
                })()}
              </div>
              <button type="submit" className="h-9 rounded-xl bg-[#105fbe] px-4 font-bold text-white">
                Simpan Versi Baru RIASEC
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TAB 4: SKILL ASSESSMENT */}
      {tab === "assessment" && (
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-public-navy">
                Bank Soal Skill Assessment ({skillQuestions.filter((sq) => !sqFilterSkillId || String(sq.skillId) === String(sqFilterSkillId)).length})
              </h3>
              <select
                value={sqFilterSkillId}
                onChange={(e) => setSqFilterSkillId(e.target.value)}
                className="h-9 rounded-xl border border-slate-200 px-3 text-xs font-bold text-public-navy"
              >
                <option value="">Semua Skill</option>
                {skills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.validQuestionCount ?? 0} valid)
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-4 max-h-[480px] space-y-2 overflow-y-auto pr-1">
              {skillQuestions
                .filter((sq) => !sqFilterSkillId || String(sq.skillId) === String(sqFilterSkillId))
                .map((sq) => (
                <div
                  key={sq.id}
                  className="flex items-start justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-public-navy">{sq.questionText}</p>
                    <p className="mt-1 text-[11px] text-slate-500">
                      {sq.skillName} · {sq.difficulty} · Bobot {sq.weight ?? 1} · {sq.optionCount} opsi
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => startEditSkillQuestion(sq)}
                      className="rounded-lg bg-sky-50 px-2.5 py-1 text-[10px] font-bold text-[#105fbe] hover:bg-sky-100"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => patchCareer("skillQuestion", sq.id, { isActive: !sq.isActive })}
                      className={`rounded-lg px-2.5 py-1 text-[10px] font-extrabold ${
                        sq.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {sq.isActive ? "AKTIF" : "NONAKTIF"}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const payload = {
                skillId: sqSkillId,
                difficulty: sqDifficulty,
                weight: sqWeight,
                explanation: sqExplanation,
                questionText: sqText,
                options: sqOpts,
                correctIndex: sqCorrect,
              };
              const ok = editingSqId
                ? await patchCareer("skillQuestion", editingSqId, payload)
                : await postCareer("skillQuestion", payload);
              if (ok) resetSkillQuestionForm();
            }}
            className="h-fit space-y-2.5 rounded-2xl border border-slate-200 bg-white p-5 text-xs shadow-[0_6px_20px_rgba(16,43,85,.04)]"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold text-public-navy">
                {editingSqId ? `Edit Soal #${editingSqId}` : "Tambah Soal Skill Assessment"}
              </h3>
              {editingSqId && (
                <button type="button" onClick={resetSkillQuestionForm} className="text-[11px] font-bold text-slate-500">
                  Batal Edit
                </button>
              )}
            </div>
            <div className="grid grid-cols-3 gap-2">
              <select
                value={sqSkillId}
                onChange={(e) => setSqSkillId(e.target.value)}
                className="h-9 rounded-xl border border-slate-200 px-2.5 text-public-navy"
              >
                {skills.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <select
                value={sqDifficulty}
                onChange={(e) => setSqDifficulty(e.target.value)}
                className="h-9 rounded-xl border border-slate-200 px-2.5 text-public-navy"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
              <input
                type="number"
                min={1}
                max={10}
                value={sqWeight}
                onChange={(e) => setSqWeight(Number(e.target.value))}
                placeholder="Bobot"
                title="Bobot Soal (1-10)"
                className="h-9 rounded-xl border border-slate-200 px-2.5 text-public-navy"
              />
            </div>
            <textarea
              rows={2}
              required
              value={sqText}
              onChange={(e) => setSqText(e.target.value)}
              placeholder="Tulis pertanyaan assessment..."
              className="w-full rounded-xl border border-slate-200 p-2.5 text-public-navy"
            />
            {sqOpts.map((opt, idx) => (
              <input
                key={idx}
                type="text"
                required
                value={opt}
                onChange={(e) => {
                  const next = [...sqOpts];
                  next[idx] = e.target.value;
                  setSqOpts(next);
                }}
                placeholder={`Opsi ${["A", "B", "C", "D"][idx]} (Wajib)`}
                className="h-9 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
              />
            ))}
            <select
              value={sqCorrect}
              onChange={(e) => setSqCorrect(Number(e.target.value))}
              className="h-9 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
            >
              <option value={0}>Jawaban Benar: Opsi A</option>
              <option value={1}>Jawaban Benar: Opsi B</option>
              <option value={2}>Jawaban Benar: Opsi C</option>
              <option value={3}>Jawaban Benar: Opsi D</option>
            </select>
            <input
              type="text"
              value={sqExplanation}
              onChange={(e) => setSqExplanation(e.target.value)}
              placeholder="Pembahasan jawaban (opsional)"
              className="h-9 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
            />
            <button type="submit" className="h-10 w-full rounded-xl bg-[#105fbe] font-bold text-white">
              {editingSqId ? "Perbarui Soal Assessment" : "Simpan Soal Assessment"}
            </button>
          </form>
        </div>
      )}

      {/* Career Path Modal */}
      {aiModalPath && (
        <AdminCareerAiModal
          careerPath={aiModalPath}
          masterSkills={skills}
          onClose={() => setAiModalPath(null)}
          onApplied={async (msg) => {
            setFeedback({ type: "success", text: msg || "Konfigurasi AI berhasil diterapkan." });
            await reloadWorkspace();
          }}
        />
      )}

      {pathModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-base font-extrabold text-public-navy">
                {pathModal.id ? "Edit Career Path" : "Tambah Career Path"}
              </h3>
              <button type="button" onClick={() => setPathModal(null)} className="rounded-lg p-1 text-slate-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <form onSubmit={handleSavePath} className="mt-4 space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-600">Nama Profesi / Career Path</label>
                <input
                  type="text"
                  required
                  value={pathModal.name}
                  onChange={(e) => setPathModal({ ...pathModal, name: e.target.value })}
                  className="mt-1 h-10 w-full rounded-xl border border-slate-200 px-3 text-public-navy"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600">Deskripsi</label>
                <textarea
                  rows={3}
                  value={pathModal.description}
                  onChange={(e) => setPathModal({ ...pathModal, description: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 p-3 text-public-navy"
                />
              </div>
              <label className="flex items-center gap-2 font-bold text-slate-700">
                <input
                  type="checkbox"
                  checked={pathModal.isActive}
                  onChange={(e) => setPathModal({ ...pathModal, isActive: e.target.checked })}
                />
                Career Path Aktif
              </label>
              {pathModal.id && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                  <p className="font-bold text-slate-600">Gambar Bidang Karier (PNG/JPG/WEBP, maks 2 MB)</p>
                  {pathModal.effectiveImageUrl && (
                    <img
                      src={pathModal.effectiveImageUrl}
                      alt={pathModal.name}
                      className="h-24 w-40 rounded-lg border border-slate-200 object-cover bg-white"
                    />
                  )}
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="file"
                      accept=".png,.jpg,.jpeg,.webp"
                      disabled={uploadingImg}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleUploadPathImage(pathModal.id, f);
                      }}
                      className="text-[11px] text-slate-600"
                    />
                    {pathModal.imageUrl && (
                      <button
                        type="button"
                        disabled={uploadingImg}
                        onClick={() => handleRemovePathImage(pathModal.id)}
                        className="rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100"
                      >
                        Hapus Gambar Kustom
                      </button>
                    )}
                  </div>
                </div>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPathModal(null)}
                  className="h-10 rounded-xl border border-slate-200 px-4 font-bold text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={savingPath}
                  className="h-10 rounded-xl bg-[#105fbe] px-4 font-bold text-white"
                >
                  {savingPath ? "Menyimpan..." : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
