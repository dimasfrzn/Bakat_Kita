import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { getSubscriptionCheckoutContext } from "@/lib/subscriptions/subscription-service";
import { isPaymentSimulationEnabled } from "@/lib/payments/payment-security";
import SubscriptionCheckoutExperience from "@/components/elearning/subscription-checkout-experience";

export const instant = false;

export default async function SubscriptionCheckoutPage({ params }) {
  const { planId } = await params;
  const auth = await requireUser();
  if (!auth.user) {
    redirect(buildLoginRedirect(`/checkout/langganan/${encodeURIComponent(planId)}`));
  }

  if (auth.user.role !== "USER") {
    return (
      <main className="bk-page">
        <div className="bk-container max-w-2xl py-16">
          <section className="bk-surface p-7 text-center">
            <h1 className="text-2xl font-bold text-ink">Checkout Subscription</h1>
            <p className="mt-2 text-sm text-body">
              Paket berlangganan hanya tersedia untuk akun peserta.
            </p>
          </section>
        </div>
      </main>
    );
  }

  const context = await getSubscriptionCheckoutContext(auth.user.userId, planId);
  const allowLocalSimulation = isPaymentSimulationEnabled();

  return (
    <SubscriptionCheckoutExperience
      plan={context?.plan ?? null}
      activeSubscription={context?.activeSubscription ?? null}
      initialPendingOrder={context?.activePendingOrder ?? null}
      allowLocalSimulation={allowLocalSimulation}
    />
  );
}
