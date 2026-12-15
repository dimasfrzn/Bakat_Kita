import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  getAdminFinanceWorkspace,
  reconcilePaidOrder,
  saveCoupon,
  updateCvReviewPlan,
  updateSubscriptionPlan,
} from "@/lib/admin/finance-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const sp = new URL(request.url).searchParams;
  try {
    const data = await getAdminFinanceWorkspace({
      search: sp.get("search") || "",
      status: sp.get("status") || "",
    });
    return respond({ success: true, data });
  } catch (error) {
    console.error("[admin.finance.get] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Data transaksi & monetisasi belum dapat dimuat." }, 500);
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
    if (body?.target === "coupon") {
      const result = await saveCoupon({ actorId: auth.user.userId, body: body.payload });
      if (!result.ok) return respond({ success: false, message: result.message }, result.status);
      return respond({ success: true, message: "Kupon berhasil dibuat.", data: { id: result.id } }, 201);
    }
    if (body?.target === "reconcile") {
      const result = await reconcilePaidOrder({
        actorId: auth.user.userId,
        type: body.type,
        orderCode: body.orderCode,
      });
      if (!result.ok) return respond({ success: false, message: result.message }, result.status);
      return respond({ success: true, message: "Akses transaksi PAID berhasil disinkronkan." });
    }
    return respond({ success: false, message: "Target operasi tidak valid." }, 400);
  } catch (error) {
    console.error("[admin.finance.post] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Operasi transaksi gagal diproses." }, 500);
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
    let result;
    if (body?.target === "subscriptionPlan") {
      result = await updateSubscriptionPlan({ actorId: auth.user.userId, id: body.id, body: body.payload || {} });
    } else if (body?.target === "cvReviewPlan") {
      result = await updateCvReviewPlan({ actorId: auth.user.userId, id: body.id, body: body.payload || {} });
    } else if (body?.target === "coupon") {
      result = await saveCoupon({ actorId: auth.user.userId, id: body.id, body: body.payload || {} });
    } else {
      return respond({ success: false, message: "Target pembaruan tidak valid." }, 400);
    }
    if (!result.ok) return respond({ success: false, message: result.message }, result.status);
    return respond({ success: true, message: "Perubahan berhasil disimpan." });
  } catch (error) {
    console.error("[admin.finance.patch] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Perubahan gagal disimpan." }, 500);
  }
}
