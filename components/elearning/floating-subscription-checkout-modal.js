"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Check, Crown, LockKeyhole, Sparkles } from "lucide-react";
import {
  CheckoutModalShell,
  PaymentCountdownCard,
  PaymentInstructionPanel,
  PaymentMethodSelector,
  PaymentSuccessCard,
  formatPaidAtWib,
  formatRupiah,
} from "@/components/elearning/checkout-shared-ui";
import { getPaymentDisplayMeta } from "@/lib/elearning/payment-instructions";
import { useCheckoutPaymentFlow } from "@/hooks/use-checkout-payment-flow";
import { useModalLock } from "@/hooks/use-modal-lock";

/**
 * Floating dark-backdrop payment modal for both Subscription Program Belajar
 * and Subscription Review CV AI, matching the single-program checkout modal UX.
 */
export default function FloatingSubscriptionCheckoutModal({
  mode = "program-subscription",
  plan,
  isOpen,
  onClose,
  onSuccess,
  allowLocalSimulation,
}) {
  if (!isOpen || !plan) return null;
  const planKey = `${mode}-${plan.slug || plan.id}`;

  return (
    <FloatingSubscriptionCheckoutModalContent
      key={planKey}
      mode={mode}
      plan={plan}
      onClose={onClose}
      onSuccess={onSuccess}
      allowLocalSimulationProp={allowLocalSimulation}
    />
  );
}

function FloatingSubscriptionCheckoutModalContent({
  mode,
  plan,
  onClose,
  onSuccess,
  allowLocalSimulationProp,
}) {
  const router = useRouter();
  const isCvReview = mode === "cv-review";

  const [step, setStep] = useState(1);
  const [selectedMethod, setSelectedMethod] = useState("VIRTUAL_ACCOUNT");
  const [selectedBank, setSelectedBank] = useState("BCA");
  const [submitting, setSubmitting] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [error, setError] = useState("");
  const [order, setOrder] = useState(null);
  const [activeSubscription, setActiveSubscription] = useState(null);
  const [activeGuideTab, setActiveGuideTab] = useState(0);
  const [allowLocalSimulation, setAllowLocalSimulation] = useState(() => {
    if (typeof allowLocalSimulationProp === "boolean") {
      return allowLocalSimulationProp;
    }
    if (process.env.NODE_ENV !== "production") return true;
    if (typeof window !== "undefined") {
      const host = window.location.hostname;
      return host === "localhost" || host === "127.0.0.1";
    }
    return false;
  });

  // Fetch status context (active subscription notice + server-side simulationEnabled flag)
  useEffect(() => {
    let active = true;
    const statusUrl = isCvReview ? "/api/review-cv/status" : "/api/subscriptions/status";
    fetch(statusUrl, {
      cache: "no-store",
      credentials: "same-origin",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!active || !payload?.success) return;
        const data = payload.data || payload;
        if (!isCvReview) {
          setActiveSubscription(data);
        }
        if (typeof data?.simulationEnabled === "boolean") {
          setAllowLocalSimulation(data.simulationEnabled);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isCvReview]);

  useModalLock({ isOpen: true, onClose });

  const { msRemaining, isExpired, copiedVa, copyText: handleCopyVa, syncNow } =
    useCheckoutPaymentFlow({
      order,
      isActiveStep: step === 2,
      pollUrlBuilder: (code) =>
        isCvReview
          ? `/api/review-cv/orders/${encodeURIComponent(code)}`
          : `/api/subscriptions/orders/${encodeURIComponent(code)}`,
      extractOrder: (json) => (isCvReview ? json?.data : json?.order) || null,
      onOrderUpdate: (nextOrder, json) => {
        setOrder(nextOrder);
        if (!isCvReview && json?.activeSubscription) {
          setActiveSubscription(json.activeSubscription);
        }
      },
      onPaid: (nextOrder) => {
        setStep(3);
        onSuccess?.(nextOrder);
      },
    });

  const planSlug = plan.slug || plan.id;
  const displayMeta = order
    ? getPaymentDisplayMeta(order.paymentMethod, order.bankCode)
    : null;

  const effectivePriceIdr = Number(
    plan.effectivePriceIdr ?? plan.priceIdr ?? 0
  );
  const normalPriceIdr = Number(plan.normalPriceIdr ?? effectivePriceIdr);
  const showPromoStrike = Boolean(
    plan.showStrike && normalPriceIdr > effectivePriceIdr
  );

  const effectiveExpiresAt =
    activeSubscription?.effectiveExpiresAt ||
    activeSubscription?.currentPlan?.expiresAt ||
    null;

  async function handleCreateOrder() {
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      const endpoint = isCvReview
        ? "/api/review-cv/orders"
        : "/api/subscriptions/orders";
      const payload = isCvReview
        ? {
            planId: planSlug,
            paymentMethod: selectedMethod,
            bankCode: selectedMethod === "VIRTUAL_ACCOUNT" ? selectedBank : "QRIS",
          }
        : {
            planSlug,
            paymentMethod: selectedMethod,
            bankCode: selectedMethod === "VIRTUAL_ACCOUNT" ? selectedBank : "QRIS",
          };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });

      if (res.status === 401) {
        const nextUrl =
          typeof window !== "undefined"
            ? `${window.location.pathname}${window.location.hash}`
            : isCvReview
              ? "/review-cv-ai#paket-review-cv"
              : "/program#paket-langganan";
        onClose?.();
        router.push(`/login?next=${encodeURIComponent(nextUrl)}`);
        return;
      }

      const json = await res.json().catch(() => null);
      const nextOrder = isCvReview ? json?.data : json?.order;

      if (!res.ok || !json?.success || !nextOrder) {
        setError(
          json?.message ||
            (isCvReview
              ? "Order Review CV AI belum dapat dibuat."
              : "Gagal membuat transaksi subscription.")
        );
        return;
      }

      setOrder(nextOrder);
      setActiveGuideTab(0);
      syncNow();
      if (nextOrder.status === "PAID") {
        setStep(3);
        onSuccess?.(nextOrder);
      } else {
        setStep(2);
      }
    } catch {
      setError("Koneksi gagal saat membuat order pembayaran.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSimulateWebhook() {
    if (!order?.orderCode || simulating) return;
    setError("");
    setSimulating(true);
    try {
      const endpoint = isCvReview
        ? "/api/review-cv/payments/simulate"
        : "/api/subscriptions/payments/simulate";
      const payload = isCvReview
        ? { orderCode: order.orderCode }
        : {
            orderCode: order.orderCode,
            gatewayTrxId: order.gatewayTrxId,
            amountIdr: order.totalIdr,
          };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(payload),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.message || "Simulasi pembayaran gagal.");
        return;
      }

      if (isCvReview) {
        const detailRes = await fetch(
          `/api/review-cv/orders/${encodeURIComponent(order.orderCode)}`,
          { cache: "no-store", credentials: "same-origin" }
        );
        const detailJson = await detailRes.json().catch(() => null);
        const paidOrder = detailJson?.data || {
          ...order,
          status: "PAID",
          paidAt: new Date().toISOString(),
        };
        setOrder(paidOrder);
        syncNow();
        onSuccess?.(paidOrder);
      } else {
        if (json.order) {
          setOrder(json.order);
          syncNow();
          onSuccess?.(json.order);
        }
        if (json.activeSubscription) {
          setActiveSubscription(json.activeSubscription);
        }
      }
      setStep(3);
    } catch {
      setError("Simulasi pembayaran gagal diproses.");
    } finally {
      setSimulating(false);
    }
  }

  return (
    <CheckoutModalShell
      titleId="sub-checkout-modal-title"
      step={step}
      stage1Subtitle={
        isCvReview
          ? `Selesaikan pembayaran untuk mengaktifkan paket Review CV AI ${plan.duration}.`
          : `Selesaikan pembayaran untuk mengaktifkan ${plan.duration} akses penuh seluruh program.`
      }
      displayMeta={displayMeta}
      onClose={onClose}
    >
      {/* STAGE 1: METODE PEMBAYARAN */}
        {step === 1 && (
          <div className="p-5 sm:p-7">
            {!isCvReview && activeSubscription?.hasActiveSubscription && (
              <div className="mb-5 rounded-2xl border border-sky-200 bg-sky-50/90 px-4 py-3 text-xs leading-5 text-slate-700">
                <p className="font-bold text-[#105fbe]">
                  Perpanjangan Paket Berlangganan Aktif
                </p>
                <p className="mt-0.5">
                  Subscription kamu aktif hingga{" "}
                  <strong className="text-public-navy">
                    {formatPaidAtWib(effectiveExpiresAt)}
                  </strong>
                  . Durasi paket baru ({plan.duration}) akan diakumulasi setelah tanggal
                  tersebut.
                </p>
              </div>
            )}

            <div className="grid gap-5 md:grid-cols-[minmax(0,.92fr)_minmax(0,1.25fr)]">
              {/* KOLOM KIRI: RINGKASAN PESANAN */}
              <div className="rounded-2xl border border-slate-200 bg-[#fbfdff] p-4 sm:p-5">
                <h3 className="text-sm font-extrabold text-public-navy sm:text-base">
                  Ringkasan Pesanan
                </h3>

                <div
                  className={`mt-3 rounded-2xl p-4 text-white ${
                    plan.headerGradientClass || "bg-[#105fbe]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20">
                        {isCvReview ? (
                          <Sparkles className="h-4 w-4" aria-hidden="true" />
                        ) : (
                          <Calendar className="h-4 w-4" aria-hidden="true" />
                        )}
                      </span>
                      <div>
                        <p className="text-base font-extrabold leading-tight">
                          {plan.duration}
                        </p>
                        <p className="text-xs text-white/90">{plan.subtitle}</p>
                      </div>
                    </div>
                    {plan.badge && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#facc15] px-2.5 py-0.5 text-[10px] font-extrabold text-[#422006]">
                        <Crown className="h-3 w-3" aria-hidden="true" />
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-3 text-xl font-extrabold">
                    {plan.offerPrice || formatRupiah(effectivePriceIdr)}
                  </p>
                  {plan.equivalent && (
                    <p className="text-[11px] text-white/90">{plan.equivalent}</p>
                  )}
                </div>

                {Array.isArray(plan.features) && plan.features.length > 0 && (
                  <ul className="mt-4 space-y-1.5 text-xs text-slate-600">
                    {plan.features.slice(0, 5).map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <Check
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0ea5a4]"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <dl className="mt-4 space-y-2 border-t border-slate-200 pt-3 text-xs sm:text-sm">
                  {showPromoStrike && (
                    <div className="flex items-center justify-between text-slate-500">
                      <dt>Harga normal</dt>
                      <dd className="line-through">{formatRupiah(normalPriceIdr)}</dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-slate-600">
                    <dt>Harga paket</dt>
                    <dd className="font-semibold text-public-navy">
                      {plan.offerPrice || formatRupiah(effectivePriceIdr)}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <dt>Biaya layanan</dt>
                    <dd className="font-semibold text-emerald-700">Rp 0 (Gratis)</dd>
                  </div>
                </dl>

                <div className="mt-3 flex items-center justify-between rounded-xl bg-sky-100/70 px-3.5 py-2.5 text-sm font-extrabold text-public-navy">
                  <span>Total Pembayaran</span>
                  <span className="text-[#105fbe]">
                    {plan.offerPrice || formatRupiah(effectivePriceIdr)}
                  </span>
                </div>
              </div>

              {/* KOLOM KANAN: PILIH METODE PEMBAYARAN */}
              <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
                <div>
                  <PaymentMethodSelector
                    selectedMethod={selectedMethod}
                    selectedBank={selectedBank}
                    onSelectMethod={(method) => {
                      setError("");
                      setSelectedMethod(method);
                    }}
                    onSelectBank={(bank) => {
                      setError("");
                      setSelectedBank(bank);
                    }}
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

                <div className="mt-6 pt-4">
                  <button
                    type="button"
                    onClick={handleCreateOrder}
                    disabled={submitting}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-gradient-to-br from-[#00D2FF] via-[#0A98FF] to-[#005CE6] px-5 text-sm font-bold text-white shadow-[0_8px_22px_rgba(0,115,255,0.28)] transition hover:brightness-95 active:scale-[0.99] disabled:opacity-60"
                  >
                    {submitting ? "Memproses Transaksi..." : "Bayar Sekarang"}
                  </button>
                  <p className="mt-2.5 text-center text-[11px] text-slate-500">
                    Dengan melanjutkan, Anda menyetujui Syarat &amp; Ketentuan BakatKita.
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-slate-500">
              <LockKeyhole className="h-3.5 w-3.5" aria-hidden="true" />
              Pembayaran Aman &amp; Terenkripsi
            </p>
          </div>
        )}

        {/* STAGE 2: DETAIL PEMBAYARAN */}
        {step === 2 && order && (
          <div className="p-5 sm:p-7">
            <div className="grid gap-5 md:grid-cols-[minmax(0,.88fr)_minmax(0,1.32fr)]">
              <div className="space-y-3.5 rounded-2xl border border-slate-200 bg-[#fbfdff] p-4 sm:p-5">
                <h3 className="text-sm font-extrabold text-public-navy sm:text-base">
                  Ringkasan Pesanan
                </h3>
                <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                  <p className="text-xs font-semibold text-slate-500">
                    {isCvReview ? "Paket Review CV AI" : "Paket Langganan"}
                  </p>
                  <p className="mt-0.5 text-sm font-extrabold text-public-navy">
                    {order.planName || plan.duration}
                  </p>
                  <p className="mt-1 text-base font-extrabold text-[#105fbe]">
                    {formatRupiah(order.totalIdr)}
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-slate-500">
                    {order.orderCode}
                  </p>
                </div>

                <PaymentCountdownCard isExpired={isExpired} msRemaining={msRemaining} />
              </div>

              <PaymentInstructionPanel
                order={order}
                isExpired={isExpired}
                copiedVa={copiedVa}
                activeGuideTab={activeGuideTab}
                onCopyVa={handleCopyVa}
                onChangeGuideTab={setActiveGuideTab}
                onRestart={() => {
                  setOrder(null);
                  setError("");
                  syncNow();
                  setStep(1);
                }}
                onBack={() => {
                  setError("");
                  setStep(1);
                }}
                allowLocalSimulation={allowLocalSimulation}
                simulating={simulating}
                onSimulateWebhook={handleSimulateWebhook}
                error={error}
              />
            </div>
          </div>
        )}

        {/* STAGE 3: PEMBAYARAN BERHASIL */}
        {step === 3 && order && (
          <div className="p-5 sm:p-7">
            <PaymentSuccessCard
              inModal
              order={order}
              subtitleNode={
                isCvReview ? (
                  <>
                    Paket{" "}
                    <strong className="text-public-navy">
                      {order.planName || plan.duration}
                    </strong>{" "}
                    kini sudah aktif dan siap digunakan untuk analisis CV.
                  </>
                ) : (
                  <>
                    Paket{" "}
                    <strong className="text-public-navy">
                      {order.planName || plan.duration}
                    </strong>{" "}
                    kini sudah aktif.
                  </>
                )
              }
              extraDetailRows={
                isCvReview
                  ? [
                      {
                        label: "Paket Review CV AI",
                        value: order.planName || plan.duration,
                      },
                      {
                        label: "Kuota Analisis",
                        value:
                          (order.quotaLimit ?? order.quotaTotal) === null ||
                          (order.quotaLimit ?? order.quotaTotal) === undefined
                            ? "Unlimited"
                            : `${order.quotaLimit ?? order.quotaTotal}x Review CV`,
                      },
                      {
                        label: "Masa Aktif",
                        value: `${order.durationDays || 30} Hari`,
                      },
                    ]
                  : [
                      {
                        label: "Paket Langganan",
                        value: order.planName || plan.duration,
                      },
                      ...(effectiveExpiresAt
                        ? [
                            {
                              label: "Berlaku Hingga",
                              value: formatPaidAtWib(effectiveExpiresAt),
                            },
                          ]
                        : []),
                    ]
              }
              bannerTitle={
                isCvReview
                  ? "Workspace Review CV AI Sudah Aktif"
                  : "Akses Penuh Subscription Aktif"
              }
              bannerSubtitle={
                isCvReview
                  ? "Silakan unggah CV dan pilih target posisi karier untuk memulai analisis AI."
                  : "Seluruh program dan modul pembelajaran kini terbuka di My Learning."
              }
              secondaryHref="/profile"
              secondaryLabel="Buka Account Center"
              primaryHref={isCvReview ? "/review-cv-ai/workspace" : "/dashboard"}
              primaryLabel={
                isCvReview ? "Buka Workspace Review CV AI" : "Mulai Belajar Sekarang"
              }
            />
          </div>
        )}
    </CheckoutModalShell>
  );
}
