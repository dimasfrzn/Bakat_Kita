"use client";

import Link from "next/link";
import { Award } from "lucide-react";

export default function WorkspaceProgressCard({
  progressPct,
  completedCount,
  totalMaterials,
  hasProject,
  allLearningCompleted,
  projectApproved,
  projectStatus,
  hasCompletionCertificate,
  hasAchievementCertificate,
}) {
  return (
    <div className="rounded-3xl border border-sky-200/80 bg-white p-5 shadow-[0_10px_30px_rgba(16,43,85,.06)]">
      <div className="flex items-center justify-between text-xs font-bold text-public-navy">
        <span>Progres Program</span>
        <span>
          {progressPct}% ({completedCount}/{totalMaterials} materi)
        </span>
      </div>
      <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            progressPct >= 100 ? "bg-emerald-600" : "bg-[#105fbe]"
          }`}
          style={{ width: `${progressPct}%` }}
        />
      </div>
      {hasProject && (
        <div className="mt-2.5 flex items-center justify-between text-[11px]">
          <span className="font-semibold text-slate-500">Final Project:</span>
          <span
            className={`font-extrabold ${
              projectApproved ? "text-emerald-700" : "text-slate-700"
            }`}
          >
            {!allLearningCompleted
              ? "Terkunci"
              : projectApproved
                ? "Approved"
                : projectStatus === "IN_REVIEW"
                  ? "Sedang Direview"
                  : projectStatus === "SUBMITTED"
                    ? "Menunggu Review"
                    : projectStatus === "REVISION_NEEDED"
                      ? "Perlu Revisi"
                      : "Terbuka"}
          </span>
        </div>
      )}
      {(allLearningCompleted || hasCompletionCertificate || hasAchievementCertificate) && (
        <Link
          href="/achievements"
          className="mt-3 inline-flex min-h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-xs font-bold text-white hover:bg-emerald-700"
        >
          <Award className="h-4 w-4" aria-hidden="true" />
          Lihat Sertifikat Saya
        </Link>
      )}
    </div>
  );
}
