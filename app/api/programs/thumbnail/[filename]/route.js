import path from "node:path";
import { NextResponse } from "next/server";
import { readStoredFile } from "@/lib/storage/blob-storage";

const THUMB_DIR = path.join(process.cwd(), "storage", "program-thumbnails");
const SAFE_FILENAME_RE = /^prog-[a-f0-9-]+\.(jpg|png|webp)$/;

const MIME_MAP = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

export async function GET(_request, { params }) {
  const { filename } = await params;
  if (!filename || !SAFE_FILENAME_RE.test(filename)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const ext = filename.split(".").pop();
  const stored = await readStoredFile({
    namespace: "program-thumbnails",
    fileName: filename,
    localDir: THUMB_DIR,
  });

  if (!stored) {
    return new NextResponse("Not Found", { status: 404 });
  }

  return new NextResponse(stored.buffer, {
    status: 200,
    headers: {
      "Content-Type": stored.contentType || MIME_MAP[ext] || "application/octet-stream",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
