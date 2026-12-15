import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { claimProgramCertificate, isProgramCertificateSchemaUnavailable } from "@/lib/programs/certificate-service";
import { validateCertificateClaimInput } from "@/lib/programs/certificate-contract";

const response = (body, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function POST(request, { params }) {
  const auth = await requireUser();
  if (!auth.user) return response(auth.error, auth.status);
  if (auth.user.role !== "USER") return response({ success: false, message: "Klaim sertifikat hanya tersedia untuk akun peserta." }, 403);
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(String(id)) || !Number.isSafeInteger(Number(id))) return response({ success: false, message: "Program tidak valid." }, 400);
  let body;
  try { body = await request.json(); } catch { return response({ success: false, message: "Body request tidak valid." }, 400); }
  const validated = validateCertificateClaimInput(body);
  if (!validated.ok) return response({ success: false, message: validated.message }, 400);

  try {
    const result = await claimProgramCertificate({
      userId: auth.user.userId,
      programId: Number(id),
      certificateType: validated.value.certificateType,
      recipientName: validated.value.recipientName,
      rating: validated.value.rating,
      comment: validated.value.comment,
    });
    return response(result.body, result.status);
  } catch (error) {
    console.error("[programs.certificate-claim] failed", error?.code || error?.name || "Error");
    if (isProgramCertificateSchemaUnavailable(error)) return response({ success: false, code: error.code, message: error.message }, 503);
    return response({ success: false, message: "Klaim sertifikat belum dapat diproses." }, 500);
  }
}
