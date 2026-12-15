import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import PublicSiteLayout from "@/components/landing-page/public-site-layout";
import { getAccountCenterData } from "@/lib/profile/profile-service";
import AccountCenterView from "@/components/profile/account-center-view";

export const instant = false;

export default async function ProfilePage({ searchParams }) {
  const params = await searchParams;
  const auth = await requireUser();
  if (!auth.user) {
    redirect(buildLoginRedirect("/profile", params));
  }

  const initialData = await getAccountCenterData(auth.user.userId, auth.user.role);
  const initialTab = typeof params?.tab === "string" ? params.tab : "profil";

  return (
    <PublicSiteLayout>
      <AccountCenterView initialData={initialData} initialTab={initialTab} />
    </PublicSiteLayout>
  );
}
