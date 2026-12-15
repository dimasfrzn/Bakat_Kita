import { connection } from "next/server";
import { getAdminOverview } from "@/lib/admin/overview-service";
import AdminOverviewView from "@/components/admin/admin-overview-view";

export const instant = false;

export default async function AdminPage() {
  await connection();
  const initialData = await getAdminOverview({ period: "30d" });
  return <AdminOverviewView initialData={initialData} />;
}
