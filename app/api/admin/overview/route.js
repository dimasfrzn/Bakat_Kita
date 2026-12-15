import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getAdminOverview, normalizeOverviewPeriod } from "@/lib/admin/overview-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const period = normalizeOverviewPeriod(new URL(request.url).searchParams.get("period"));
  try {
    const data = await getAdminOverview({ period });
    return respond({ success: true, data });
  } catch (error) {
    console.error("[admin.overview] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Ringkasan dashboard admin belum dapat dimuat." }, 500);
  }
}
