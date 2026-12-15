"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import {
  Calendar,
  Check,
  Crown,
  LoaderCircle,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import LandingHeader from "@/components/landing-page/landing-header";
import PublicFooter from "@/components/landing-page/public-footer";
import {
  CheckoutStepper,
  formatPaidAtWib,
  formatRupiah,
  PaymentCountdownCard,
  PaymentInstructionPanel,
  PaymentMethodSelector,
  PaymentSuccessCard,
} from "@/components/elearning/checkout-shared-ui";
import { useCheckoutPaymentFlow } from "@/hooks/use-checkout-payment-flow";

export default function SubscriptionCheckoutExperience({
  plan,
  activeSubscription: initialActiveSubscription = null,
  initialPendingOrder = null,
  allowLocalSimulation = false,
}) {
  const [order, setOrder] = useState(initialPendingOrder || null);
  const [activeSubscription, setActiveSubscription] = useState(initialActiveSubscription);
  const [step, setStep] = useState(() => {
    if (initialPendingOrder?.status === "PAID") return 3;
    if (initialPendingOrder?.status === "PENDING") return 2;
    return 1;
  });

  const [selectedMethod, setSelectedMethod] = useState(
    initialPendingOrder?.paymentMethod || "VIRTUAL_ACCOUNT"
  );
  const [selectedBank, setSelectedBank] = useState(
    initialPendingOrder?.bankCode && initialPendingOrder.bankCode !== "QRIS"
      ? initialPendingOrder.bankCode
      : "BCA"
  );
  const [activeGuideTab, setActiveGuideTab] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [error, setError] = useState("");

  const { msRemaining, isExpired, copiedVa, copyText: handleCopyVa, syncNow } =
    useCheckoutPaymentFlow({
      order,
      isActiveStep: step === 2,
      pollUrlBuilder: (code) => `/api/subscriptions/orders/${encodeURIComponent(code)}`,
      extractOrder: (data) => data?.order || null,
      onOrderUpdate: (nextOrder, fullData) => {
        setOrder(nextOrder);
        if (fullData?.activeSubscription) {
          setActiveSubscription(fullData.activeSubscription);
        }
      },
      onPaid: () => {
        setStep(3);
      },
    });

  async function handleCreateOrder() {
    if (!plan || submitting) return;
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/subscriptions/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          planSlug: plan.slug,
          paymentMethod: selectedMethod,
          bankCode: selectedMethod === "VIRTUAL_ACCOUNT" ? selectedBank : "QRIS",
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success || !data.order) {
        throw new Error(data?.message || "Gagal membuat transaksi subscription.");
      }
      setOrder(data.order);
      setActiveGuideTab(0);
      syncNow();
      setStep(data.order.status === "PAID" ? 3 : 2);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membuat transaksi subscription.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSimulateWebhook() {
    if (!order || simulating) return;
    setError("");
    setSimulating(true);
    try {
      const res = await fetch("/api/subscriptions/payments/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          orderCode: order.orderCode,
          gatewayTrxId: order.gatewayTrxId,
          amountIdr: order.totalIdr,
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.success || !data.order) {
        throw new Error(data?.message || "Simulasi pembayaran gagal.");
      }
      setOrder(data.order);
      syncNow();
      if (data.activeSubscription) {
        setActiveSubscription(data.activeSubscription);
      }
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Simulasi pembayaran gagal.");
    } finally {
      setSimulating(false);
    }
  }

  const effectiveExpiresAt =
    activeSubscription?.effectiveExpiresAt ||
    activeSubscription?.currentPlan?.expiresAt ||
    null;

  return (
    <div className="public-site flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-[77px] border-b border-slate-200 bg-white" />}>
        <LandingHeader />
      </Suspense>

      <main className="min-h-[calc(100vh-77px)] flex-1 bg-gradient-to-b from-[#f0f7ff] via-[#f6faff] to-white px-4 py-8 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-4xl">
          {!plan ? (
            <section className="rounded-3xl border border-sky-200 bg-white p-8 text-center shadow-sm">
              <h1 className="text-2xl font-extrabold text-public-navy">
                Paket berlangganan tidak ditemukan
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Paket berlangganan yang kamu pilih tidak tersedia atau sudah dinonaktifkan.
              </p>
              <Link
                href="/program#paket-langganan"
                className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#105fbe] px-6 text-sm font-bold text-white"
              >
                Lihat Paket Berlangganan
              </Link>
            </section>
          ) : (
            <>
              <CheckoutStepper currentStep={step} />

              {/* Info perpanjangan jika user masih memiliki subscription aktif */}
              {step !== 3 && activeSubscription?.hasActiveSubscription && (
                <div className="mb-5 rounded-2xl border border-sky-200 bg-sky-50/90 px-5 py-4 text-xs leading-5 text-slate-700 sm:text-sm">
                  <p className="font-bold text-[#105fbe]">
                    Perpanjangan Paket Berlangganan Aktif
                  </p>
                  <p className="mt-0.5">
                    Subscription kamu saat ini aktif hingga{" "}
                    <strong className="text-public-navy">
                      {formatPaidAtWib(effectiveExpiresAt)}
                    </strong>
                    . Durasi paket baru ({plan.durationMonths} bulan) akan diakumulasi setelah
                    tanggal tersebut tanpa memotong sisa masa aktif.
                  </p>
                </div>
              )}

              {/* STEP 1: METODE PEMBAYARAN */}
              {step === 1 && (
                <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(16,43,85,.08)] sm:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                    <div>
                      <h1 className="text-xl font-extrabold text-public-navy sm:text-2xl">
                        Checkout Paket Berlangganan
                      </h1>
                      <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                        Pilih metode pembayaran Virtual Account atau QRIS untuk mengaktifkan akses
                        penuh seluruh program pembelajaran.
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,.95fr)_minmax(0,1.25fr)]">
                    {/* Ringkasan Paket */}
                    <div className="rounded-2xl border border-slate-200 bg-[#fbfdff] p-5">
                      <h2 className="text-base font-extrabold text-public-navy">
                        Ringkasan Paket
                      </h2>

                      <div className="mt-4 rounded-2xl bg-gradient-to-br from-[#104A9B] to-[#2788E8] p-4 text-white">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-white/90">
                            <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                            {plan.subtitle}
                          </span>
                          {plan.badgeText && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                              <Crown className="h-3 w-3" aria-hidden="true" />
                              {plan.badgeText}
                            </span>
                          )}
                        </div>
                        <h3 className="mt-2 text-xl font-extrabold">{plan.name}</h3>
                        <p className="mt-0.5 text-xs text-sky-100">
                          Akses penuh {plan.durationMonths} bulan ke seluruh program aktif &amp;
                          program baru
                        </p>
                      </div>

                      <ul className="mt-4 space-y-2 text-xs text-slate-600">
                        <li className="flex items-center gap-2">
                          <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                          <span>Seluruh Learning Roadmap, Modul, Video &amp; Quiz</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                          <span>Otomatis mencakup program baru selama masa aktif</span>
                        </li>
                        <li className="flex items-center gap-2">
                          <ShieldCheck
                            className="h-4 w-4 shrink-0 text-[#105fbe]"
                            aria-hidden="true"
                          />
                          <span>Tanpa auto-debit atau perpanjangan otomatis</span>
                        </li>
                      </ul>

                      <dl className="mt-4 space-y-2.5 border-t border-slate-200 pt-4 text-sm">
                        <div className="flex items-center justify-between text-slate-600">
                          <dt>Harga Normal</dt>
                          <dd className="font-semibold text-public-navy">
                            {formatRupiah(plan.normalPriceIdr)}
                          </dd>
                        </div>
                        {plan.isPromoApplied && (
                          <div className="flex items-center justify-between text-emerald-700">
                            <dt>Promo Pelanggan Baru</dt>
                            <dd className="font-bold">-{formatRupiah(plan.discountIdr)}</dd>
                          </div>
                        )}
                        <div className="flex items-center justify-between text-slate-600">
                          <dt>Biaya Layanan</dt>
                          <dd className="font-semibold text-emerald-700">Rp 0 (Gratis)</dd>
                        </div>
                        <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-public-navy">
                          <dt>Total Pembayaran</dt>
                          <dd className="text-[#105fbe]">
                            {formatRupiah(plan.effectivePriceIdr)}
                          </dd>
                        </div>
                      </dl>
                    </div>

                    {/* Pilih Metode Pembayaran (VA + QRIS) */}
                    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5">
                      <div>
                        <PaymentMethodSelector
                          selectedMethod={selectedMethod}
                          selectedBank={selectedBank}
                          onSelectMethod={setSelectedMethod}
                          onSelectBank={setSelectedBank}
                        />

                        {error && (
                          <p
                            role="alert"
                            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
                          >
                            {error}
                          </p>
                        )}
                      </div>

                      <div className="mt-6 space-y-2.5 border-t border-slate-100 pt-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <Link
                            href="/program#paket-langganan"
                            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-sm font-bold text-slate-700 transition hover:bg-slate-50"
                          >
                            Batal
                          </Link>
                          <button
                            type="button"
                            onClick={handleCreateOrder}
                            disabled={submitting}
                            className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[#105fbe] px-6 text-sm font-bold text-white shadow-[0_10px_22px_rgba(16,95,190,.24)] transition hover:bg-[#0b4f9c] disabled:opacity-60"
                          >
                            {submitting && (
                              <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                            )}
                            Bayar Sekarang
                          </button>
                        </div>
                        <p className="text-center text-[11px] text-slate-500">
                          Dengan melanjutkan, Anda menyetujui Syarat &amp; Ketentuan BakatKita.
                        </p>
                      </div>
                    </div>
                  </div>

                  <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                    <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
                    Pembayaran Aman &amp; Terenkripsi
                  </p>
                </section>
              )}

              {/* STEP 2: DETAIL PEMBAYARAN */}
              {step === 2 && order && (
                <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(16,43,85,.08)] sm:p-8">
                  <div className="grid gap-6 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.3fr)]">
                    {/* Kiri: Ringkasan Paket + Countdown */}
                    <div className="space-y-4 rounded-2xl border border-slate-200 bg-[#fbfdff] p-5">
                      <h2 className="text-base font-extrabold text-public-navy">
                        Ringkasan Pesanan
                      </h2>

                      <div className="rounded-2xl bg-gradient-to-br from-[#104A9B] to-[#2788E8] p-4 text-white">
                        <p className="text-[11px] font-bold uppercase tracking-wide text-white/90">
                          {plan.subtitle}
                        </p>
                        <h3 className="mt-1 text-lg font-extrabold">Paket {order.planName}</h3>
                        <p className="mt-0.5 text-xs text-sky-100">
                          Durasi {order.durationMonths} bulan · Akses penuh seluruh program
                        </p>
                      </div>

                      <dl className="space-y-2 border-t border-slate-200 pt-3 text-xs sm:text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-slate-600">ID Transaksi</dt>
                          <dd className="font-mono font-bold text-public-navy">
                            {order.orderCode}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-slate-600">Harga Normal</dt>
                          <dd className="font-semibold text-public-navy">
                            {formatRupiah(order.normalPriceIdr)}
                          </dd>
                        </div>
                        {order.isPromoApplied && (
                          <div className="flex items-center justify-between gap-2 text-emerald-700">
                            <dt>Promo Pelanggan Baru</dt>
                            <dd className="font-bold">-{formatRupiah(order.discountIdr)}</dd>
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-slate-600">Biaya Layanan</dt>
                          <dd className="font-semibold text-emerald-700">Rp 0 (Gratis)</dd>
                        </div>
                      </dl>

                      <div className="flex items-center justify-between rounded-xl bg-sky-100/70 px-4 py-3 text-sm font-extrabold text-public-navy">
                        <span>Total Pembayaran</span>
                        <span className="text-base text-[#105fbe]">
                          {formatRupiah(order.totalIdr)}
                        </span>
                      </div>

                      <PaymentCountdownCard isExpired={isExpired} msRemaining={msRemaining} />
                    </div>

                    {/* Kanan: Detail Pembayaran (VA atau QRIS) */}
                    <PaymentInstructionPanel
                      order={order}
                      isExpired={isExpired}
                      copiedVa={copiedVa}
                      activeGuideTab={activeGuideTab}
                      onCopyVa={handleCopyVa}
                      onChangeGuideTab={setActiveGuideTab}
                      onRestart={() => {
                        setOrder(null);
                        syncNow();
                        setStep(1);
                      }}
                      onBack={() => setStep(1)}
                      allowLocalSimulation={allowLocalSimulation}
                      simulating={simulating}
                      onSimulateWebhook={handleSimulateWebhook}
                      error={error}
                    />
                  </div>

                  <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-slate-500">
                    <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
                    Pembayaran Aman &amp; Terenkripsi
                  </p>
                </section>
              )}

              {/* STEP 3: PEMBAYARAN BERHASIL */}
              {step === 3 && order && (
                <PaymentSuccessCard
                  order={order}
                  subtitleNode={
                    <>
                      Langganan{" "}
                      <strong className="text-public-navy">
                        Paket {order.planName} ({order.durationMonths} Bulan)
                      </strong>{" "}
                      telah dikonfirmasi dan aktif di akunmu.
                    </>
                  }
                  extraDetailRows={[
                    { label: "Paket Berlangganan", value: `Paket ${order.planName}` },
                    { label: "Durasi Paket", value: `${order.durationMonths} Bulan` },
                    ...(effectiveExpiresAt
                      ? [
                          {
                            label: "Masa Aktif Hingga",
                            value: formatPaidAtWib(effectiveExpiresAt),
                          },
                        ]
                      : []),
                  ]}
                  bannerTitle="Subscription Anda sudah aktif."
                  bannerSubtitle="Seluruh program pembelajaran premium BakatKita kini terbuka dan siap dipelajari."
                  secondaryHref="/roadmap"
                  secondaryLabel="Lihat Learning Roadmap"
                  primaryHref="/dashboard"
                  primaryLabel="Buka Dashboard & Mulai Belajar"
                />
              )}
            </>
          )}
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
