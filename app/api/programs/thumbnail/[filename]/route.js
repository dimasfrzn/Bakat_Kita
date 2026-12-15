import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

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
  const fullPath = path.join(THUMB_DIR, path.basename(filename));

  try {
    const buffer = await fs.readFile(fullPath);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": MIME_MAP[ext] || "application/octet-stream",
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse("Not Found", { status: 404 });
  }
}
