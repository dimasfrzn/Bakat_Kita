import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { getOwnedProgramCertificate, isProgramCertificateSchemaUnavailable } from "@/lib/programs/certificate-service";

export async function GET(request, { params }) {
  const auth = await requireUser();
  if (!auth.user) return NextResponse.json(auth.error, { status: auth.status, headers: { "Cache-Control": "private, no-store" } });
  if (auth.user.role !== "USER") return NextResponse.json({ success: false, message: "Sertifikat hanya tersedia untuk akun peserta." }, { status: 403, headers: { "Cache-Control": "private, no-store" } });
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(String(id)) || !Number.isSafeInteger(Number(id))) return NextResponse.json({ success: false, message: "Program tidak valid." }, { status: 400 });
  const typeParam = new URL(request.url).searchParams.get("type");
  const certType = typeParam === "ACHIEVEMENT" || typeParam === "COMPLETION" ? typeParam : null;
  try {
    const certificate = await getOwnedProgramCertificate(auth.user.userId, Number(id), certType);
    if (!certificate) return NextResponse.json({ success: false, message: "Sertifikat belum tersedia." }, { status: 404, headers: { "Cache-Control": "private, no-store" } });
    return NextResponse.json({ success: true, data: {
      certificateType: certificate.certificate_type || "COMPLETION",
      recipientName: certificate.recipient_name,
      programName: certificate.program_name,
      projectTitle: certificate.project_title || null,
      finalScore: certificate.final_score ?? null,
      certificateNumber: certificate.certificate_code,
      issuedAt: certificate.issued_at,
      verificationToken: certificate.public_verification_token,
    } }, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    console.error("[programs.certificate-read] failed", error?.code || error?.name || "Error");
    return NextResponse.json({ success: false, code: isProgramCertificateSchemaUnavailable(error) ? error.code : "CERTIFICATE_UNAVAILABLE", message: isProgramCertificateSchemaUnavailable(error) ? error.message : "Sertifikat belum dapat dimuat." }, { status: isProgramCertificateSchemaUnavailable(error) ? 503 : 500, headers: { "Cache-Control": "private, no-store" } });
  }
}
