"use client";

import {
  CheckCircle2,
  ClipboardList,
  LoaderCircle,
  LockKeyhole,
} from "lucide-react";
import LessonDiscussionPanel from "@/components/learning/lesson-discussion-panel";

function resolveVideoEmbedUrl(rawUrl) {
  if (!rawUrl || typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed || trimmed.startsWith("/")) return null;

  let parsed;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  const host = parsed.hostname.toLowerCase().replace(/^www\./, "");

  // YouTube (watch, shorts, embed, youtu.be)
  if (host === "youtube.com" || host === "m.youtube.com" || host === "youtube-nocookie.com") {
    let videoId = parsed.searchParams.get("v");
    if (!videoId) {
      const match = /^\/(?:embed|shorts|live)\/([a-zA-Z0-9_-]{6,})/.exec(parsed.pathname);
      if (match) videoId = match[1];
    }
    if (videoId && /^[a-zA-Z0-9_-]{6,}$/.test(videoId)) {
      return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`;
    }
  }
  if (host === "youtu.be") {
    const videoId = parsed.pathname.replace(/^\/+/, "").split("/")[0];
    if (videoId && /^[a-zA-Z0-9_-]{6,}$/.test(videoId)) {
      return `https://www.youtube-nocookie.com/embed/${videoId}?rel=0`;
    }
  }

  // Vimeo
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const match = /\/(?:video\/)?(\d+)/.exec(parsed.pathname);
    if (match) {
      return `https://player.vimeo.com/video/${match[1]}`;
    }
  }

  // Google Drive
  if (host === "drive.google.com") {
    const match = /\/file\/d\/([a-zA-Z0-9_-]+)/.exec(parsed.pathname);
    if (match) {
      return `https://drive.google.com/file/d/${match[1]}/preview`;
    }
  }

  return null;
}

export default function LessonPlayerSection({
  programId,
  activeStage,
  activeLesson,
  isCurrentLessonAccessible,
  isCurrentLessonCompleted,
  prevLesson,
  nextLesson,
  isStageQuizUnlocked,
  hasStageQuiz = true,
  isStageCompleted = false,
  allStageLessonsCompleted = false,
  stageCompleting = false,
  completingLessonId,
  lessonTab,
  fallbackVideoSrc,
  onSelectLesson,
  onCompleteLesson,
  onSelectQuiz,
  onMarkStageComplete,
  onChangeLessonTab,
}) {
  if (!isCurrentLessonAccessible) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-7 text-center">
        <LockKeyhole className="mx-auto h-9 w-9 text-slate-400" aria-hidden="true" />
        <h2 className="mt-3 text-base font-extrabold text-public-navy">
          Materi Ini Masih Terkunci
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-xs leading-5 text-slate-600 sm:text-sm">
          Selesaikan materi sebelumnya dengan menekan tombol{" "}
          <strong>Tandai Sudah Selesai</strong> terlebih dahulu untuk membuka materi ini.
        </p>
      </div>
    );
  }

  const embedUrl = resolveVideoEmbedUrl(activeLesson.videoUrl);

  return (
    <div className="space-y-4">
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-black">
        {embedUrl ? (
          <iframe
            key={activeLesson.id}
            src={embedUrl}
            title={activeLesson.title || "Video Pembelajaran"}
            className="aspect-video w-full border-0"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <video
            key={activeLesson.id}
            controls
            controlsList="nodownload"
            disablePictureInPicture
            onContextMenu={(e) => e.preventDefault()}
            preload="metadata"
            className="aspect-video w-full"
            src={activeLesson.videoUrl || fallbackVideoSrc}
          />
        )}
      </div>

      {/* Bar Aksi & Navigasi Utama (Tepat di Bawah Video) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-sky-100 bg-[#f4f9ff] px-4 py-3">
        <div className="min-w-0">
          {prevLesson && (
            <button
              type="button"
              onClick={() => onSelectLesson(activeStage, prevLesson)}
              className="inline-flex min-h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-[#105fbe] transition hover:border-[#105fbe] hover:bg-sky-50 sm:text-sm"
            >
              Previous
            </button>
          )}
        </div>

        <div>
          {isCurrentLessonCompleted && (
            <span className="inline-flex min-h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-emerald-100 px-3.5 text-xs font-extrabold text-emerald-800">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Materi selesai
            </span>
          )}
        </div>

        <div>
          {!isCurrentLessonCompleted ? (
            <button
              type="button"
              onClick={() => onCompleteLesson(activeLesson.id)}
              disabled={completingLessonId === activeLesson.id}
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-emerald-600 px-5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-700 disabled:opacity-60 sm:text-sm"
            >
              {completingLessonId === activeLesson.id ? (
                <LoaderCircle className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              Tandai Sudah Selesai
            </button>
          ) : nextLesson ? (
            <button
              type="button"
              onClick={() => onSelectLesson(activeStage, nextLesson)}
              className="inline-flex min-h-10 shrink-0 items-center justify-center whitespace-nowrap rounded-xl bg-[#105fbe] px-5 text-xs font-bold text-white shadow-2xs transition hover:bg-[#0b4f9c] sm:text-sm"
            >
              Next
            </button>
          ) : isStageQuizUnlocked ? (
            <button
              type="button"
              onClick={() => onSelectQuiz(activeStage)}
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#105fbe] px-5 text-xs font-bold text-white shadow-2xs transition hover:bg-[#0b4f9c] sm:text-sm"
            >
              <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
              Kerjakan Quiz
            </button>
          ) : !hasStageQuiz && allStageLessonsCompleted && !isStageCompleted && onMarkStageComplete ? (
            <button
              type="button"
              onClick={onMarkStageComplete}
              disabled={stageCompleting}
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-emerald-600 px-5 text-xs font-bold text-white shadow-2xs transition hover:bg-emerald-700 disabled:opacity-60 sm:text-sm"
            >
              {stageCompleting ? (
                <LoaderCircle className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
              ) : (
                <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              )}
              Selesaikan Topik
            </button>
          ) : null}
        </div>
      </div>

      {/* Card Tab: Ringkasan Materi & Diskusi */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <button
            type="button"
            onClick={() => onChangeLessonTab("summary")}
            className={`rounded-xl px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
              lessonTab === "summary"
                ? "border-b-2 border-[#105fbe] bg-sky-50 text-[#105fbe]"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Ringkasan Materi
          </button>
          <button
            type="button"
            onClick={() => onChangeLessonTab("discussion")}
            className={`rounded-xl px-4 py-2 text-xs font-extrabold transition sm:text-sm ${
              lessonTab === "discussion"
                ? "border-b-2 border-[#105fbe] bg-sky-50 text-[#105fbe]"
                : "text-slate-600 hover:bg-slate-50"
            }`}
          >
            Diskusi
          </button>
        </div>

        {lessonTab === "summary" ? (
          <div className="mt-4">
            <div className="rounded-2xl bg-slate-50/80 p-4">
              <h3 className="text-sm font-extrabold text-public-navy sm:text-base">
                Ringkasan Materi
              </h3>
              <p className="mt-1.5 whitespace-pre-wrap text-xs leading-6 text-slate-600 sm:text-sm">
                {activeLesson.summary ||
                  activeLesson.description ||
                  "Pelajari materi pembelajaran pada video di atas secara saksama, lalu tekan Tandai Sudah Selesai untuk mencatat progres dan membuka materi berikutnya."}
              </p>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            <LessonDiscussionPanel
              programId={programId}
              lessonId={activeLesson.id}
              lessonTitle={activeLesson.title}
            />
          </div>
        )}
      </div>
    </div>
  );
}
