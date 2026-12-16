import path from "node:path";
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { logAdminAudit } from "@/lib/admin/audit-service";
import {
  deleteStoredFile,
  uploadStoredFile,
} from "@/lib/storage/blob-storage";
import {
  parseBoundedFormData,
  validateUploadFileMetadata,
} from "@/lib/security/upload-validation";

const MAX_BYTES = 2 * 1024 * 1024;
const THUMB_DIR = path.join(process.cwd(), "storage", "program-thumbnails");

function detectImageSignature(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: "jpg", mimeType: "image/jpeg" };
  }
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: "png", mimeType: "image/png" };
  }
  if (
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return { ext: "webp", mimeType: "image/webp" };
  }
  return null;
}

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function POST(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const parsedForm = await parseBoundedFormData(
    request,
    MAX_BYTES,
    "Format unggahan tidak valid."
  );
  if (!parsedForm.ok) {
    return respond({ success: false, message: parsedForm.message }, parsedForm.status);
  }
  const formData = parsedForm.formData;

  const file = formData.get("file");
  const metaCheck = validateUploadFileMetadata(file, {
    maxBytes: MAX_BYTES,
    allowedExtensions: ["jpg", "jpeg", "png", "webp"],
    allowedMimeTypes: ["image/jpeg", "image/jpg", "image/png", "image/webp"],
    emptyMessage: "File gambar wajib dipilih dan tidak boleh kosong.",
    tooLargeMessage: "Ukuran gambar maksimal 2 MB.",
    invalidTypeMessage: "Format gambar harus JPG, PNG, atau WEBP yang valid.",
  });
  if (!metaCheck.ok) {
    return respond({ success: false, message: metaCheck.message }, metaCheck.status);
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  if (buffer.length === 0) {
    return respond({ success: false, message: "File gambar kosong." }, 400);
  }
  if (buffer.length > MAX_BYTES) {
    return respond({ success: false, message: "Ukuran gambar maksimal 2 MB." }, 400);
  }

  const detected = detectImageSignature(buffer);
  if (!detected) {
    return respond(
      { success: false, message: "Format gambar harus JPG, PNG, atau WEBP yang valid." },
      400
    );
  }

  const fileName = `prog-${randomUUID()}.${detected.ext}`;

  let uploaded = null;
  try {
    uploaded = await uploadStoredFile({
      namespace: "program-thumbnails",
      fileName,
      buffer,
      contentType: detected.mimeType,
      localDir: THUMB_DIR,
    });
    const url = `/api/programs/thumbnail/${fileName}`;

    await logAdminAudit({
      actorId: auth.user.userId,
      action: "ADMIN_PROGRAM_THUMBNAIL_UPLOAD",
      module: "PROGRAMS",
      targetType: "FILE",
      after: {
        fileName,
        mimeType: detected.mimeType,
        sizeBytes: buffer.length,
        url,
        storageDriver: uploaded.driver,
      },
    });

    return respond({ success: true, data: { url, mimeType: detected.mimeType } }, 201);
  } catch (error) {
    if (uploaded) {
      await deleteStoredFile({
        namespace: "program-thumbnails",
        fileName,
        url: uploaded.url,
        localDir: THUMB_DIR,
      });
    }
    console.error("[admin.learning.thumbnail] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Gambar thumbnail gagal disimpan." }, 500);
  }
}
