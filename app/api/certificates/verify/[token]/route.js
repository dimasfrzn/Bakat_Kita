import { NextResponse } from "next/server";
import { getPublicCertificateVerification, isProgramCertificateSchemaUnavailable } from "@/lib/programs/certificate-service";

export async function GET(_request, { params }) {
  const { token } = await params;
  if (typeof token !== "string" || !/^[A-F0-9]{64}$/.test(token)) {
    return NextResponse.json({ success: false, message: "Sertifikat tidak ditemukan." }, { status: 404, headers: { "Cache-Control": "public, max-age=300" } });
  }
  try {
    const certificate = await getPublicCertificateVerification(token);
    if (!certificate) return NextResponse.json({ success: false, message: "Sertifikat tidak ditemukan atau tidak aktif." }, { status: 404, headers: { "Cache-Control": "public, max-age=300" } });
    return NextResponse.json({ success: true, data: {
      recipientName: certificate.recipient_name,
      programName: certificate.program_name,
      certificateNumber: certificate.certificate_code,
      certificateType: certificate.certificate_type || "COMPLETION",
      projectTitle: certificate.project_title || null,
      finalScore:
        certificate.final_score !== null && certificate.final_score !== undefined
          ? Number(certificate.final_score)
          : null,
      issuedAt: certificate.issued_at,
      status: certificate.status,
    } }, { headers: { "Cache-Control": "public, max-age=300" } });
  } catch (error) {
    console.error("[certificates.verify] failed", error?.code || error?.name || "Error");
    return NextResponse.json({ success: false, message: isProgramCertificateSchemaUnavailable(error) ? error.message : "Verifikasi sertifikat belum tersedia." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
