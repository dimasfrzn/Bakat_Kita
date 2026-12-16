import { Suspense } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import CheckoutExperience from "@/components/elearning/checkout-experience";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { requireUser } from "@/lib/auth/require-user";
import { getCheckoutProgramContext } from "@/lib/elearning/purchase-service";
import { isPaymentSimulationEnabled } from "@/lib/payments/payment-security";

async function CheckoutRouteContent({ params }) {
  const { slug } = await params;
  const auth = await requireUser();
  if (!auth.user) {
    redirect(buildLoginRedirect(`/checkout/${encodeURIComponent(slug)}`));
  }
  if (auth.user.role !== "USER") {
    return (
      <main className="bk-page">
        <div className="bk-container max-w-2xl py-16">
          <section className="bk-surface p-7 text-center">
            <h1 className="text-2xl font-bold text-ink">Checkout peserta</h1>
            <p className="mt-2 text-sm text-body">
              Pembelian program hanya tersedia untuk akun peserta.
            </p>
          </section>
        </div>
      </main>
    );
  }

  const context = await getCheckoutProgramContext(auth.user.userId, slug);
  if (context?.activeSubscription?.hasActiveSubscription) {
    return (
      <main className="min-h-full bg-[#f4f9ff] py-14">
        <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8">
          <section className="rounded-3xl border border-sky-200 bg-white p-8 text-center shadow-[0_10px_30px_rgba(16,43,85,.06)]">
            <span className="inline-flex rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              Subscription Aktif
            </span>
            <h1 className="mt-3 text-2xl font-extrabold text-public-navy">
              Program Sudah Termasuk dalam Paket Subscription
            </h1>
            <p className="mt-2.5 text-sm leading-6 text-slate-600">
              Pembelian program satuan dinonaktifkan selama paket berlanggananmu masih aktif. Kamu
              sudah memiliki akses penuh ke seluruh materi program{" "}
              <span className="font-bold text-slate-900">
                {context?.program?.title || slug}
              </span>
              .
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href={`/learning?programSlug=${encodeURIComponent(slug)}`}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#105fbe] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c]"
              >
                Mulai Belajar
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-public-navy transition hover:bg-slate-50"
              >
                Ke Dashboard
              </Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const allowLocalSimulation = isPaymentSimulationEnabled();

  return (
    <CheckoutExperience
      slug={slug}
      program={context?.program ?? null}
      existingPaidOrder={context?.existingPaidOrder ?? null}
      activePendingOrder={context?.activePendingOrder ?? null}
      allowLocalSimulation={allowLocalSimulation}
    />
  );
}

function CheckoutRouteFallback() {
  return (
    <main className="bk-page">
      <div className="bk-container max-w-7xl py-12">
        <div
          className="bk-surface flex min-h-56 items-center justify-center p-6 text-sm text-body"
          role="status"
        >
          Menyiapkan halaman checkout…
        </div>
      </div>
    </main>
  );
}

export default function CheckoutPage({ params }) {
  return (
    <Suspense fallback={<CheckoutRouteFallback />}>
      <CheckoutRouteContent params={params} />
    </Suspense>
  );
}
