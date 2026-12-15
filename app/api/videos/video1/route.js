import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import path from "node:path";
import { requireUser } from "@/lib/auth/require-user";

const VIDEO_PATH = path.join(
  process.cwd(),
  "app",
  "(public)",
  "videos",
  "video1.mp4"
);

function rangeNotSatisfiable(size) {
  return new Response(null, {
    status: 416,
    headers: {
      "Accept-Ranges": "bytes",
      "Content-Range": `bytes */${size}`,
    },
  });
}

async function serveVideo(request, headOnly = false) {
  const auth = await requireUser();
  if (!auth.user) {
    return new Response("Silakan masuk untuk mengakses video pembelajaran.", {
      status: auth.status || 401,
      headers: { "Cache-Control": "private, no-store" },
    });
  }
  if (auth.user.role !== "USER") {
    return new Response("Video pembelajaran hanya tersedia untuk akun peserta.", {
      status: 403,
      headers: { "Cache-Control": "private, no-store" },
    });
  }

  let file;
  try {
    file = await stat(VIDEO_PATH);
  } catch {
    return new Response("Video tidak ditemukan.", { status: 404 });
  }

  const size = file.size;
  const headers = new Headers({
    "Accept-Ranges": "bytes",
    "Cache-Control": "private, no-store",
    "Content-Type": "video/mp4",
    "X-Content-Type-Options": "nosniff",
  });

  let start = 0;
  let end = size - 1;
  let status = 200;
  const range = request.headers.get("range");

  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (!match || (!match[1] && !match[2])) return rangeNotSatisfiable(size);

    if (!match[1]) {
      const suffixLength = Number(match[2]);
      if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) {
        return rangeNotSatisfiable(size);
      }
      start = Math.max(size - suffixLength, 0);
    } else {
      start = Number(match[1]);
      if (!Number.isSafeInteger(start) || start >= size) {
        return rangeNotSatisfiable(size);
      }
      if (match[2]) {
        end = Number(match[2]);
        if (!Number.isSafeInteger(end) || end < start) {
          return rangeNotSatisfiable(size);
        }
      }
    }

    end = Math.min(end, size - 1);
    status = 206;
    headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  }

  headers.set("Content-Length", String(end - start + 1));
  const body = headOnly
    ? null
    : Readable.toWeb(createReadStream(VIDEO_PATH, { start, end }));

  return new Response(body, { status, headers });
}

export async function GET(request) {
  return serveVideo(request);
}

export async function HEAD(request) {
  return serveVideo(request, true);
}


