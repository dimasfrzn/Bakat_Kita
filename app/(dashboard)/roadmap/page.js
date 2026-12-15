import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { listUserEnrolledRoadmaps } from "@/lib/programs/progress-service";
import ProgramRoadmapWorkspace from "@/components/roadmap/program-roadmap-workspace";

export const instant = false;

export default async function RoadmapPage({ searchParams }) {
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect("/roadmap", await searchParams));
  if (auth.user.role !== "USER") {
    return (
      <main className="bk-page">
        <div className="bk-container py-12">
          <section className="bk-surface p-8">
            <h1 className="text-2xl font-bold text-ink">Halaman peserta</h1>
            <p className="mt-3 text-body">Roadmap hanya tersedia untuk akun peserta.</p>
          </section>
        </div>
      </main>
    );
  }

  const params = await searchParams;
  const cookieStore = await cookies();
  const cookieProgram = cookieStore.get("bakat_active_program")?.value || "";
  const requestedProgramSlug =
    typeof params?.program === "string" && params.program.trim()
      ? params.program.trim()
      : cookieProgram;
  const requestedStageId = typeof params?.stage === "string" ? params.stage : "";
  const roadmaps = await listUserEnrolledRoadmaps(auth.user.userId);

  return (
    <ProgramRoadmapWorkspace
      roadmaps={roadmaps}
      requestedProgramSlug={requestedProgramSlug}
      requestedStageId={requestedStageId}
    />
  );
}
