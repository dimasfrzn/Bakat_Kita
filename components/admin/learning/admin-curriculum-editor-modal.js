"use client";

import { FileQuestion, Layers, Sparkles, X } from "lucide-react";
import ProgramInfoTabForm from "@/components/admin/learning/program-info-tab-form";
import StageLessonsTab from "@/components/admin/learning/stage-lessons-tab";
import StageQuizTab from "@/components/admin/learning/stage-quiz-tab";

export default function AdminCurriculumEditorModal({
  activeProgram,
  detailLoading,
  detailTab,
  selectedStageIndex,
  currentStage,
  onChangeTab,
  onSelectStage,
  onClose,
  infoForm,
  savingInfo,
  uploadingThumb,
  onChangeInfoForm,
  onUploadThumbnail,
  onSaveInfo,
  lessonForm,
  savingLesson,
  onChangeLessonForm,
  onSaveLesson,
  questionForm,
  savingQuestion,
  onChangeQuestionForm,
  onSaveQuestion,
  onDeleteQuestion,
}) {
  if (!activeProgram && !detailLoading) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
      <div className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#105fbe]">
              Editor Program &amp; Kurikulum
            </p>
            <h3 className="mt-0.5 text-lg font-extrabold text-public-navy">
              {detailLoading ? "Memuat..." : activeProgram?.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {detailLoading ? (
          <div className="py-12 text-center text-sm text-slate-500">Memuat struktur kurikulum...</div>
        ) : (
          activeProgram && (
            <div className="mt-4 space-y-4">
              {/* Editor Tabs */}
              <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-3">
                {[
                  { id: "info", label: "Info & Detail Program", icon: Sparkles },
                  { id: "stages", label: `Tahap & Materi (${activeProgram.stages.length})`, icon: Layers },
                  { id: "quiz", label: "Bank Quiz", icon: FileQuestion },
                ].map(({ id, label, icon: Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onChangeTab(id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                      detailTab === id
                        ? "bg-[#105fbe] text-white"
                        : "bg-slate-100 text-slate-600 hover:text-[#105fbe]"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {label}
                  </button>
                ))}
              </div>

              {/* Tab 1: Program Info & Detail */}
              {detailTab === "info" && (
                <ProgramInfoTabForm
                  infoForm={infoForm}
                  savingInfo={savingInfo}
                  uploadingThumb={uploadingThumb}
                  onChangeInfoForm={onChangeInfoForm}
                  onUploadThumbnail={onUploadThumbnail}
                  onSaveInfo={onSaveInfo}
                />
              )}

              {/* Stage Selector for Tab 2 & Tab 3 */}
              {(detailTab === "stages" || detailTab === "quiz") && (
                <div className="space-y-4">
                  {activeProgram.stages.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-xs text-slate-500">
                      Program ini belum memiliki struktur tahap pembelajaran.
                    </div>
                  ) : (
                    <>
                      <div className="flex flex-wrap gap-2">
                        {activeProgram.stages.map((st, idx) => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => onSelectStage(idx)}
                            className={`rounded-xl px-3 py-1.5 text-xs font-bold ${
                              selectedStageIndex === idx
                                ? "bg-sky-100 text-[#105fbe] ring-1 ring-[#105fbe]"
                                : "bg-slate-100 text-slate-600"
                            }`}
                          >
                            Tahap {st.stageNumber}: {st.title}
                          </button>
                        ))}
                      </div>

                      {detailTab === "stages" && currentStage && (
                        <StageLessonsTab
                          stage={currentStage}
                          lessonForm={lessonForm}
                          savingLesson={savingLesson}
                          onChangeLessonForm={onChangeLessonForm}
                          onSaveLesson={onSaveLesson}
                        />
                      )}

                      {detailTab === "quiz" && currentStage && (
                        <StageQuizTab
                          stage={currentStage}
                          questionForm={questionForm}
                          savingQuestion={savingQuestion}
                          onChangeQuestionForm={onChangeQuestionForm}
                          onSaveQuestion={onSaveQuestion}
                          onDeleteQuestion={onDeleteQuestion}
                        />
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
}
