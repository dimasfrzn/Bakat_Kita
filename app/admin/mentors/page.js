import { connection } from "next/server";
import { getMentorVerificationSummary, listAdminUsers } from "@/lib/admin/users-service";
import AdminMentorsView from "@/components/admin/admin-mentors-view";

export const instant = false;

export default async function AdminMentorsPage() {
  await connection();
  const [list, mentorSummary] = await Promise.all([
    listAdminUsers({ role: "MENTOR", page: 1, limit: 30 }),
    getMentorVerificationSummary(),
  ]);

  return <AdminMentorsView initialData={{ ...list, mentorSummary }} />;
}
