import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  formatAnalyticsCsv,
  getAdminAnalyticsWorkspace,
  normalizeAnalyticsPeriod,
} from "@/lib/admin/analytics-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const sp = new URL(request.url).searchParams;
  const period = normalizeAnalyticsPeriod(sp.get("period"));
  const format = sp.get("format");
  const type = sp.get("type") || "programs";

  try {
    const data = await getAdminAnalyticsWorkspace({ period });
    if (format === "csv") {
      const csv = formatAnalyticsCsv(data, type);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="bakatkita-laporan-${type}-${period}.csv"`,
          "Cache-Control": "private, no-store",
        },
      });
    }
    return respond({ success: true, data });
  } catch (error) {
    console.error("[admin.analytics.get] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Laporan analitik belum dapat dimuat." }, 500);
  }
}
