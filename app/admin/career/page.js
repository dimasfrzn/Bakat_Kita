import { connection } from "next/server";
import { getAdminCareerWorkspace } from "@/lib/admin/career-service";
import AdminCareerView from "@/components/admin/admin-career-view";

export const instant = false;

export default async function AdminCareerPage() {
  await connection();
  const initialData = await getAdminCareerWorkspace();
  return <AdminCareerView initialData={initialData} />;
}
