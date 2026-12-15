import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { getUserCvReviewStatus } from "@/lib/review-cv/cv-subscription-service";
import { listUserCvReviews } from "@/lib/review-cv/cv-analyzer-service";
import PublicSiteLayout from "@/components/landing-page/public-site-layout";
import CvWorkspaceView from "@/components/review-cv/cv-workspace-view";

export const instant = false;

export default async function ReviewCvWorkspacePage() {
  const auth = await requireUser();
  if (!auth.user) {
    redirect(buildLoginRedirect("/review-cv-ai/workspace"));
  }

  if (auth.user.role !== "USER") {
    return (
      <PublicSiteLayout>
        <main className="mx-auto max-w-2xl px-4 py-16 text-center">
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h1 className="text-xl font-extrabold text-public-navy">Workspace Review CV AI</h1>
            <p className="mt-2 text-sm text-slate-600">
              Layanan analisis Review CV AI hanya tersedia untuk akun peserta.
            </p>
          </section>
        </main>
      </PublicSiteLayout>
    );
  }

  const [status, reviews] = await Promise.all([
    getUserCvReviewStatus(auth.user.userId),
    listUserCvReviews(auth.user.userId),
  ]);

  return (
    <PublicSiteLayout>
      <CvWorkspaceView initialStatus={status} initialReviews={reviews} />
    </PublicSiteLayout>
  );
}
