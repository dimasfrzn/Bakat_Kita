import { connection } from "next/server";
import { getAdminAnalyticsWorkspace } from "@/lib/admin/analytics-service";
import AdminAnalyticsView from "@/components/admin/admin-analytics-view";

export const instant = false;

export default async function AdminAnalyticsPage() {
  await connection();
  const initialData = await getAdminAnalyticsWorkspace({ period: "30d" });
  return <AdminAnalyticsView initialData={initialData} />;
}
