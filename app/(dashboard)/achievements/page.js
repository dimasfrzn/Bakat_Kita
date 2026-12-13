import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { Trophy } from "lucide-react";
import UnavailableFeaturePage from "@/components/dashboard/unavailable-feature-page";

export default async function AchievementsPage({ searchParams }) {
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect("/achievements", await searchParams));
  if (auth.user.role !== "USER") redirect(auth.user.role === "ADMIN" ? "/admin" : "/mentor");
  return <UnavailableFeaturePage icon={Trophy} eyebrow="Achievements" title="Pencapaian & sertifikat kompetensi" description="Lihat ringkasan pencapaian belajar dan sertifikat yang tercatat untuk akunmu." actionHref="/learning" actionLabel="Kembali ke Learning Module" />;
}
