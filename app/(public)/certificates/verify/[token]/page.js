import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getPublicCertificateVerification, isProgramCertificateSchemaUnavailable } from "@/lib/programs/certificate-service";

async function CertificateVerificationContent({ params }) {
  await connection();
  const { token } = await params;
  if (typeof token !== "string" || !/^[A-F0-9]{64}$/.test(token)) notFound();
  let certificate;
  try {
    certificate = await getPublicCertificateVerification(token);
  } catch (error) {
    console.error("[certificates.verify-page] failed", error?.code || error?.name || "Error");
    if (isProgramCertificateSchemaUnavailable(error)) {
      return (
        <main className="public-page mx-auto min-h-[60vh] max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <section className="rounded-3xl border border-amber-200 bg-white p-6 sm:p-10">
            <h1 className="text-2xl font-extrabold text-public-navy">Verifikasi sertifikat belum tersedia</h1>
            <p className="mt-3 text-sm leading-6 text-slate-700">{error.message}</p>
          </section>
        </main>
      );
    }
    notFound();
  }
  if (!certificate) notFound();
  const revoked = certificate.status === "REVOKED";
  return (
    <main className="public-page mx-auto min-h-[60vh] max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <section className={`rounded-3xl border bg-white p-6 shadow-sm sm:p-10 ${revoked ? "border-rose-200" : "border-emerald-200"}`}>
        <p className={`text-xs font-extrabold uppercase tracking-[.14em] ${revoked ? "text-rose-700" : "text-emerald-700"}`}>
          Verifikasi sertifikat
        </p>
        <h1 className="mt-3 text-3xl font-extrabold text-public-navy">
          {revoked ? "Sertifikat dicabut" : "Sertifikat terverifikasi"}
        </h1>
        <dl className="mt-7 grid gap-5 text-sm sm:grid-cols-[180px_1fr]">
          <dt className="font-semibold text-slate-600">Jenis sertifikat</dt>
          <dd className="font-bold text-[#105fbe]">
            {certificate.certificate_type === "ACHIEVEMENT"
              ? "Certificate of Achievement"
              : "Certificate of Completion"}
          </dd>
          <dt className="font-semibold text-slate-600">Nama penerima</dt>
          <dd className="font-bold text-public-navy">{certificate.recipient_name}</dd>
          <dt className="font-semibold text-slate-600">Program</dt>
          <dd className="font-bold text-public-navy">{certificate.program_name}</dd>
          {certificate.certificate_type === "ACHIEVEMENT" && certificate.project_title && (
            <>
              <dt className="font-semibold text-slate-600">Final Project</dt>
              <dd className="font-semibold text-public-navy">
                {certificate.project_title}
                {certificate.final_score !== null && certificate.final_score !== undefined
                  ? ` (Skor: ${certificate.final_score})`
                  : ""}
              </dd>
            </>
          )}
          <dt className="font-semibold text-slate-600">Nomor sertifikat</dt>
          <dd className="font-mono text-public-navy">{certificate.certificate_code}</dd>
          <dt className="font-semibold text-slate-600">Tanggal terbit</dt>
          <dd className="text-public-navy">
            {new Intl.DateTimeFormat("id-ID", { dateStyle: "long" }).format(new Date(certificate.issued_at))}
          </dd>
          <dt className="font-semibold text-slate-600">Status</dt>
          <dd className={`font-bold ${revoked ? "text-rose-700" : "text-emerald-700"}`}>{certificate.status}</dd>
        </dl>
        <p className="mt-7 text-xs leading-5 text-slate-500">
          Halaman ini menampilkan informasi sertifikat yang telah diterbitkan. Data identitas akun tidak ditampilkan.
        </p>
      </section>
    </main>
  );
}

export default function CertificateVerificationPage({ params }) {
  return (
    <Suspense
      fallback={
        <main className="public-page mx-auto min-h-[60vh] max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="rounded-3xl border border-slate-200 bg-white p-8 text-sm text-slate-600" role="status">
            Memeriksa keabsahan sertifikat...
          </div>
        </main>
      }
    >
      <CertificateVerificationContent params={params} />
    </Suspense>
  );
}
