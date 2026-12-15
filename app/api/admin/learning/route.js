import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { createAdminProgram, listAdminPrograms } from "@/lib/admin/learning-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const sp = new URL(request.url).searchParams;
  try {
    const data = await listAdminPrograms({
      search: sp.get("search") || "",
      status: sp.get("status") || "",
      careerPathId: sp.get("careerPathId") || "",
    });
    return respond({ success: true, data });
  } catch (error) {
    console.error("[admin.learning.list] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Daftar program belajar belum dapat dimuat." }, 500);
  }
}

export async function POST(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Body request tidak valid." }, 400);
  }

  try {
    const result = await createAdminProgram({ actorId: auth.user.userId, body });
    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, message: "Program berhasil dibuat.", data: { programId: result.programId } }, 201);
  } catch (error) {
    console.error("[admin.learning.create] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Program belum dapat dibuat." }, 500);
  }
}
