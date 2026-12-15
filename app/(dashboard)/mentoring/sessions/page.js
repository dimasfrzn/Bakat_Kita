import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import UserMentoringSessionsView from "@/components/mentoring/user-mentoring-sessions-view";

export const instant = false;

export const metadata = {
  title: "Sesi Mentoring Saya | BakatKita",
};

export default async function UserMentoringSessionsPage() {
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect("/mentoring/sessions"));
  if (auth.user.role !== "USER") {
    redirect(auth.user.role === "ADMIN" ? "/admin/mentoring" : "/mentor/mentoring/sessions");
  }

  return <UserMentoringSessionsView />;
}
