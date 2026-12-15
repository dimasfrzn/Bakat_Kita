import { NextResponse } from "next/server";
import { requireUser } from "@/lib/auth/require-user";
import { listLearnerProjectCatalog, submitLearnerProject } from "@/lib/projects/project-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET() {
  const auth = await requireUser();
  if (!auth.user) return respond({ success: false, message: "Silakan login terlebih dahulu." }, 401);
  if (auth.user.role !== "USER") {
    return respond({ success: false, message: "Halaman ini khusus untuk peserta." }, 403);
  }

  try {
    const data = await listLearnerProjectCatalog(auth.user.userId);
    return respond({ success: true, data });
  } catch (error) {
    console.error("[submissions.get] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Daftar project belum dapat dimuat." }, 500);
  }
}

export async function POST(request) {
  const auth = await requireUser();
  if (!auth.user) return respond({ success: false, message: "Silakan login terlebih dahulu." }, 401);
  if (auth.user.role !== "USER") {
    return respond({ success: false, message: "Hanya peserta yang dapat mengumpulkan project." }, 403);
  }

  let programId = null;
  let linkUrl = "";
  let note = "";
  let file = null;

  const contentType = request.headers.get("content-type") || "";
  try {
    if (contentType.includes("multipart/form-data")) {
      const fd = await request.formData();
      programId = fd.get("programId");
      linkUrl = String(fd.get("linkUrl") || "");
      note = String(fd.get("note") || "");
      file = fd.get("file");
    } else {
      const json = await request.json();
      programId = json?.programId;
      linkUrl = String(json?.linkUrl || "");
      note = String(json?.note || "");
    }
  } catch {
    return respond({ success: false, message: "Format data pengumpulan project tidak valid." }, 400);
  }

  try {
    const result = await submitLearnerProject({
      userId: auth.user.userId,
      programId,
      linkUrl,
      note,
      file,
    });
    if (!result.ok) {
      return respond({ success: false, message: result.message }, result.status);
    }
    return respond(
      {
        success: true,
        message: "Project berhasil dikirim dan masuk antrean review Mentor.",
        data: { submissionId: result.submissionId, attemptNo: result.attemptNo },
      },
      201
    );
  } catch (error) {
    console.error("[submissions.post] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Project gagal dikirim. Silakan coba lagi." }, 500);
  }
}
