import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import SkillGapView from "@/components/skill-gaps/skill-gap-view";

export const instant = false;

export default async function SkillGapsPage({ searchParams }) {
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect("/skill-gaps", await searchParams));
  if (auth.user.role !== "USER") {
    return <main className="bk-page"><div className="bk-container py-12"><section className="bk-surface p-8"><h1 className="text-2xl font-bold text-ink">Skill Gap</h1><p className="mt-3 text-body">Halaman ini hanya tersedia untuk akun peserta.</p></section></div></main>;
  }
  return <SkillGapView />;
}
