"use client";

import { useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  FileQuestion,
  Layers,
  Pencil,
  Plus,
  Search,
  Users,
} from "lucide-react";
import AdminProjectRubricModal from "@/components/admin/admin-project-rubric-modal";
import AdminCreateProgramModal from "@/components/admin/learning/admin-create-program-modal";
import AdminCurriculumEditorModal from "@/components/admin/learning/admin-curriculum-editor-modal";

function formatIdr(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));
}

export default function AdminLearningView({ initialData }) {
  const [programs, setPrograms] = useState(initialData?.items || []);
  const [projectModalProgramId, setProjectModalProgramId] = useState(null);
  const careerPaths = initialData?.careerPaths || [];

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [careerFilter, setCareerFilter] = useState("");
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", text: "" });

  // Create Program Modal
  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({
    title: "",
    priceIdr: "99000",
    careerPathId: careerPaths[0]?.id ? String(careerPaths[0].id) : "",
    description: "",
    isActive: true,
  });
  const [creating, setCreating] = useState(false);

  // Program Curriculum Modal
  const [activeProgram, setActiveProgram] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailTab, setDetailTab] = useState("info"); // info | stages | quiz
  const [selectedStageIndex, setSelectedStageIndex] = useState(0);

  // Edit Program Info form
  const [infoForm, setInfoForm] = useState({
    title: "",
    priceIdr: "0",
    careerPathId: "",
    description: "",
    imageUrl: "",
    audience: "",
    skillsText: "",
    outcomesText: "",
    benefitsText: "",
    isActive: true,
  });
  const [savingInfo, setSavingInfo] = useState(false);
  const [uploadingThumb, setUploadingThumb] = useState(false);

  // Add/Edit Lesson form
  const [lessonForm, setLessonForm] = useState({
    id: null,
    title: "",
    description: "",
    videoUrl: "",
    orderNo: 1,
    contentStatus: "PUBLISHED",
  });
  const [savingLesson, setSavingLesson] = useState(false);

  // Add/Edit Quiz Question form
  const [questionForm, setQuestionForm] = useState({
    id: null,
    questionText: "",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    correctOptionKey: "A",
    orderNo: 1,
  });
  const [savingQuestion, setSavingQuestion] = useState(false);

  async function refreshPrograms(filters = {}) {
    setLoading(true);
    try {
      const sp = new URLSearchParams();
      const q = filters.search ?? search;
      const st = filters.status ?? statusFilter;
      const cp = filters.careerPathId ?? careerFilter;
      if (q.trim()) sp.set("search", q.trim());
      if (st) sp.set("status", st);
      if (cp) sp.set("careerPathId", cp);
      const res = await fetch(`/api/admin/learning?${sp.toString()}`, { cache: "no-store" });
      const json = await res.json();
      if (res.ok && json.success) setPrograms(json.data.items || []);
    } finally {
      setLoading(false);
    }
  }

  async function openProgramEditor(programId, keepTab = "info") {
    setDetailLoading(true);
    setDetailTab(keepTab);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch(`/api/admin/learning/${programId}`, { cache: "no-store" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal memuat detail program." });
        return;
      }
      const p = json.data;
      setActiveProgram(p);
      setSelectedStageIndex(0);
      setInfoForm({
        title: p.title || "",
        priceIdr: String(p.priceIdr ?? 0),
        careerPathId: p.careerPathId ? String(p.careerPathId) : "",
        description: p.description || "",
        imageUrl: p.imageUrl || "",
        audience: p.audience || "",
        skillsText: (p.skills || []).join("\n"),
        outcomesText: (p.outcomes || []).join("\n"),
        benefitsText: (p.benefits || []).join("\n"),
        isActive: p.isActive,
      });
    } finally {
      setDetailLoading(false);
    }
  }

  async function handleCreateProgram(e) {
    e.preventDefault();
    if (creating) return;
    setCreating(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch("/api/admin/learning", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: createForm.title,
          priceIdr: Number(createForm.priceIdr || 0),
          careerPathId: createForm.careerPathId || null,
          description: createForm.description,
          isActive: createForm.isActive,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal membuat program." });
      } else {
        setFeedback({ type: "success", text: "Program belajar baru berhasil ditambahkan." });
        setCreateOpen(false);
        setCreateForm({
          title: "",
          priceIdr: "99000",
          careerPathId: careerPaths[0]?.id ? String(careerPaths[0].id) : "",
          description: "",
          isActive: true,
        });
        await refreshPrograms();
      }
    } finally {
      setCreating(false);
    }
  }

  async function handleUploadThumbnail(event) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || uploadingThumb) return;
    setUploadingThumb(true);
    setFeedback({ type: "", text: "" });
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/learning/thumbnail", {
        method: "POST",
        body: fd,
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success || !json?.data?.url) {
        setFeedback({ type: "error", text: json?.message || "Gagal mengunggah gambar thumbnail." });
        return;
      }
      setInfoForm((prev) => ({ ...prev, imageUrl: json.data.url }));
      setFeedback({ type: "success", text: "Thumbnail diunggah. Klik Simpan Info Program untuk menerapkan." });
    } catch {
      setFeedback({ type: "error", text: "Koneksi gagal saat mengunggah thumbnail." });
    } finally {
      setUploadingThumb(false);
    }
  }

  async function handleSaveInfo(e) {
    e.preventDefault();
    if (!activeProgram || savingInfo) return;
    setSavingInfo(true);
    setFeedback({ type: "", text: "" });
    const splitLines = (txt) =>
      txt
        .split(/\r?\n/)
        .map((s) => s.trim())
        .filter(Boolean);
    try {
      const res = await fetch(`/api/admin/learning/${activeProgram.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: "program",
          payload: {
            title: infoForm.title,
            priceIdr: Number(infoForm.priceIdr || 0),
            careerPathId: infoForm.careerPathId || null,
            description: infoForm.description,
            imageUrl: infoForm.imageUrl,
            audience: infoForm.audience,
            skills: splitLines(infoForm.skillsText),
            outcomes: splitLines(infoForm.outcomesText),
            benefits: splitLines(infoForm.benefitsText),
            isActive: infoForm.isActive,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal memperbarui program." });
      } else {
        setFeedback({ type: "success", text: "Informasi & konten detail program berhasil disimpan." });
        await Promise.all([refreshPrograms(), openProgramEditor(activeProgram.id, "info")]);
      }
    } finally {
      setSavingInfo(false);
    }
  }

  async function handleSaveLesson(e) {
    e.preventDefault();
    const stage = activeProgram?.stages?.[selectedStageIndex];
    if (!activeProgram || !stage || savingLesson) return;
    setSavingLesson(true);
    setFeedback({ type: "", text: "" });
    try {
      const res = await fetch(`/api/admin/learning/${activeProgram.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: "lesson",
          stageId: stage.id,
          lessonId: lessonForm.id,
          payload: {
            title: lessonForm.title,
            description: lessonForm.description,
            videoUrl: lessonForm.videoUrl,
            orderNo: Number(lessonForm.orderNo || 1),
            contentStatus: lessonForm.contentStatus,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal menyimpan materi." });
      } else {
        setFeedback({ type: "success", text: "Materi tahap berhasil disimpan." });
        setLessonForm({ id: null, title: "", description: "", videoUrl: "", orderNo: stage.lessons.length + 1, contentStatus: "PUBLISHED" });
        await Promise.all([refreshPrograms(), openProgramEditor(activeProgram.id, "stages")]);
      }
    } finally {
      setSavingLesson(false);
    }
  }

  async function handleSaveQuestion(e) {
    e.preventDefault();
    const stage = activeProgram?.stages?.[selectedStageIndex];
    const quiz = stage?.quiz;
    if (!activeProgram || !quiz || savingQuestion) return;
    setSavingQuestion(true);
    setFeedback({ type: "", text: "" });
    try {
      const options = [
        { key: "A", text: questionForm.optionA },
        { key: "B", text: questionForm.optionB },
        { key: "C", text: questionForm.optionC },
        { key: "D", text: questionForm.optionD },
      ].filter((o) => o.text.trim().length > 0);

      const res = await fetch(`/api/admin/learning/${activeProgram.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          target: "quizQuestion",
          quizId: quiz.id,
          questionId: questionForm.id,
          payload: {
            questionText: questionForm.questionText,
            correctOptionKey: questionForm.correctOptionKey,
            orderNo: Number(questionForm.orderNo || 1),
            options,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.message || "Gagal menyimpan soal quiz." });
      } else {
        setFeedback({ type: "success", text: "Soal quiz berhasil disimpan." });
        setQuestionForm({
          id: null,
          questionText: "",
          optionA: "",
          optionB: "",
          optionC: "",
          optionD: "",
          correctOptionKey: "A",
          orderNo: quiz.questions.length + 1,
        });
        await Promise.all([refreshPrograms(), openProgramEditor(activeProgram.id, "quiz")]);
      }
    } finally {
      setSavingQuestion(false);
    }
  }

  async function handleDeleteQuestion(questionId) {
    if (!activeProgram) return;
    const res = await fetch(`/api/admin/learning/${activeProgram.id}?questionId=${questionId}`, {
      method: "DELETE",
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      setFeedback({ type: "error", text: json.message || "Gagal menghapus soal quiz." });
    } else {
      setFeedback({ type: "success", text: "Soal quiz dihapus." });
      await Promise.all([refreshPrograms(), openProgramEditor(activeProgram.id, "quiz")]);
    }
  }

  const totalActive = programs.filter((p) => p.isActive).length;
  const totalLessons = programs.reduce((sum, p) => sum + p.stats.lessons, 0);
  const totalQuestions = programs.reduce((sum, p) => sum + p.stats.questions, 0);
  const currentStage = activeProgram?.stages?.[selectedStageIndex] || null;

  return (
    <div className="space-y-4">
      {/* KPI Summary */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Program", value: programs.length, icon: BookOpen, tone: "bg-sky-100 text-[#105fbe]" },
          { label: "Program Aktif", value: totalActive, icon: CheckCircle2, tone: "bg-emerald-100 text-emerald-700" },
          { label: "Total Materi", value: totalLessons, icon: Layers, tone: "bg-indigo-100 text-indigo-700" },
          { label: "Total Soal Quiz", value: totalQuestions, icon: FileQuestion, tone: "bg-amber-100 text-[#9a6a00]" },
        ].map(({ label, value, icon: Icon, tone }) => (
          <div
            key={label}
            className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.04)]"
          >
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">{label}</p>
              <p className="mt-1 text-2xl font-extrabold text-public-navy">{value}</p>
            </div>
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
          </div>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_6px_20px_rgba(16,43,85,.04)] sm:p-5">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-extrabold text-public-navy">Katalog Program &amp; Kurikulum</h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Kelola program belajar, 5 tahap pembelajaran, materi, bank quiz, serta detail manfaat program.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#105fbe] px-4 text-xs font-bold text-white shadow-[0_6px_16px_rgba(16,95,190,.2)] hover:bg-[#0b4f9c]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Program Baru
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            refreshPrograms();
          }}
          className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-[1fr_180px_180px_110px]"
        >
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul program atau slug..."
              className="h-10 w-full rounded-xl border border-slate-200 pl-9 pr-3 text-xs text-public-navy"
            />
          </div>
          <select
            value={careerFilter}
            onChange={(e) => {
              setCareerFilter(e.target.value);
              refreshPrograms({ careerPathId: e.target.value });
            }}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-public-navy"
          >
            <option value="">Semua Career Path</option>
            {careerPaths.map((cp) => (
              <option key={cp.id} value={cp.id}>
                {cp.name}
              </option>
            ))}
          </select>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              refreshPrograms({ status: e.target.value });
            }}
            className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-public-navy"
          >
            <option value="">Semua Status</option>
            <option value="ACTIVE">Aktif (Tayang)</option>
            <option value="ARCHIVED">Arsip</option>
          </select>
          <button
            type="submit"
            disabled={loading}
            className="h-10 rounded-xl bg-slate-900 px-4 text-xs font-bold text-white"
          >
            {loading ? "..." : "Filter"}
          </button>
        </form>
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

      {/* Program Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {programs.map((prog) => (
          <div
            key={prog.id}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_6px_20px_rgba(16,43,85,.04)] transition hover:border-sky-200"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-bold text-[#105fbe]">
                {prog.careerPathName}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                  prog.isActive ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-500"
                }`}
              >
                {prog.isActive ? "AKTIF" : "ARSIP"}
              </span>
            </div>

            <h3 className="mt-3 text-base font-extrabold leading-snug text-public-navy">{prog.title}</h3>
            <p className="mt-1 line-clamp-2 flex-1 text-xs leading-5 text-slate-500">
              {prog.description || "Belum ada deskripsi program."}
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-slate-50 p-2.5 text-center text-[11px]">
              <div>
                <p className="font-extrabold text-public-navy">{prog.stats.stages}</p>
                <p className="text-slate-500">Tahap</p>
              </div>
              <div>
                <p className="font-extrabold text-public-navy">{prog.stats.lessons}</p>
                <p className="text-slate-500">Materi</p>
              </div>
              <div>
                <p className="font-extrabold text-public-navy">{prog.stats.questions}</p>
                <p className="text-slate-500">Soal Quiz</p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
              <div>
                <p className="text-sm font-extrabold text-public-navy">{formatIdr(prog.priceIdr)}</p>
                <p className="flex items-center gap-1 text-[11px] text-slate-400">
                  <Users className="h-3 w-3" />
                  {prog.stats.enrollments} peserta
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setProjectModalProgramId(prog.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-public-navy transition hover:border-[#105fbe] hover:text-[#105fbe]"
                >
                  Project &amp; Rubrik
                </button>
                <button
                  type="button"
                  onClick={() => openProgramEditor(prog.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-sky-50 px-3 py-2 text-xs font-bold text-[#105fbe] transition hover:bg-[#105fbe] hover:text-white"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Kelola Kurikulum
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Program Modal */}
      <AdminCreateProgramModal
        open={createOpen}
        form={createForm}
        creating={creating}
        careerPaths={careerPaths}
        onChangeForm={setCreateForm}
        onSubmit={handleCreateProgram}
        onClose={() => setCreateOpen(false)}
      />

      {/* Program Curriculum Editor Modal */}
      <AdminCurriculumEditorModal
        activeProgram={activeProgram}
        detailLoading={detailLoading}
        detailTab={detailTab}
        selectedStageIndex={selectedStageIndex}
        currentStage={currentStage}
        onChangeTab={setDetailTab}
        onSelectStage={setSelectedStageIndex}
        onClose={() => setActiveProgram(null)}
        infoForm={infoForm}
        savingInfo={savingInfo}
        uploadingThumb={uploadingThumb}
        onChangeInfoForm={setInfoForm}
        onUploadThumbnail={handleUploadThumbnail}
        onSaveInfo={handleSaveInfo}
        lessonForm={lessonForm}
        savingLesson={savingLesson}
        onChangeLessonForm={setLessonForm}
        onSaveLesson={handleSaveLesson}
        questionForm={questionForm}
        savingQuestion={savingQuestion}
        onChangeQuestionForm={setQuestionForm}
        onSaveQuestion={handleSaveQuestion}
        onDeleteQuestion={handleDeleteQuestion}
      />

      {projectModalProgramId && (
        <AdminProjectRubricModal
          programId={projectModalProgramId}
          onClose={() => setProjectModalProgramId(null)}
        />
      )}
    </div>
  );
}
