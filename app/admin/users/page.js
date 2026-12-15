import { connection } from "next/server";
import { requireAdmin } from "@/lib/auth/require-admin";
import { getUserRoleSummary, listAdminUsers } from "@/lib/admin/users-service";
import AdminUsersView from "@/components/admin/admin-users-view";

export const instant = false;

export default async function AdminUsersPage() {
  await connection();
  const [auth, list, roleSummary] = await Promise.all([
    requireAdmin(),
    listAdminUsers({ role: "ALL", page: 1, limit: 15 }),
    getUserRoleSummary(),
  ]);

  return (
    <AdminUsersView
      initialData={{ ...list, roleSummary }}
      currentAdminId={auth.user?.userId || null}
    />
  );
}
