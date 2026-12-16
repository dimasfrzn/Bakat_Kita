import { notFound } from "next/navigation";
import { connection } from "next/server";
import ProgramDetail from "@/components/elearning/program-detail";
import { getPublicProgramBySlug, getRecommendedPublicPrograms, logPublicProgramFailure } from "@/lib/programs/catalog-service";
import { getSession } from "@/lib/auth/session";
import { isPaymentSimulationEnabled } from "@/lib/payments/payment-security";

export default async function ProgramBelajarDetailPage({ params, searchParams }) {
  await connection();
  const { slug } = await params;
  const sp = await searchParams;
  let program;
  try {
    program = await getPublicProgramBySlug(slug);
  } catch (error) {
    logPublicProgramFailure("detail-page", error);
    throw new Error("Program detail data is unavailable.");
  }
  if (!program) notFound();

  let recommendations = [];
  let recommendationsUnavailable = false;
  try {
    recommendations = await getRecommendedPublicPrograms({
      programId: program.program.id,
      careerPathId: program.careerPath.id,
      limit: 4,
    });
  } catch (error) {
    recommendationsUnavailable = true;
    logPublicProgramFailure("recommendations", error);
    // Recommendations are optional; an outage here must not hide the
    // successfully loaded, database-backed Program detail.
  }

  const session = await getSession();
  return <ProgramDetail
    program={program}
    recommendations={recommendations}
    recommendationsUnavailable={recommendationsUnavailable}
    isAuthenticated={Boolean(session)}
    isRoleAllowed={session?.role === "USER"}
    initialOpenCheckout={Boolean(session?.role === "USER" && sp?.checkout === "1")}
    allowLocalSimulation={isPaymentSimulationEnabled()}
  />;
}
