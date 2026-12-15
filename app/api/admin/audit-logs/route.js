import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import {
  formatAuditLogsCsv,
  listAdminActors,
  listAdminAuditLogs,
} from "@/lib/admin/audit-service";

const respond = (body, status = 200) =>
  NextResponse.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET(request) {
  const auth = await requireAdmin();
  if (!auth.user) return respond(auth.error, auth.status);

  const sp = new URL(request.url).searchParams;
  const format = sp.get("format");
  const filters = {
    adminId: sp.get("adminId") || undefined,
    action: sp.get("action") || undefined,
    moduleName: sp.get("module") || undefined,
    status: sp.get("status") || undefined,
    search: sp.get("search") || undefined,
    fromDate: sp.get("fromDate") || undefined,
    toDate: sp.get("toDate") || undefined,
    page: Number(sp.get("page") || 1),
    limit: format === "csv" ? 100 : Number(sp.get("limit") || 20),
  };

  try {
    if (format === "csv") {
      const result = await listAdminAuditLogs({ ...filters, page: 1, limit: 100 });
      const csv = formatAuditLogsCsv(result.items);
      return new NextResponse(csv, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": 'attachment; filename="bakatkita-admin-audit-logs.csv"',
          "Cache-Control": "private, no-store",
        },
      });
    }

    const [logs, admins] = await Promise.all([
      listAdminAuditLogs(filters),
      listAdminActors(),
    ]);
    return respond({ success: true, data: { ...logs, admins } });
  } catch (error) {
    console.error("[admin.audit-logs] failed", error?.code || error?.name || "Error");
    return respond({ success: false, message: "Log aktivitas admin belum dapat dimuat." }, 500);
  }
}
