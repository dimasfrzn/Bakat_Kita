"use client";

import { useEffect, useState } from "react";
import ProgramCertificateAccess from "@/components/elearning/program-certificate-access";

function DisabledCertificateAction({ message }) {
  return <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
    <p className="text-sm font-bold text-public-navy">Sertifikat belum dapat diklaim</p>
    <p className="mt-1 text-sm leading-6 text-slate-600">{message}</p>
    <button type="button" disabled aria-disabled="true" className="mt-3 min-h-10 cursor-not-allowed rounded-lg border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-500">Klaim Sertifikat</button>
  </div>;
}

export default function ProgramProgressStatus({ programId, isAuthenticated, isRoleAllowed }) {
  const [data, setData] = useState(null);
  const [state, setState] = useState(isAuthenticated && isRoleAllowed ? "loading" : "ready");

  useEffect(() => {
    if (!isAuthenticated || !isRoleAllowed) return undefined;
    const controller = new AbortController();
    fetch(`/api/programs/${programId}/progress`, { cache: "no-store", credentials: "same-origin", signal: controller.signal })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (!response.ok || !payload?.success) throw new Error("Progress belum dapat dimuat.");
        setData(payload.data);
        setState("ready");
      })
      .catch((error) => { if (error.name !== "AbortError") setState("error"); });
    return () => controller.abort();
  }, [isAuthenticated, isRoleAllowed, programId]);

  if (state === "loading") return <p role="status" className="text-sm text-slate-600">Memuat status enrollment...</p>;
  if (state === "error") return <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">Status enrollment atau progress belum dapat dimuat.</p>;
  if (!isAuthenticated) return <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(230px,.72fr)] md:items-center">
    <div>
      <p className="inline-flex rounded-full bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-700">Belum terdaftar</p>
      <p className="mt-3 text-sm leading-6 text-slate-600">Progress belum dimulai. Status ini bukan nilai progress; kunjungan ke halaman tidak membuat enrollment.</p>
    </div>
    <DisabledCertificateAction message="Selesaikan program melalui enrollment yang sah dan tunggu validasi completion sebelum sertifikat dapat diklaim." />
  </div>;
  if (!isRoleAllowed) return <p role="status" className="rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">Status belajar pribadi hanya tersedia untuk akun peserta.</p>;

  if (!data?.enrolled) return <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(230px,.72fr)] md:items-center">
    <div>
      <p className="inline-flex rounded-full bg-slate-100 px-3 py-1.5 text-sm font-bold text-slate-700">Belum terdaftar</p>
      <p className="mt-3 text-sm leading-6 text-slate-600">Progress belum tersedia untuk akun ini. Pendaftaran tidak dibuat hanya dengan membuka halaman.</p>
    </div>
    <DisabledCertificateAction message="Sertifikat hanya tersedia setelah enrollment dan seluruh bukti completion tervalidasi." />
  </div>;

  const status = data.enrollmentStatus;
  const statusLabel = status === "ACTIVE" ? "Terdaftar" : status === "COMPLETED" ? "Selesai · menunggu verifikasi" : "Enrollment diarsipkan";
  return <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(230px,.72fr)] md:items-start">
    <div>
      <p className="inline-flex rounded-full bg-sky-50 px-3 py-1.5 text-sm font-bold text-public-royal">{statusLabel}</p>
      <p className="mt-3 text-sm leading-6 text-slate-700">Status enrollment: <strong>{status}</strong></p>
      {!data.progressAvailable && <p className="mt-2 text-sm leading-6 text-slate-600">Progress belum ditampilkan karena validator LessonProgress, K-14, dan K-41 belum tersedia. Membuka halaman atau materi tidak dihitung sebagai penyelesaian.</p>}
      {status === "ACTIVE" && <p className="mt-2 text-sm leading-6 text-slate-600">Akses belajar Program belum tersedia pada jalur yang dapat memverifikasi enrollment ini.</p>}
      {status === "COMPLETED" && <p className="mt-2 text-sm leading-6 text-amber-900">Klaim sertifikat tetap ditahan sampai completion diverifikasi dari bukti yang disetujui.</p>}
      {status === "ARCHIVED" && <p className="mt-2 text-sm leading-6 text-slate-600">Enrollment arsip tidak memberikan akses materi.</p>}
    </div>
    <div className="space-y-3">
      {status === "ACTIVE" && <DisabledCertificateAction message="Klaim sertifikat belum tersedia sebelum completion divalidasi oleh aturan yang disetujui." />}
      {status === "COMPLETED" && <DisabledCertificateAction message="Validator completion yang disetujui belum tersedia." />}
      {status === "ARCHIVED" && <DisabledCertificateAction message="Enrollment arsip tidak memenuhi syarat akses belajar atau klaim sertifikat." />}
      {status !== "ARCHIVED" && <ProgramCertificateAccess programId={programId} />}
    </div>
  </div>;
}
