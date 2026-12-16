import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { analyzeUserCv, listUserCvReviews } from "@/lib/review-cv/cv-analyzer-service";
import { getUserCvReviewStatus } from "@/lib/review-cv/cv-subscription-service";
import {
  checkRateLimit,
  extractTrustedClientIp,
  rateLimitErrorResponse,
} from "@/lib/security/rate-limit";
import {
  parseBoundedFormData,
  validateUploadFileMetadata,
} from "@/lib/security/upload-validation";

export const maxDuration = 60;

const MAX_CV_BYTES = 5 * 1024 * 1024;

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET() {
  const auth = await requireUser();
  if (!auth.user) return respond(auth.error, auth.status);

  try {
    const [status, reviews] = await Promise.all([
      getUserCvReviewStatus(auth.user.userId),
      listUserCvReviews(auth.user.userId),
    ]);
    return respond({ success: true, data: { ...status, reviews } });
  } catch (error) {
    console.error("[review-cv.analyze.get] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Riwayat review CV belum dapat dimuat." }, 500);
  }
}

export async function POST(request) {
  const auth = await requireUser();
  if (!auth.user) return respond(auth.error, auth.status);
  if (auth.user.role !== "USER") {
    return respond({ success: false, message: "Workspace Review CV AI hanya tersedia untuk akun peserta." }, 403);
  }

  const clientIp = extractTrustedClientIp(request);
  const rate = await checkRateLimit({
    scope: "review_cv_analyze",
    identifier: `${auth.user.userId}:${clientIp}`,
    limit: 5,
    windowSeconds: 3600,
  });
  if (!rate.allowed) return rateLimitErrorResponse(rate);

  const parsedForm = await parseBoundedFormData(
    request,
    MAX_CV_BYTES,
    "Format upload CV tidak valid."
  );
  if (!parsedForm.ok) {
    return respond({ success: false, message: parsedForm.message }, parsedForm.status);
  }
  const formData = parsedForm.formData;

  const file = formData.get("file");
  const targetRole = formData.get("targetRole");

  const metaCheck = validateUploadFileMetadata(file, {
    maxBytes: MAX_CV_BYTES,
    allowedExtensions: ["pdf", "docx"],
    allowedMimeTypes: [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/octet-stream",
    ],
    emptyMessage: "File CV wajib dipilih dan tidak boleh kosong.",
    tooLargeMessage: "Ukuran file CV maksimal 5 MB.",
    invalidTypeMessage: "Format file harus PDF atau DOCX.",
  });
  if (!metaCheck.ok) {
    return respond({ success: false, message: metaCheck.message }, metaCheck.status);
  }

  try {
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await analyzeUserCv({
      userId: auth.user.userId,
      fileBuffer: buffer,
      fileName: file.name || "cv.pdf",
      targetRole: typeof targetRole === "string" ? targetRole : "",
    });
    if (!result.ok) {
      return respond({ success: false, code: result.code, message: result.message }, result.status);
    }
    const [status, reviews] = await Promise.all([
      getUserCvReviewStatus(auth.user.userId),
      listUserCvReviews(auth.user.userId),
    ]);
    return respond({ success: true, data: { review: result.review, ...status, reviews } }, 201);
  } catch (error) {
    console.error("[review-cv.analyze.post] failed", error?.code || error?.name || "Error");
    return respond(
      { success: false, message: "Analisis CV AI gagal diproses. Silakan coba lagi nanti." },
      500
    );
  }
}
