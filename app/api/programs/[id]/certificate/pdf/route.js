import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { getOwnedProgramCertificate, isProgramCertificateSchemaUnavailable } from "@/lib/programs/certificate-service";
import { createCertificatePdf } from "@/lib/programs/certificate-pdf";

export async function GET(request, { params }) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status, headers: { "Cache-Control": "private, no-store" } });
  if (auth.user.role !== "USER") return NextResponse.json({ success: false, message: "Sertifikat hanya tersedia untuk akun peserta." }, { status: 403 });
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(String(id)) || !Number.isSafeInteger(Number(id))) return NextResponse.json({ success: false, message: "Program tidak valid." }, { status: 400 });
  const typeParam = new URL(request.url).searchParams.get("type");
  const certType = typeParam === "ACHIEVEMENT" || typeParam === "COMPLETION" ? typeParam : null;
  try {
    const certificate = await getOwnedProgramCertificate(auth.user.userId, Number(id), certType);
    if (!certificate) return NextResponse.json({ success: false, message: "Sertifikat belum tersedia." }, { status: 404, headers: { "Cache-Control": "private, no-store" } });
    const pdf = createCertificatePdf({
      recipientName: certificate.recipient_name,
      programName: certificate.program_name,
      certificateNumber: certificate.certificate_code,
      issuedAt: certificate.issued_at,
      certificateType: certificate.certificate_type || "COMPLETION",
      projectTitle: certificate.project_title || null,
      finalScore: certificate.final_score ?? null,
    });
    const filename = `sertifikat-${String(certificate.certificate_code).replace(/[^a-zA-Z0-9_-]/g, "") || "program"}.pdf`;
    return new Response(pdf, { headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "private, no-store",
    } });
  } catch (error) {
    console.error("[programs.certificate-pdf] failed", error?.code || error?.name || "Error");
    if (isProgramCertificateSchemaUnavailable(error)) return NextResponse.json({ success: false, code: error.code, message: error.message }, { status: 503, headers: { "Cache-Control": "private, no-store" } });
    return NextResponse.json({ success: false, message: "PDF belum dapat dibuat untuk data sertifikat ini." }, { status: 422, headers: { "Cache-Control": "private, no-store" } });
  }
}
