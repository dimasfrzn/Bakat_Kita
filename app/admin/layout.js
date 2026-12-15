import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { query } from "@/lib/db/query";
import AdminShell from "@/components/admin/admin-shell";

export const instant = false;

export default async function AdminLayout({ children }) {
  const auth = await requireUser();
  if (!auth.user) {
    redirect("/login?next=%2Fadmin");
  }
  if (auth.user.role !== "ADMIN") {
    redirect(auth.user.role === "MENTOR" ? "/mentor" : "/dashboard");
  }

  let adminUser = {
    id: auth.user.userId,
    role: auth.user.role,
    name: "Administrator",
    email: "",
    avatarUrl: null,
  };

  try {
    const rows = await query(
      `SELECT u.email, pr.full_name, pr.avatar_file_id
       FROM users u
       LEFT JOIN profiles pr ON pr.user_id = u.id
       WHERE u.id = ?
       LIMIT 1`,
      [auth.user.userId]
    );
    const row = rows[0];
    if (row) {
      adminUser = {
        id: auth.user.userId,
        role: auth.user.role,
        name: row.full_name?.trim() || "Administrator",
        email: row.email || "",
        avatarUrl: row.avatar_file_id
          ? `/api/profile/avatar/${encodeURIComponent(String(row.avatar_file_id))}`
          : null,
      };
    }
  } catch (error) {
    console.error("[admin.layout] failed to load admin identity", error?.code || error?.name || "Error");
  }

  return <AdminShell adminUser={adminUser}>{children}</AdminShell>;
}
