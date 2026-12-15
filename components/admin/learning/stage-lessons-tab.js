"use client";

export default function StageLessonsTab({
  stage,
  lessonForm,
  savingLesson,
  onChangeLessonForm,
  onSaveLesson,
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-2 rounded-2xl border border-slate-200 p-4">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
          Daftar Materi ({stage.lessons.length})
        </h4>
        {stage.lessons.map((l) => (
          <div
            key={l.id}
            className="flex items-center justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
          >
            <div className="min-w-0">
              <p className="truncate font-bold text-public-navy">
                {l.orderNo}. {l.title}
              </p>
              <p className="text-[11px] text-slate-400">{l.contentStatus}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                onChangeLessonForm({
                  id: l.id,
                  title: l.title,
                  description: l.description,
                  videoUrl: l.videoUrl,
                  orderNo: l.orderNo,
                  contentStatus: l.contentStatus,
                })
              }
              className="rounded-lg bg-white px-2.5 py-1 text-[11px] font-bold text-[#105fbe] shadow-2xs"
            >
              Edit
            </button>
          </div>
        ))}
      </div>

      <form
        onSubmit={onSaveLesson}
        className="space-y-3 rounded-2xl border border-sky-100 bg-sky-50/40 p-4 text-xs"
      >
        <h4 className="font-extrabold text-public-navy">
          {lessonForm.id ? "Edit Materi" : "Tambah Materi Baru"}
        </h4>
        <input
          type="text"
          required
          value={lessonForm.title}
          onChange={(e) => onChangeLessonForm({ ...lessonForm, title: e.target.value })}
          placeholder="Judul materi"
          className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-public-navy"
        />
        <textarea
          rows={2}
          value={lessonForm.description}
          onChange={(e) => onChangeLessonForm({ ...lessonForm, description: e.target.value })}
          placeholder="Deskripsi ringkas materi"
          className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-public-navy"
        />
        <input
          type="text"
          value={lessonForm.videoUrl}
          onChange={(e) => onChangeLessonForm({ ...lessonForm, videoUrl: e.target.value })}
          placeholder="URL Video / Sumber belajar"
          className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-public-navy"
        />
        <div className="grid grid-cols-2 gap-2">
          <input
            type="number"
            min="1"
            value={lessonForm.orderNo}
            onChange={(e) => onChangeLessonForm({ ...lessonForm, orderNo: e.target.value })}
            className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-public-navy"
          />
          <select
            value={lessonForm.contentStatus}
            onChange={(e) => onChangeLessonForm({ ...lessonForm, contentStatus: e.target.value })}
            className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-public-navy"
          >
            <option value="PUBLISHED">PUBLISHED</option>
            <option value="DRAFT">DRAFT</option>
            <option value="PROPOSED">PROPOSED</option>
          </select>
        </div>
        <div className="flex gap-2">
          {lessonForm.id && (
            <button
              type="button"
              onClick={() =>
                onChangeLessonForm({
                  id: null,
                  title: "",
                  description: "",
                  videoUrl: "",
                  orderNo: stage.lessons.length + 1,
                  contentStatus: "PUBLISHED",
                })
              }
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 font-bold text-slate-600"
            >
              Reset
            </button>
          )}
          <button
            type="submit"
            disabled={savingLesson}
            className="h-9 flex-1 rounded-xl bg-[#105fbe] px-4 font-bold text-white"
          >
            {savingLesson ? "Menyimpan..." : "Simpan Materi"}
          </button>
        </div>
      </form>
    </div>
  );
}
