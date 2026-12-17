import { connection } from "next/server";
import PublicSiteLayout from "@/components/landing-page/public-site-layout";
import ReviewCvLandingView from "@/components/review-cv/review-cv-landing-view";
import { listCvReviewPlans } from "@/lib/review-cv/cv-subscription-service";

export const instant = false;

export default async function ReviewCvAiPage() {
  await connection();

  let initialPlans = [];
  try {
    initialPlans = await listCvReviewPlans();
  } catch (error) {
    console.error("[review-cv-ai] failed to load CV plans:", error?.message || error);
  }

  return (
    <PublicSiteLayout>
      <ReviewCvLandingView initialPlans={initialPlans} />
    </PublicSiteLayout>
  );
}
