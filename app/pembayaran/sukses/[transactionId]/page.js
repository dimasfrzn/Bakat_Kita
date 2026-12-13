import { Suspense } from "react";
import { redirect } from "next/navigation";
import PaymentSuccessExperience from "@/components/elearning/payment-success-experience";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { requireUser } from "@/lib/auth/require-user";
import { getUserOrderByCode } from "@/lib/elearning/purchase-service";

async function PaymentSuccessRouteContent({ params }) {
  const { transactionId } = await params;
  const auth = await requireUser();
  if (!auth.user) {
    redirect(
      buildLoginRedirect(
        `/pembayaran/sukses/${encodeURIComponent(transactionId)}`
      )
    );
  }

  const order = await getUserOrderByCode(auth.user.userId, transactionId);

  return (
    <PaymentSuccessExperience
      order={order && order.status === "PAID" ? order : null}
    />
  );
}

function PaymentSuccessFallback() {
  return (
    <main className="bk-page px-4 py-8 sm:px-6 sm:py-12">
      <div
        className="mx-auto flex min-h-72 max-w-4xl items-center justify-center rounded-3xl bg-white p-8 text-sm text-body shadow-sm"
        role="status"
      >
        Memuat bukti pembayaran…
      </div>
    </main>
  );
}

export default function PaymentSuccessPage({ params }) {
  return (
    <Suspense fallback={<PaymentSuccessFallback />}>
      <PaymentSuccessRouteContent params={params} />
    </Suspense>
  );
}
