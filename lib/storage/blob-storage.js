import "server-only";

import fs from "node:fs/promises";
import path from "node:path";
import { del, get, put } from "@vercel/blob";

const BLOB_HOST_SUFFIX = ".blob.vercel-storage.com";

export function isBlobStorageEnabled() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN?.trim());
}

export function getBlobStoreAccess() {
  const raw = String(process.env.BLOB_STORE_ACCESS || "public")
    .trim()
    .toLowerCase();
  return raw === "private" ? "private" : "public";
}

export function isVercelBlobUrl(value) {
  if (!value || typeof value !== "string") return false;
  try {
    const parsed = new URL(value);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname.toLowerCase().endsWith(BLOB_HOST_SUFFIX)
    );
  } catch {
    return false;
  }
}

function buildBlobPathname(namespace, fileName) {
  const cleanNamespace = String(namespace || "")
    .replace(/^\/+|\/+$/g, "")
    .replace(/\.\./g, "");
  const safeName = path.basename(String(fileName || ""));
  if (!safeName || safeName === "." || safeName === "..") {
    throw new Error("Nama file penyimpanan tidak valid.");
  }
  return cleanNamespace ? `${cleanNamespace}/${safeName}` : safeName;
}

export async function uploadStoredFile({
  namespace,
  fileName,
  buffer,
  contentType = "application/octet-stream",
  localDir = null,
}) {
  const pathname = buildBlobPathname(namespace, fileName);

  if (isBlobStorageEnabled()) {
    const blob = await put(pathname, buffer, {
      access: getBlobStoreAccess(),
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType,
    });
    return {
      driver: "blob",
      pathname: blob.pathname,
      url: blob.url,
    };
  }

  if (process.env.VERCEL) {
    throw new Error(
      "BLOB_READ_WRITE_TOKEN belum dikonfigurasi untuk penyimpanan file di Vercel."
    );
  }

  if (!localDir) {
    throw new Error("Direktori penyimpanan lokal tidak ditentukan.");
  }

  const safeName = path.basename(fileName);
  const resolvedLocalDir = path.resolve(/*turbopackIgnore: true*/ localDir);
  const fullPath = path.resolve(/*turbopackIgnore: true*/ resolvedLocalDir, safeName);
  if (!fullPath.startsWith(resolvedLocalDir + path.sep)) {
    throw new Error("Path file lokal tidak aman.");
  }

  await fs.mkdir(/*turbopackIgnore: true*/ localDir, { recursive: true });
  await fs.writeFile(/*turbopackIgnore: true*/ fullPath, buffer);
  return {
    driver: "local",
    pathname,
    url: null,
  };
}

export async function readStoredFile({ namespace, fileName, localDir = null }) {
  const safeName = path.basename(String(fileName || ""));
  if (!safeName || safeName === "." || safeName === "..") {
    return null;
  }

  if (isBlobStorageEnabled()) {
    const target = isVercelBlobUrl(fileName)
      ? fileName
      : buildBlobPathname(namespace, safeName);
    try {
      const result = await get(target, { access: getBlobStoreAccess() });
      if (result && result.statusCode === 200 && result.stream) {
        const arrayBuffer = await new Response(result.stream).arrayBuffer();
        return {
          buffer: Buffer.from(arrayBuffer),
          contentType: result.blob?.contentType || null,
        };
      }
    } catch {
      // Fall through to optional local fallback for pre-migration dev files
    }
  }

  if (localDir && !process.env.VERCEL) {
    const resolvedLocalDir = path.resolve(/*turbopackIgnore: true*/ localDir);
    const fullPath = path.resolve(/*turbopackIgnore: true*/ resolvedLocalDir, safeName);
    if (!fullPath.startsWith(resolvedLocalDir + path.sep)) {
      return null;
    }
    try {
      const buffer = await fs.readFile(/*turbopackIgnore: true*/ fullPath);
      return {
        buffer,
        contentType: null,
      };
    } catch {
      return null;
    }
  }

  return null;
}

export async function deleteStoredFile({
  namespace,
  fileName = null,
  url = null,
  localDir = null,
}) {
  if (isBlobStorageEnabled()) {
    const target =
      url && isVercelBlobUrl(url)
        ? url
        : fileName
          ? buildBlobPathname(namespace, fileName)
          : null;
    if (target) {
      await del(target).catch(() => {});
    }
  }

  if (localDir && fileName && !process.env.VERCEL) {
    const safeName = path.basename(String(fileName));
    const resolvedLocalDir = path.resolve(/*turbopackIgnore: true*/ localDir);
    const fullPath = path.resolve(/*turbopackIgnore: true*/ resolvedLocalDir, safeName);
    if (fullPath.startsWith(resolvedLocalDir + path.sep)) {
      await fs.unlink(/*turbopackIgnore: true*/ fullPath).catch(() => {});
    }
  }
}
