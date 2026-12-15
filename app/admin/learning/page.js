import { connection } from "next/server";
import { listAdminPrograms } from "@/lib/admin/learning-service";
import AdminLearningView from "@/components/admin/admin-learning-view";

export const instant = false;

export default async function AdminLearningPage() {
  await connection();
  const initialData = await listAdminPrograms();
  return <AdminLearningView initialData={initialData} />;
}
