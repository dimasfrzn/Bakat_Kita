import { Suspense } from "react";
import { redirect } from "next/navigation";
import CheckoutExperience from "@/components/elearning/checkout-experience";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { requireUser } from "@/lib/auth/require-user";

async function CheckoutRouteContent({ params }) {
  const { slug } = await params;
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect(`/checkout/${encodeURIComponent(slug)}`));
  if (auth.user.role !== "USER") {
    return <main className="bk-page"><div className="bk-container max-w-2xl py-16"><section className="bk-surface p-7 text-center"><h1 className="text-2xl font-bold text-ink">Checkout peserta</h1><p className="mt-2 text-sm text-body">Simulasi pembelian hanya tersedia untuk akun peserta.</p></section></div></main>;
  }
  return <CheckoutExperience slug={slug} userId={auth.user.userId} />;
}

function CheckoutRouteFallback() {
  return <main className="bk-page"><div className="bk-container max-w-7xl py-12"><div className="bk-surface flex min-h-56 items-center justify-center p-6 text-sm text-body" role="status">Menyiapkan halaman checkout…</div></div></main>;
}

export default function CheckoutPage({ params }) {
  return <Suspense fallback={<CheckoutRouteFallback />}><CheckoutRouteContent params={params} /></Suspense>;
}
