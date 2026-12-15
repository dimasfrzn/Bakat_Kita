const MULTIPART_OVERHEAD_BYTES = 512 * 1024; // 512 KB allowance for multipart boundaries & fields

export function validateContentLengthHeader(request, maxFileBytes) {
  const raw = request?.headers?.get?.("content-length");
  if (!raw) return { ok: true };
  const parsed = Number(raw);
  if (!Number.isFinite(parsed) || parsed < 0) {
    return { ok: false, status: 400, message: "Header ukuran unggahan tidak valid." };
  }
  if (parsed > maxFileBytes + MULTIPART_OVERHEAD_BYTES) {
    const maxMb = Math.round(maxFileBytes / (1024 * 1024));
    return {
      ok: false,
      status: 413,
      message: `Ukuran unggahan melebihi batas maksimal ${maxMb} MB.`,
    };
  }
  return { ok: true };
}

/**
 * Reads a multipart/form-data request with a hard byte cap BEFORE parsing formData,
 * protecting against chunked/streaming requests that omit Content-Length.
 */
export async function parseBoundedFormData(
  request,
  maxFileBytes,
  invalidFormatMessage = "Format unggahan tidak valid."
) {
  const lengthCheck = validateContentLengthHeader(request, maxFileBytes);
  if (!lengthCheck.ok) {
    return lengthCheck;
  }

  const contentType = request?.headers?.get?.("content-type") || "";
  if (!contentType.toLowerCase().includes("multipart/form-data")) {
    return { ok: false, status: 400, message: invalidFormatMessage };
  }

  const maxBodyBytes = maxFileBytes + MULTIPART_OVERHEAD_BYTES;
  const maxMb = Math.round(maxFileBytes / (1024 * 1024));

  if (!request.body || typeof request.body.getReader !== "function") {
    try {
      const formData = await request.formData();
      return { ok: true, formData };
    } catch {
      return { ok: false, status: 400, message: invalidFormatMessage };
    }
  }

  const reader = request.body.getReader();
  const chunks = [];
  let totalBytes = 0;

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (!value) continue;
      totalBytes += value.byteLength;
      if (totalBytes > maxBodyBytes) {
        await reader.cancel("PAYLOAD_TOO_LARGE").catch(() => {});
        return {
          ok: false,
          status: 413,
          message: `Ukuran unggahan melebihi batas maksimal ${maxMb} MB.`,
        };
      }
      chunks.push(value);
    }
  } catch {
    await reader.cancel("STREAM_READ_ERROR").catch(() => {});
    return { ok: false, status: 400, message: invalidFormatMessage };
  }

  if (totalBytes === 0) {
    return { ok: false, status: 400, message: invalidFormatMessage };
  }

  try {
    const boundedBuffer = Buffer.concat(chunks, totalBytes);
    const formData = await new Response(boundedBuffer, {
      headers: { "content-type": contentType },
    }).formData();
    return { ok: true, formData };
  } catch {
    return { ok: false, status: 400, message: invalidFormatMessage };
  }
}

export function validateUploadFileMetadata(
  file,
  {
    maxBytes,
    allowedExtensions = [],
    allowedMimeTypes = [],
    emptyMessage = "File wajib dipilih dan tidak boleh kosong.",
    tooLargeMessage,
    invalidTypeMessage = "Format file tidak didukung.",
  }
) {
  if (!file || typeof file.arrayBuffer !== "function") {
    return { ok: false, status: 400, message: emptyMessage };
  }

  const size = Number(file.size);
  if (!Number.isFinite(size) || size <= 0) {
    return { ok: false, status: 400, message: emptyMessage };
  }

  if (size > maxBytes) {
    const maxMb = Math.round(maxBytes / (1024 * 1024));
    return {
      ok: false,
      status: 400,
      message: tooLargeMessage || `Ukuran file maksimal ${maxMb} MB.`,
    };
  }

  const fileName = String(file.name || "").trim().toLowerCase();
  if (allowedExtensions.length > 0) {
    const hasAllowedExt = allowedExtensions.some((ext) => fileName.endsWith(`.${ext.toLowerCase()}`));
    if (!hasAllowedExt) {
      return { ok: false, status: 400, message: invalidTypeMessage };
    }
  }

  const mime = String(file.type || "").trim().toLowerCase();
  if (mime && allowedMimeTypes.length > 0 && !allowedMimeTypes.includes(mime)) {
    return { ok: false, status: 400, message: invalidTypeMessage };
  }

  return { ok: true };
}
