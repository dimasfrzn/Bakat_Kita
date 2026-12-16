import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { getCvCheckoutContext } from "@/lib/review-cv/cv-subscription-service";
import { isPaymentSimulationEnabled } from "@/lib/payments/payment-security";
import PublicSiteLayout from "@/components/landing-page/public-site-layout";
import CvCheckoutExperience from "@/components/review-cv/cv-checkout-experience";

export const instant = false;

export default async function CvReviewCheckoutPage({ params }) {
  const { planId } = await params;
  const auth = await requireUser();
  if (!auth.user) {
    redirect(buildLoginRedirect(`/checkout/review-cv/${encodeURIComponent(planId)}`));
  }

  if (auth.user.role !== "USER") {
    return (
      <PublicSiteLayout>
        <main className="mx-auto max-w-2xl px-4 py-16 text-center">
          <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
            <h1 className="text-xl font-extrabold text-public-navy">Checkout Review CV AI</h1>
            <p className="mt-2 text-sm text-slate-600">
              Langganan Review CV AI hanya tersedia untuk akun peserta.
            </p>
          </section>
        </main>
      </PublicSiteLayout>
    );
  }

  const context = await getCvCheckoutContext(auth.user.userId, planId);
  const allowLocalSimulation = isPaymentSimulationEnabled();

  return (
    <PublicSiteLayout>
      <CvCheckoutExperience
        plan={context.plan}
        activeSubscription={context.activeSubscription}
        initialPendingOrder={context.pendingOrder}
        allowLocalSimulation={allowLocalSimulation}
      />
    </PublicSiteLayout>
  );
}
