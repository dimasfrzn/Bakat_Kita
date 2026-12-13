"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

export default function ProgramCertificateAccess({ programId }) {
  const [certificate, setCertificate] = useState(null);
  const [state, setState] = useState("loading");
  const [errorMessage, setErrorMessage] = useState("Sertifikat tersimpan belum dapat diperiksa.");
  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/programs/${programId}/certificate`, { cache: "no-store", credentials: "same-origin", signal: controller.signal })
      .then(async (response) => {
        const payload = await response.json().catch(() => null);
        if (response.status === 404) { setState("none"); return; }
        if (!response.ok || !payload?.success) throw new Error(payload?.message || "Sertifikat belum dapat dimuat.");
        setCertificate(payload.data);
        setState("ready");
      })
      .catch((error) => { if (error.name !== "AbortError") { setErrorMessage(error.message || "Sertifikat belum dapat dimuat."); setState("error"); } });
    return () => controller.abort();
  }, [programId]);

  if (state === "loading" || state === "none") return null;
  if (state === "error") return <p role="status" className="mt-4 text-sm leading-6 text-slate-600">{errorMessage}</p>;
  const verifyHref = certificate.verificationToken
    ? `/certificates/verify/${encodeURIComponent(certificate.verificationToken)}`
    : null;
  function shareOnLinkedIn() {
    if (!verifyHref) return;
    const certificateUrl = new URL(verifyHref, window.location.origin).toString();
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(certificateUrl)}`, "_blank", "noopener,noreferrer");
  }

  return <section className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-4" aria-label="Sertifikat Program">
    <h2 className="font-bold text-emerald-950">Sertifikat telah diterbitkan</h2>
    <p className="mt-2 text-sm text-emerald-950">{certificate.recipientName} · {certificate.programName}</p>
    <p className="mt-1 font-mono text-xs text-emerald-900">{certificate.certificateNumber}</p>
    <div className="mt-4 flex flex-wrap gap-2">
      <a href={`/api/programs/${programId}/certificate/pdf`} className="inline-flex min-h-10 items-center rounded-lg bg-emerald-800 px-3 text-sm font-semibold text-white hover:bg-emerald-900">Download sertifikat PDF</a>
      {verifyHref && <button type="button" onClick={shareOnLinkedIn} className="inline-flex min-h-10 items-center rounded-lg border border-emerald-800 px-3 text-sm font-semibold text-emerald-950 hover:bg-emerald-100">Bagikan di LinkedIn</button>}
      {verifyHref && <Link href={verifyHref} className="inline-flex min-h-10 items-center rounded-lg px-3 text-sm font-semibold text-emerald-950 underline">Lihat verifikasi publik</Link>}
    </div>
  </section>;
}
