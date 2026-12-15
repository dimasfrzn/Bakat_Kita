import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import {
  listAchievementProgramOverview,
  listOwnedProgramCertificates,
} from "@/lib/programs/certificate-service";
import LearnerAchievementsView from "@/components/dashboard/learner-achievements-view";

export const instant = false;

export default async function AchievementsPage({ searchParams }) {
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect("/achievements", await searchParams));
  if (auth.user.role !== "USER") redirect(auth.user.role === "ADMIN" ? "/admin" : "/mentor");

  const [certificates, programs] = await Promise.all([
    listOwnedProgramCertificates(auth.user.userId),
    listAchievementProgramOverview(auth.user.userId),
  ]);

  return <LearnerAchievementsView certificates={certificates} programs={programs} />;
}
