"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Award,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  LoaderCircle,
  Lock,
  RotateCcw,
  ShieldCheck,
  Star,
  Trophy,
} from "lucide-react";

function formatDateWib(iso) {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(d);
}

function getProjectStatusBadge(status) {
  if (status === "APPROVED") return { label: "Approved Mentor", cls: "bg-emerald-100 text-emerald-800" };
  if (status === "SUBMITTED") return { label: "Menunggu Review Mentor", cls: "bg-amber-100 text-amber-800" };
  if (status === "IN_REVIEW") return { label: "Menunggu Persetujuan Mentor", cls: "bg-sky-100 text-[#105fbe]" };
  if (status === "REVISION_NEEDED") return { label: "Perlu Revisi", cls: "bg-rose-100 text-rose-800" };
  if (status === "LOCKED") return { label: "Terkunci", cls: "bg-slate-200 text-slate-600" };
  return { label: "Belum Dikumpulkan", cls: "bg-sky-100 text-sky-800" };
}

export default function LearnerAchievementsView({
  certificates = [],
  programs = [],
}) {
  const router = useRouter();
  const [claimTarget, setClaimTarget] = useState(null); // { programId, programName, certificateType, hasReviewed }
  const [recipientName, setRecipientName] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [claimError, setClaimError] = useState("");
  const [claimSuccess, setClaimSuccess] = useState("");

  function openClaimModal(item) {
    setClaimError("");
    setClaimSuccess("");
    setClaimTarget(item);
  }

  async function handleClaimSubmit(e) {
    e.preventDefault();
    if (!claimTarget || submitting) return;
    setClaimError("");
    setSubmitting(true);

    try {
      const body = {
        certificateType: claimTarget.certificateType,
        recipientName: recipientName.trim(),
      };
      if (!claimTarget.hasReviewed) {
        body.rating = rating;
        body.comment = comment.trim();
      }
      const res = await fetch(`/api/programs/${claimTarget.programId}/claim-certificate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(body),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setClaimError(json?.message || "Sertifikat belum dapat diklaim saat ini.");
        return;
      }

      const label =
        claimTarget.certificateType === "ACHIEVEMENT"
          ? "Certificate of Achievement"
          : "Certificate of Completion";
      setClaimSuccess(`${label} untuk ${claimTarget.programName} berhasil diterbitkan.`);
      setClaimTarget(null);
      setComment("");
      router.refresh();
    } catch {
      setClaimError("Terjadi gangguan jaringan saat memproses klaim sertifikat.");
    } finally {
      setSubmitting(false);
    }
  }

  const claimableList = programs.flatMap((program) => {
    const items = [];
    if (program.canClaimCompletion) {
      items.push({
        key: `${program.programId}-COMPLETION`,
        programId: program.programId,
        programSlug: program.programSlug,
        programName: program.programName,
        certificateType: "COMPLETION",
        label: "Certificate of Completion",
        hasReviewed: Boolean(program.hasReviewed),
        note: program.hasReviewed
          ? "Materi & kuis selesai 100%. Ulasan Anda sudah tersimpan, siap diterbitkan."
          : "Materi & kuis selesai 100%. Beri rating dan ulasan singkat untuk menerbitkan.",
      });
    }
    if (program.canClaimAchievement) {
      items.push({
        key: `${program.programId}-ACHIEVEMENT`,
        programId: program.programId,
        programSlug: program.programSlug,
        programName: program.programName,
        certificateType: "ACHIEVEMENT",
        label: "Certificate of Achievement",
        hasReviewed: Boolean(program.hasReviewed),
        bestScore: program.bestScore,
        note: program.hasReviewed
          ? "Final Project disetujui Mentor. Ulasan Anda sudah tersimpan, siap diterbitkan."
          : "Final Project disetujui Mentor. Beri rating dan ulasan singkat untuk menerbitkan.",
      });
    }
    return items;
  });

  const completionCount = certificates.filter((c) => (c.certificate_type || "COMPLETION") === "COMPLETION").length;
  const achievementCount = certificates.filter((c) => c.certificate_type === "ACHIEVEMENT").length;

  return (
    <main className="min-h-[calc(100vh-68px)] bg-[var(--bk-secondary)] px-4 py-5 sm:px-6 sm:py-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <section className="rounded-3xl border border-sky-100 bg-gradient-to-r from-[#eef6ff] via-[#f5faff] to-white p-5 shadow-[0_10px_30px_rgba(16,43,85,.05)] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
              <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
              Achievements &amp; Sertifikat
            </span>
            <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-public-navy">
              Koleksi Sertifikat Saya
            </h1>
            <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-600 sm:text-sm">
              Pusat klaim dan pengelolaan dua sertifikat resmi BakatKita: <strong>Certificate of Completion</strong> (setelah materi &amp; kuis 100%) dan <strong>Certificate of Achievement</strong> (setelah Final Project disetujui Mentor).
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 sm:flex">
            <div className="rounded-2xl border border-sky-100 bg-white px-4 py-3 text-center shadow-2xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Completion</p>
              <p className="mt-0.5 text-2xl font-extrabold text-[#105fbe]">{completionCount}</p>
            </div>
            <div className="rounded-2xl border border-amber-200 bg-white px-4 py-3 text-center shadow-2xs">
              <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Achievement</p>
              <p className="mt-0.5 text-2xl font-extrabold text-amber-700">{achievementCount}</p>
            </div>
          </div>
        </div>
      </section>

      {claimSuccess && (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-900 sm:text-sm"
        >
          {claimSuccess}
        </div>
      )}

      {claimableList.length > 0 && (
        <section className="rounded-2xl border border-emerald-200 bg-emerald-50/75 p-5">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-emerald-700" aria-hidden="true" />
            <h2 className="text-sm font-extrabold text-emerald-950 sm:text-base">
              Sertifikat Siap Diklaim ({claimableList.length})
            </h2>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {claimableList.map((item) => (
              <div
                key={item.key}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-white p-4"
              >
                <div className="min-w-0 flex-1">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                      item.certificateType === "ACHIEVEMENT"
                        ? "bg-amber-100 text-amber-800"
                        : "bg-sky-100 text-[#105fbe]"
                    }`}
                  >
                    {item.label}
                  </span>
                  <p className="mt-1 text-sm font-extrabold text-public-navy">{item.programName}</p>
                  <p className="mt-0.5 text-xs text-slate-600">{item.note}</p>
                  {item.bestScore != null && (
                    <p className="mt-0.5 text-xs font-bold text-emerald-700">
                      Skor Final Project: {item.bestScore}/100
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => openClaimModal(item)}
                  className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 text-xs font-bold text-white transition hover:bg-emerald-800"
                >
                  <Award className="h-3.5 w-3.5" aria-hidden="true" />
                  Klaim Sertifikat
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {certificates.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-extrabold text-public-navy">Sertifikat Resmi Terbit ({certificates.length})</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {certificates.map((cert) => {
              const isAchievement = cert.certificate_type === "ACHIEVEMENT";
              const typeParam = isAchievement ? "ACHIEVEMENT" : "COMPLETION";
              return (
                <article
                  key={`${cert.certificate_code}-${typeParam}`}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(16,43,85,.05)] transition hover:border-sky-300"
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-extrabold ${
                          isAchievement ? "bg-amber-100 text-amber-800" : "bg-sky-100 text-[#105fbe]"
                        }`}
                      >
                        {isAchievement ? <Trophy className="h-3.5 w-3.5" aria-hidden="true" /> : <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
                        {isAchievement ? "Certificate of Achievement" : "Certificate of Completion"}
                      </span>
                      <span className="break-all font-mono text-xs font-bold text-slate-500">
                        {cert.certificate_code}
                      </span>
                    </div>

                    <h3 className="mt-3 text-lg font-extrabold text-public-navy">
                      {cert.program_name}
                    </h3>
                    {isAchievement && cert.project_title && (
                      <p className="mt-1 text-xs font-bold text-amber-800">
                        Final Project: {cert.project_title}
                        {cert.final_score !== null && cert.final_score !== undefined ? ` · Skor ${Number(cert.final_score)}/100` : ""}
                      </p>
                    )}
                    <p className="mt-1 text-xs text-slate-600">
                      Diberikan kepada <strong className="text-public-navy">{cert.recipient_name}</strong>
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500">
                      Diterbitkan pada {formatDateWib(cert.issued_at)}
                    </p>
                  </div>

                  <div className="mt-5 grid gap-2.5 border-t border-slate-100 pt-4 sm:grid-cols-2">
                    <a
                      href={`/api/programs/${cert.program_id}/certificate/pdf?type=${typeParam}`}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-[#105fbe] px-4 text-xs font-bold text-white transition hover:bg-[#0b4f9c]"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Unduh PDF
                    </a>
                    <Link
                      href={`/certificates/verify/${encodeURIComponent(cert.public_verification_token)}`}
                      className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 text-xs font-bold text-public-navy transition hover:border-[#105fbe] hover:text-[#105fbe]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                      Verifikasi Publik
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {programs.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-base font-extrabold text-public-navy">Status Sertifikat per Program</h2>
          <div className="grid gap-3 md:grid-cols-2">
            {programs.map((program) => {
              const projectBadge = getProjectStatusBadge(program.projectStatus);
              return (
                <div key={program.programId} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-public-navy">{program.programName}</h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                      Materi {program.progressPercent}% ({program.completedLessons}/{program.totalLessons})
                    </span>
                  </div>

                  <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                      <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Completion</p>
                      {program.completionCertificate ? (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Sudah Diterbitkan
                        </p>
                      ) : program.completionRevoked ? (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-rose-700">
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Dicabut (REVOKED)
                        </p>
                      ) : program.canClaimCompletion ? (
                        <button
                          type="button"
                          onClick={() =>
                            openClaimModal({
                              programId: program.programId,
                              programSlug: program.programSlug,
                              programName: program.programName,
                              certificateType: "COMPLETION",
                              hasReviewed: Boolean(program.hasReviewed),
                            })
                          }
                          className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#105fbe] underline"
                        >
                          <Award className="h-3.5 w-3.5" aria-hidden="true" /> Klaim Sertifikat
                        </button>
                      ) : (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                          <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Selesaikan materi 100%
                        </p>
                      )}
                    </div>

                    <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3">
                      <div className="flex flex-wrap items-center justify-between gap-1">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Achievement</p>
                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${projectBadge.cls}`}>
                          {projectBadge.label}
                        </span>
                      </div>
                      {program.achievementCertificate ? (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> Sudah Diterbitkan
                        </p>
                      ) : program.achievementRevoked ? (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-rose-700">
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Dicabut (REVOKED)
                        </p>
                      ) : program.canClaimAchievement ? (
                        <button
                          type="button"
                          onClick={() =>
                            openClaimModal({
                              programId: program.programId,
                              programSlug: program.programSlug,
                              programName: program.programName,
                              certificateType: "ACHIEVEMENT",
                              hasReviewed: Boolean(program.hasReviewed),
                            })
                          }
                          className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-amber-700 underline"
                        >
                          <Award className="h-3.5 w-3.5" aria-hidden="true" /> Klaim Sertifikat
                        </button>
                      ) : program.projectStatus === "LOCKED" ? (
                        <p className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Terkunci hingga materi 100%
                        </p>
                      ) : program.projectStatus === "REVISION_NEEDED" ? (
                        <Link
                          href={`/submissions?program=${encodeURIComponent(program.programSlug)}`}
                          className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-rose-700 underline"
                        >
                          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> Perbaiki Revisi Project
                        </Link>
                      ) : (
                        <Link
                          href={`/submissions?program=${encodeURIComponent(program.programSlug)}`}
                          className="mt-1 inline-flex items-center gap-1 text-xs font-bold text-[#105fbe] underline"
                        >
                          Buka Final Project
                        </Link>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ) : certificates.length === 0 ? (
        <section className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-2xs">
          <Award className="mx-auto h-12 w-12 text-sky-400" aria-hidden="true" />
          <h2 className="mt-3 text-lg font-extrabold text-public-navy">
            Belum Ada Sertifikat yang Terkumpul
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-xs leading-5 text-slate-600 sm:text-sm">
            Selesaikan materi program untuk meraih Certificate of Completion, dan luluskan Final Project bersama Mentor untuk Certificate of Achievement.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2.5">
            <Link
              href="/roadmap"
              className="inline-flex h-10 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-xs font-bold text-white hover:bg-[#0b4f9c]"
            >
              Lihat Learning Roadmap
            </Link>
          </div>
        </section>
      ) : null}

      {/* Modal Klaim Sertifikat Terpusat */}
      {claimTarget && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="achievements-claim-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl">
            <h3 id="achievements-claim-title" className="text-lg font-extrabold text-public-navy">
              {claimTarget.certificateType === "ACHIEVEMENT"
                ? "Klaim Certificate of Achievement"
                : "Klaim Certificate of Completion"}
            </h3>
            <p className="mt-1 text-xs text-slate-600 sm:text-sm">
              {claimTarget.programName} ·{" "}
              {claimTarget.hasReviewed
                ? "Ulasan Anda untuk program ini sudah tersimpan. Masukkan nama lengkap pada sertifikat."
                : "Rating dan ulasan Anda disimpan satu kali sebagai syarat penerbitan sertifikat program ini."}
            </p>

            <form onSubmit={handleClaimSubmit} className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="ach-recipient-name"
                  className="block text-xs font-bold text-public-navy"
                >
                  Nama Lengkap di Sertifikat
                </label>
                <input
                  id="ach-recipient-name"
                  type="text"
                  required
                  minLength={2}
                  maxLength={120}
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 px-3.5 text-sm text-public-navy outline-none focus:border-[#105fbe]"
                />
              </div>

              {!claimTarget.hasReviewed && (
                <>
                  <div>
                    <span className="block text-xs font-bold text-public-navy">Rating Program</span>
                    <div className="mt-1.5 flex items-center gap-1.5">
                      {[1, 2, 3, 4, 5].map((value) => (
                        <button
                          key={value}
                          type="button"
                          onClick={() => setRating(value)}
                          aria-label={`Beri rating ${value} bintang`}
                          className={`flex h-9 w-9 items-center justify-center rounded-lg border transition ${
                            value <= rating
                              ? "border-amber-300 bg-amber-50 text-amber-500"
                              : "border-slate-200 bg-white text-slate-300"
                          }`}
                        >
                          <Star className="h-4 w-4 fill-current" aria-hidden="true" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="ach-review-comment"
                      className="block text-xs font-bold text-public-navy"
                    >
                      Ulasan Program
                    </label>
                    <textarea
                      id="ach-review-comment"
                      required
                      rows={3}
                      minLength={5}
                      maxLength={800}
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Bagikan pengalaman belajar Anda setelah menyelesaikan program ini..."
                      className="mt-1.5 w-full rounded-xl border border-slate-200 p-3 text-sm text-public-navy outline-none focus:border-[#105fbe]"
                    />
                  </div>
                </>
              )}

              {claimError && (
                <p role="alert" className="text-xs font-semibold text-rose-700">
                  {claimError}
                </p>
              )}

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setClaimTarget(null)}
                  className="inline-flex min-h-10 items-center rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white hover:bg-[#0b4f9c] disabled:opacity-60"
                >
                  {submitting && <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  {submitting
                    ? "Memproses..."
                    : claimTarget.hasReviewed
                      ? "Terbitkan Sertifikat"
                      : "Kirim Ulasan & Terbitkan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      </div>
    </main>
  );
}
