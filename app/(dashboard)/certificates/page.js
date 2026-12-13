import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { isProgramCertificateSchemaUnavailable, listOwnedProgramCertificates } from "@/lib/programs/certificate-service";
import ProgramCertificateAccess from "@/components/elearning/program-certificate-access";

export default async function CertificatesPage({ searchParams }) {
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect("/certificates", await searchParams));
  if (auth.user.role !== "USER") redirect(auth.user.role === "ADMIN" ? "/admin" : "/mentor");
  let certificates = [];
  let loadError = false;
  let errorMessage = "Sertifikat belum dapat dimuat.";
  try { certificates = await listOwnedProgramCertificates(auth.user.userId); }
  catch (error) {
    console.error("[certificates.page] failed", error?.code || error?.name || "Error");
    loadError = true;
    if (isProgramCertificateSchemaUnavailable(error)) errorMessage = error.message;
  }
  return <main className="bk-page"><div className="bk-container max-w-4xl py-8 sm:py-12">
    <h1 className="text-3xl font-extrabold text-ink">Sertifikat Program</h1>
    <p className="mt-3 text-sm leading-6 text-body">Sertifikat yang telah diterbitkan untuk akun ini dapat dibuka dan diunduh kembali.</p>
    {loadError && <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900">{errorMessage}</p>}
    {!loadError && certificates.length === 0 && <p className="mt-6 rounded-xl border border-slate-200 bg-white p-5 text-sm leading-6 text-body">Belum ada sertifikat Program yang diterbitkan. Progress dan klaim sertifikat menunggu validator LessonProgress/K-41 yang disetujui.</p>}
    {certificates.length > 0 && <ul className="mt-6 space-y-4">{certificates.map((certificate, index) => <li key={`${certificate.program_id}-${certificate.certificate_code}-${index}`} className="rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="font-bold text-ink">{certificate.program_name}</h2>
      <p className="mt-1 text-sm text-body">{certificate.recipient_name} · {certificate.certificate_code}</p>
      <ProgramCertificateAccess programId={Number(certificate.program_id)} />
    </li>)}</ul>}
  </div></main>;
}
