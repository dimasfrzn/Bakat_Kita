import { connection } from "next/server";
import { getAdminEvaluationWorkspace } from "@/lib/admin/evaluation-service";
import AdminEvaluationView from "@/components/admin/admin-evaluation-view";

export const instant = false;

export default async function AdminCertificatesPage() {
  await connection();
  const initialData = await getAdminEvaluationWorkspace();
  return <AdminEvaluationView initialData={initialData} />;
}
