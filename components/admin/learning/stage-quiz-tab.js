"use client";

import { Trash2 } from "lucide-react";

export default function StageQuizTab({
  stage,
  questionForm,
  savingQuestion,
  onChangeQuestionForm,
  onSaveQuestion,
  onDeleteQuestion,
}) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
      <div className="space-y-2 rounded-2xl border border-slate-200 p-4">
        <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
          Soal Quiz ({stage.quiz?.questions.length || 0})
        </h4>
        {!stage.quiz ? (
          <p className="text-xs text-slate-500">Tahap ini belum memiliki quiz.</p>
        ) : (
          stage.quiz.questions.map((q) => (
            <div
              key={q.id}
              className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs"
            >
              <div className="flex items-start justify-between gap-2">
                <p className="font-bold text-public-navy">
                  {q.orderNo}. {q.questionText}
                </p>
                <div className="flex shrink-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const optMap = Object.fromEntries(
                        (q.options || []).map((o) => [o.key, o.text])
                      );
                      onChangeQuestionForm({
                        id: q.id,
                        questionText: q.questionText,
                        optionA: optMap.A || "",
                        optionB: optMap.B || "",
                        optionC: optMap.C || "",
                        optionD: optMap.D || "",
                        correctOptionKey: q.correctOptionKey || "A",
                        orderNo: q.orderNo || 1,
                      });
                    }}
                    className="rounded-lg bg-white px-2 py-0.5 text-[11px] font-bold text-[#105fbe] shadow-2xs"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteQuestion(q.id)}
                    title="Hapus soal"
                    className="text-rose-500 hover:text-rose-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <p className="mt-1 text-[11px] font-semibold text-emerald-700">
                Kunci: {q.correctOptionKey}
              </p>
            </div>
          ))
        )}
      </div>

      {stage.quiz && (
        <form
          onSubmit={onSaveQuestion}
          className="space-y-2.5 rounded-2xl border border-sky-100 bg-sky-50/40 p-4 text-xs"
        >
          <h4 className="font-extrabold text-public-navy">
            {questionForm.id ? "Edit Soal Quiz" : "Tambah Soal Quiz"}
          </h4>
          <textarea
            rows={2}
            required
            value={questionForm.questionText}
            onChange={(e) => onChangeQuestionForm({ ...questionForm, questionText: e.target.value })}
            placeholder="Tulis pertanyaan evaluasi..."
            className="w-full rounded-xl border border-slate-200 bg-white p-2.5 text-public-navy"
          />
          {["A", "B", "C", "D"].map((k) => (
            <input
              key={k}
              type="text"
              value={questionForm[`option${k}`]}
              onChange={(e) =>
                onChangeQuestionForm({ ...questionForm, [`option${k}`]: e.target.value })
              }
              placeholder={`Pilihan ${k}`}
              className="h-9 w-full rounded-xl border border-slate-200 bg-white px-3 text-public-navy"
            />
          ))}
          <div className="grid grid-cols-2 gap-2">
            <select
              value={questionForm.correctOptionKey}
              onChange={(e) =>
                onChangeQuestionForm({ ...questionForm, correctOptionKey: e.target.value })
              }
              className="h-9 rounded-xl border border-slate-200 bg-white px-2.5 text-public-navy"
            >
              <option value="A">Kunci: A</option>
              <option value="B">Kunci: B</option>
              <option value="C">Kunci: C</option>
              <option value="D">Kunci: D</option>
            </select>
            <input
              type="number"
              min="1"
              value={questionForm.orderNo}
              onChange={(e) => onChangeQuestionForm({ ...questionForm, orderNo: e.target.value })}
              className="h-9 rounded-xl border border-slate-200 bg-white px-3 text-public-navy"
            />
          </div>
          <div className="flex gap-2">
            {questionForm.id && (
              <button
                type="button"
                onClick={() =>
                  onChangeQuestionForm({
                    id: null,
                    questionText: "",
                    optionA: "",
                    optionB: "",
                    optionC: "",
                    optionD: "",
                    correctOptionKey: "A",
                    orderNo: (stage.quiz?.questions.length || 0) + 1,
                  })
                }
                className="h-9 rounded-xl border border-slate-200 bg-white px-3 font-bold text-slate-600"
              >
                Reset
              </button>
            )}
            <button
              type="submit"
              disabled={savingQuestion}
              className="h-9 flex-1 rounded-xl bg-[#105fbe] px-4 font-bold text-white"
            >
              {savingQuestion ? "Menyimpan..." : "Simpan Soal Quiz"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
