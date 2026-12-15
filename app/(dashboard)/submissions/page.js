import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { listLearnerProjectCatalog } from "@/lib/projects/project-service";
import LearnerProjectsView from "@/components/dashboard/learner-projects-view";

export const instant = false;

export default async function SubmissionsPage({ searchParams }) {
  const sp = await searchParams;
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect("/submissions", sp));
  if (auth.user.role !== "USER") redirect(auth.user.role === "ADMIN" ? "/admin" : "/mentor");

  const data = await listLearnerProjectCatalog(auth.user.userId);
  return (
    <LearnerProjectsView
      initialData={data}
      initialProgramSlug={typeof sp?.program === "string" ? sp.program : ""}
    />
  );
}
