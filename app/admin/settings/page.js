import { connection } from "next/server";
import { getAdminSettingsWorkspace } from "@/lib/admin/settings-service";
import AdminSettingsView from "@/components/admin/admin-settings-view";

export const instant = false;

export default async function AdminSettingsPage() {
  await connection();
  const initialData = await getAdminSettingsWorkspace();
  return <AdminSettingsView initialData={initialData} />;
}
