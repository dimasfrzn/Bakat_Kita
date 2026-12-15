import { connection } from "next/server";
import { listAdminActors, listAdminAuditLogs } from "@/lib/admin/audit-service";
import AdminAuditLogsView from "@/components/admin/admin-audit-logs-view";

export const instant = false;

export default async function AdminActivityLogsPage() {
  await connection();
  const [logs, admins] = await Promise.all([
    listAdminAuditLogs({ page: 1, limit: 20 }),
    listAdminActors(),
  ]);

  return <AdminAuditLogsView initialData={{ ...logs, admins }} />;
}
