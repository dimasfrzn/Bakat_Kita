import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/auth/require-admin";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { listAdminDiscussions } from "@/lib/programs/discussion-service";
import AdminDiscussionsView from "@/components/admin/admin-discussions-view";

export const instant = false;

export default async function AdminDiscussionsPage({ searchParams }) {
  const auth = await requireAdmin();
  if (!auth.user) redirect(buildLoginRedirect("/admin/discussions", await searchParams));

  const initialData = await listAdminDiscussions();
  return <AdminDiscussionsView initialData={initialData} />;
}
