import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  deleteAdminReview,
  getAdminEvaluationWorkspace,
  updateAdminCertificate,
} from "@/lib/admin/evaluation-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const sp = new URL(request.url).searchParams;
  try {
    const data = await getAdminEvaluationWorkspace({
      search: sp.get("search") || "",
      certStatus: sp.get("certStatus") || "",
      rating: sp.get("rating") || "",
    });
    return respond({ success: true, data });
  } catch (error) {
    console.error("[admin.evaluation.get] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Data sertifikat & ulasan belum dapat dimuat." }, 500);
  }
}

export async function PATCH(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  let body;
  try {
    body = await request.json();
  } catch {
    return respond({ success: false, message: "Body request tidak valid." }, 400);
  }

  try {
    const result = await updateAdminCertificate({
      actorId: auth.user.userId,
      certificateId: body?.certificateId,
      body,
    });
    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, message: "Data sertifikat berhasil diperbarui." });
  } catch (error) {
    console.error("[admin.evaluation.patch] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Sertifikat belum dapat diperbarui." }, 500);
  }
}

export async function DELETE(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const reviewId = new URL(request.url).searchParams.get("reviewId");
  try {
    const result = await deleteAdminReview({ actorId: auth.user.userId, reviewId });
    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, message: "Ulasan berhasil dihapus." });
  } catch (error) {
    console.error("[admin.evaluation.delete] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Ulasan belum dapat dihapus." }, 500);
  }
}
