"use client";

import Link from "next/link";
import { CheckCircle2, LoaderCircle, LockKeyhole, TrendingUp } from "lucide-react";

export default function ProgramProgressStatus({
  programSlug,
  totalMaterials = 0,
  isAuthenticated,
  isRoleAllowed,
  progress,
  progressState = "ready",
  onOpenCheckout,
}) {
  if (!isAuthenticated) {
    return (
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-public-navy">
            Masuk untuk mulai belajar dan memantau progres
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Progres belajar, akses Final Project, dan sertifikat Anda tercatat otomatis per akun.
          </p>
        </div>
        <Link
          href={`/login?next=${encodeURIComponent(`/program-belajar/${programSlug}`)}`}
          className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white shadow-xs transition hover:bg-[#0b4f9c]"
        >
          Masuk untuk Belajar
        </Link>
      </div>
    );
  }

  if (!isRoleAllowed) {
    return (
      <p className="text-sm leading-6 text-slate-600">
        Progres pembelajaran dan sertifikat tersedia khusus untuk akun peserta (`USER`).
      </p>
    );
  }

  if (progressState === "loading") {
    return (
      <div className="flex items-center gap-3 text-sm text-slate-600">
        <LoaderCircle className="h-4 w-4 animate-spin text-public-royal" aria-hidden="true" />
        Memuat status pembelajaran dan sertifikat Anda...
      </div>
    );
  }

  if (progressState === "error") {
    return (
      <p role="status" className="text-sm leading-6 text-rose-700">
        Status progres belum dapat dimuat saat ini.
      </p>
    );
  }

  if (!progress?.enrolled) {
    return (
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-bold text-public-navy">Belum Terdaftar di Program Ini</p>
          <p className="mt-1 text-xs leading-5 text-slate-600">
            Dapatkan akses penuh materi, kuis, Final Project, dan sertifikat setelah mendaftar program
            atau berlangganan paket aktif.
          </p>
        </div>
        {typeof onOpenCheckout === "function" ? (
          <button
            type="button"
            onClick={onOpenCheckout}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white shadow-xs transition hover:bg-[#0b4f9c]"
          >
            Daftar Sekarang
          </button>
        ) : (
          <Link
            href="#kurikulum"
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white shadow-xs transition hover:bg-[#0b4f9c]"
          >
            Lihat Kurikulum
          </Link>
        )}
      </div>
    );
  }

  const percent = Number(progress.progressPercent ?? 0);
  const completedCount = Number(progress.completedCount ?? 0);
  const totalCount = Number(progress.totalCount || totalMaterials);
  const isCompleted100 = Boolean(
    progress.allLearningCompleted ?? (totalCount > 0 && completedCount >= totalCount)
  );
  const hasCompletion = Boolean(progress.hasCompletionCertificate ?? progress.hasCertificate);
  const hasAchievement = Boolean(progress.hasAchievementCertificate);
  const canClaimCompletion = Boolean(
    progress.canClaimCompletion ?? (isCompleted100 && !hasCompletion)
  );
  const canClaimAchievement = Boolean(progress.canClaimAchievement);
  const hasProject = Boolean(progress.hasProject);
  const projectStatus = progress.projectStatus || "NOT_SUBMITTED";

  const canAccessCompletionAction = hasCompletion || canClaimCompletion;
  const canAccessAchievementAction = hasAchievement || canClaimAchievement;

  let achievementStatusText = "Terkunci · Selesaikan materi & Final Project";
  if (hasAchievement) {
    achievementStatusText = "Sudah Diterbitkan";
  } else if (canClaimAchievement) {
    achievementStatusText = "Siap Diklaim";
  } else if (projectStatus === "REVISION_NEEDED") {
    achievementStatusText = "Perlu Revisi";
  } else if (projectStatus === "SUBMITTED") {
    achievementStatusText = "Menunggu Review Mentor";
  } else if (projectStatus === "IN_REVIEW") {
    achievementStatusText = "Menunggu Persetujuan Mentor";
  } else if (isCompleted100) {
    achievementStatusText = "Belum Dikumpulkan";
  }

  return (
    <div className="space-y-4">
      <div className="grid items-start gap-4 lg:grid-cols-2">
        {/* Card Kiri: Progress Program (tanpa whitespace berlebih) */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-extrabold text-public-navy">Progress Program</h3>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                isCompleted100
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-sky-100 text-[#105fbe]"
              }`}
            >
              {isCompleted100 ? (
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              {isCompleted100 ? "Selesai 100%" : "Sedang Berjalan"}
            </span>
          </div>

          <p className="mt-1.5 text-xs text-slate-600 sm:text-sm">
            {completedCount} dari {totalCount} materi telah diselesaikan.
          </p>

          <div className="mt-4 flex items-center gap-3">
            <div
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`Progres belajar ${percent}%`}
              className="h-3 flex-1 overflow-hidden rounded-full bg-slate-100"
            >
              <div
                className="h-full rounded-full bg-[#105fbe] transition-all duration-300"
                style={{ width: `${percent}%` }}
              />
            </div>
            <span className="min-w-11 text-right text-sm font-extrabold text-public-navy">
              {percent}%
            </span>
          </div>
        </div>

        {/* Card Kanan: Sertifikat Program */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs">
          <h3 className="text-base font-extrabold text-public-navy">Sertifikat Program</h3>
          <p className="mt-0.5 text-xs text-slate-600">
            Kelola dan klaim sertifikat Anda melalui halaman Achievements.
          </p>

          <div className="mt-3.5 space-y-2.5">
            {/* Baris Completion */}
            <div
              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 ${
                hasCompletion
                  ? "border-emerald-200 bg-emerald-50/70"
                  : canClaimCompletion
                  ? "border-sky-200 bg-sky-50/70"
                  : "border-slate-200/80 bg-slate-50"
              }`}
            >
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-public-navy sm:text-sm">
                  Certificate of Completion
                </p>
                <p
                  className={`text-xs font-semibold ${
                    hasCompletion
                      ? "text-emerald-700"
                      : canClaimCompletion
                      ? "text-[#105fbe]"
                      : "text-slate-500"
                  }`}
                >
                  {hasCompletion
                    ? "Sudah Diterbitkan"
                    : canClaimCompletion
                    ? "Siap Diklaim"
                    : "Terkunci · Selesaikan materi & kuis 100%"}
                </p>
              </div>

              {canAccessCompletionAction ? (
                <Link
                  href="/achievements"
                  className="inline-flex h-9 shrink-0 items-center justify-center rounded-xl bg-[#105fbe] px-3.5 text-xs font-bold text-white transition hover:bg-[#0b4f9c]"
                >
                  Lihat Sertifikat Saya
                </Link>
              ) : (
                <span className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-slate-200/70 px-2.5 text-[11px] font-bold text-slate-600">
                  <LockKeyhole className="h-3 w-3" aria-hidden="true" />
                  Terkunci
                </span>
              )}
            </div>

            {/* Baris Achievement */}
            <div
              className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 ${
                hasAchievement
                  ? "border-emerald-200 bg-emerald-50/70"
                  : canClaimAchievement
                  ? "border-amber-200 bg-amber-50/70"
                  : "border-slate-200/80 bg-slate-50"
              }`}
            >
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-public-navy sm:text-sm">
                  Certificate of Achievement
                </p>
                <p
                  className={`text-xs font-semibold ${
                    hasAchievement
                      ? "text-emerald-700"
                      : canClaimAchievement
                      ? "text-amber-800"
                      : projectStatus === "REVISION_NEEDED"
                      ? "text-rose-700"
                      : "text-slate-500"
                  }`}
                >
                  {achievementStatusText}
                </p>
              </div>

              {canAccessAchievementAction && (
                <Link
                  href="/achievements"
                  className="inline-flex h-9 shrink-0 items-center justify-center rounded-xl bg-[#105fbe] px-3.5 text-xs font-bold text-white transition hover:bg-[#0b4f9c]"
                >
                  Lihat Sertifikat Saya
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Banner Bawah: Tahap Selanjutnya Final Project (selalu bisa dibuka untuk melihat brief & rubrik jika sudah memiliki akses program) */}
      {hasProject ? (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-sky-200 bg-gradient-to-r from-[#f4f8ff] via-white to-[#f7fbff] px-5 py-4 shadow-2xs">
          <div className="min-w-0">
            <p className="text-sm font-extrabold text-public-navy sm:text-base">
              Tahap Selanjutnya: Final Project
            </p>
            <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
              {isCompleted100
                ? "Kerjakan dan kumpulkan proyek akhir untuk mendapatkan Certificate of Achievement."
                : "Lihat brief, instruksi, dan rubrik Final Project. Pengumpulan proyek terbuka setelah seluruh materi selesai 100%."}
            </p>
          </div>
          <Link
            href={`/submissions?program=${encodeURIComponent(programSlug)}`}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-xs font-bold text-white shadow-xs transition hover:bg-[#0b4f9c] sm:text-sm"
          >
            Lanjut ke Final Project
          </Link>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-2xs">
          <p className="text-xs font-medium text-slate-600 sm:text-sm">
            Lanjutkan atau tinjau kembali materi kurikulum pada daftar topik di bawah.
          </p>
          <Link
            href="#kurikulum"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-xs font-bold text-white shadow-xs transition hover:bg-[#0b4f9c] sm:text-sm"
          >
            Mulai Belajar
          </Link>
        </div>
      )}
    </div>
  );
}
