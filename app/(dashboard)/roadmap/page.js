import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import RoadmapView from "@/components/roadmap/roadmap-view";

export const instant = false;

export default async function RoadmapPage({ searchParams }) {
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect("/roadmap", await searchParams));
  if (auth.user.role !== "USER") return <main className="bk-page"><div className="bk-container py-12"><section className="bk-surface p-8"><h1 className="text-2xl font-bold text-ink">Halaman peserta</h1><p className="mt-3 text-body">Roadmap hanya tersedia untuk akun peserta.</p></section></div></main>;
  const params = await searchParams;
  const requestedProgramSlug = typeof params?.program === "string" ? params.program : "";
  const requestedStageId = typeof params?.stage === "string" ? params.stage : "";
  return <RoadmapView userId={auth.user.userId} requestedProgramSlug={requestedProgramSlug} requestedStageId={requestedStageId} />;
}
