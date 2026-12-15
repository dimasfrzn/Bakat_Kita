import { connection } from "next/server";
import { getAdminFinanceWorkspace } from "@/lib/admin/finance-service";
import AdminFinanceView from "@/components/admin/admin-finance-view";

export const instant = false;

export default async function AdminFinancePage() {
  await connection();
  const initialData = await getAdminFinanceWorkspace();
  return <AdminFinanceView initialData={initialData} />;
}
