import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { ClipboardList } from "lucide-react";
import UnavailableFeaturePage from "@/components/dashboard/unavailable-feature-page";

export default async function SubmissionsPage({ searchParams }) {
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect("/submissions", await searchParams));
  if (auth.user.role !== "USER") redirect(auth.user.role === "ADMIN" ? "/admin" : "/mentor");
  return <UnavailableFeaturePage icon={ClipboardList} eyebrow="Project" title="Project & submission" description="Kelola instruksi, persiapan, dan pengumpulan project pembelajaran saat fitur ini tersedia." actionLabel="Lihat Learning Roadmap" />;
}
