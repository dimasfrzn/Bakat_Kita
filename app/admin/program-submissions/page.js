import { requireAdmin } from "@/lib/auth/require-admin";
import { query } from "@/lib/db/query";
import { listAdminSubmissions } from "@/lib/program-submissions/submission-service";
import AdminProgramSubmissionsView from "@/components/admin/admin-program-submissions-view";

export const instant = false;

export default async function AdminProgramSubmissionsPage() {
  const auth = await requireAdmin();
  if (!auth.user) return null;

  const [initialSubmissions, careerPaths] = await Promise.all([
    listAdminSubmissions(),
    query(`SELECT id, name, slug FROM career_paths WHERE is_active = 1 ORDER BY id ASC`, []),
  ]);

  return (
    <AdminProgramSubmissionsView
      initialSubmissions={initialSubmissions}
      careerPaths={careerPaths.map((cp) => ({ id: Number(cp.id), name: cp.name, slug: cp.slug }))}
    />
  );
}
