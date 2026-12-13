import { notFound } from "next/navigation";
import { connection } from "next/server";
import ProgramDetail from "@/components/elearning/program-detail";
import { getPublicProgramBySlug, getRecommendedPublicPrograms } from "@/lib/programs/catalog-service";
import { getSession } from "@/lib/auth/session";

export default async function ProgramBelajarDetailPage({ params }) {
  await connection();
  const { slug } = await params;
  let program;
  try {
    program = await getPublicProgramBySlug(slug);
  } catch (error) {
    // Keep SQL details out of the rendered error and server exception while
    // retaining a safe diagnostic code for the development/server logs.
    console.error("[programs.page.detail] failed", error?.code || error?.name || "Error");
    throw new Error("Program detail data is unavailable.");
  }
  if (!program) notFound();

  let recommendations;
  try {
    recommendations = await getRecommendedPublicPrograms({
      programId: program.program.id,
      careerPathId: program.careerPath.id,
      limit: 4,
    });
  } catch (error) {
    console.error("[programs.page.recommendations] failed", error?.code || error?.name || "Error");
    throw new Error("Program recommendations are unavailable.");
  }

  const session = await getSession();
  return <ProgramDetail
    program={program}
    recommendations={recommendations}
    isAuthenticated={Boolean(session)}
    isRoleAllowed={session?.role === "USER"}
  />;
}
