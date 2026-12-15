"use client";

import Link from "next/link";
import { useState } from "react";
import { Calendar, Check, Crown, FileText, LoaderCircle, LockKeyhole, ShieldCheck } from "lucide-react";
import {
  CheckoutStepper,
  formatRupiah,
  PaymentCountdownCard,
  PaymentInstructionPanel,
  PaymentMethodSelector,
  PaymentSuccessCard,
} from "@/components/elearning/checkout-shared-ui";
import { useCheckoutPaymentFlow } from "@/hooks/use-checkout-payment-flow";

export default function CvCheckoutExperience({
  plan,
  activeSubscription = null,
  initialPendingOrder = null,
  allowLocalSimulation = false,
}) {
  const [order, setOrder] = useState(initialPendingOrder || null);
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
      pollUrlBuilder: (code) => `/api/review-cv/orders/${encodeURIComponent(code)}`,
      extractOrder: (json) => json?.data || null,
      onOrderUpdate: (nextOrder) => {
        if (
          nextOrder.status === "PAID" ||
          nextOrder.status === "EXPIRED" ||
          nextOrder.status === "CANCELLED" ||
          nextOrder.status === "FAILED"
        ) {
          setOrder(nextOrder);
        }
      },
      onPaid: () => {
        setStep(3);
      },
    });

  async function handleCreateOrder() {
    if (!plan || submitting) return;
    setSubmitting(true);
    setError("");
    try {
      const res = await fetch("/api/review-cv/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: plan.slug,
          paymentMethod: selectedMethod,
          bankCode: selectedMethod === "VIRTUAL_ACCOUNT" ? selectedBank : "QRIS",
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.message || "Order Review CV AI belum dapat dibuat.");
        return;
      }
      setOrder(json.data);
      setActiveGuideTab(0);
      syncNow();
      setStep(json.data?.status === "PAID" ? 3 : 2);
    } catch {
      setError("Koneksi gagal saat membuat order pembayaran.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSimulatePaid() {
    if (!order?.orderCode || simulating) return;
    setSimulating(true);
    setError("");
    try {
      const res = await fetch("/api/review-cv/payments/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderCode: order.orderCode }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.message || "Simulasi pembayaran gagal.");
        return;
      }
      const detailRes = await fetch(`/api/review-cv/orders/${encodeURIComponent(order.orderCode)}`, {
        cache: "no-store",
      });
      const detailJson = await detailRes.json().catch(() => null);
      if (!detailRes.ok || !detailJson?.success || !detailJson?.data) {
        setError("Pembayaran diproses, tetapi status order terbaru belum dapat dimuat.");
        return;
      }
      setOrder(detailJson.data);
      syncNow();
      if (detailJson.data.status === "PAID") {
        setStep(3);
      } else if (detailJson.data.status === "EXPIRED") {
        setError("Order telah kedaluwarsa.");
      }
    } catch {
      setError("Koneksi gagal saat memverifikasi pembayaran.");
    } finally {
      setSimulating(false);
    }
  }

  function handleBackToMethod() {
    setError("");
    setStep(1);
  }

  function handleRestartTransaction() {
    setOrder(null);
    setActiveGuideTab(0);
    setError("");
    syncNow();
    setStep(1);
  }

  if (!plan) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-16 text-center">
        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h1 className="text-xl font-extrabold text-public-navy">Paket Review CV AI Tidak Ditemukan</h1>
          <p className="mt-2 text-sm text-slate-600">
            Silakan pilih paket Starter, Professional, atau Ultimate dari halaman Review CV AI.
          </p>
          <Link
            href="/review-cv-ai#paket-review-cv"
            className="mt-6 inline-flex h-11 items-center rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white"
          >
            Kembali ke Review CV AI
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-[calc(100vh-140px)] bg-gradient-to-b from-[#f3f8ff] via-white to-white px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <div className="mx-auto max-w-4xl">
        <div className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-[0_20px_50px_rgba(16,43,85,0.08)] sm:p-8">
          <div className="text-center">
            <h1 className="text-2xl font-extrabold text-public-navy sm:text-[1.75rem]">
              {step === 1
                ? "Metode Pembayaran"
                : step === 2
                  ? "Detail Pembayaran"
                  : "Pembayaran Berhasil"}
            </h1>
            <p className="mt-1.5 text-xs text-slate-600 sm:text-sm">
              Selesaikan pembayaran paket Review CV AI {plan.name} untuk mulai menganalisis CV Anda.
            </p>
          </div>

          <div className="mt-5">
            <CheckoutStepper currentStep={step} />
          </div>

          {activeSubscription && step === 1 && (
            <div className="mb-5 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-public-navy">
              Anda sudah memiliki paket aktif (<strong>{activeSubscription.planName}</strong>).{" "}
              <Link href="/review-cv-ai/workspace" className="font-extrabold text-[#105fbe] underline">
                Buka Workspace Review CV AI
              </Link>
            </div>
          )}

          {step === 1 && (
            <div className="grid gap-5 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
              {/* Ringkasan Pesanan */}
              <div className="rounded-2xl border border-slate-200 bg-[#f8fbff] p-5">
                <h2 className="text-sm font-extrabold text-public-navy sm:text-base">
                  Ringkasan Pesanan
                </h2>

                <div className="mt-4 rounded-2xl bg-gradient-to-br from-[#104A9B] to-[#2788E8] p-4 text-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-white/90">
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      Paket Review CV AI
                    </span>
                    {plan.badgeText && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-300 px-2.5 py-0.5 text-[10px] font-extrabold text-slate-950">
                        <Crown className="h-3 w-3" aria-hidden="true" />
                        {plan.badgeText}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-xl font-extrabold">{plan.name}</h3>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-sky-100">
                    <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                    {plan.quotaLimit === null ? "Unlimited (Fair-Use)" : `${plan.quotaLimit}x Review CV`} · Masa aktif{" "}
                    {plan.durationDays} hari
                  </p>
                </div>

                <ul className="mt-4 space-y-2 text-xs text-slate-600">
                  {plan.features.slice(0, 4).map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>

                <dl className="mt-4 space-y-2 border-t border-slate-200 pt-4 text-xs sm:text-sm">
                  <div className="flex items-center justify-between text-slate-600">
                    <dt>Harga Paket</dt>
                    <dd className="font-semibold text-public-navy">{formatRupiah(plan.priceIdr)}</dd>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <dt>Biaya Layanan</dt>
                    <dd className="font-semibold text-emerald-700">Rp 0 (Gratis)</dd>
                  </div>
                  <div className="flex items-center justify-between rounded-xl bg-sky-100/80 px-3.5 py-2.5 text-sm font-extrabold text-public-navy">
                    <dt>Total Pembayaran</dt>
                    <dd className="text-[#105fbe]">{formatRupiah(plan.priceIdr)}</dd>
                  </div>
                </dl>
              </div>

              {/* Pilih Metode Pembayaran */}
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
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleCreateOrder}
                    className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white shadow-[0_10px_22px_rgba(16,95,190,.24)] transition hover:bg-[#0b4f9c] disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                        Memproses...
                      </>
                    ) : (
                      "Bayar Sekarang"
                    )}
                  </button>
                  <p className="text-center text-[11px] text-slate-500">
                    Dengan melanjutkan, Anda menyetujui Syarat &amp; Ketentuan BakatKita.
                  </p>
                </div>
              </div>
            </div>
          )}

          {step === 2 && order && (
            <div className="grid gap-5 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-[#f8fbff] p-5">
                <h2 className="text-sm font-extrabold text-public-navy">Ringkasan Pesanan</h2>
                <dl className="space-y-2 text-xs">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-600">Kode Order</dt>
                    <dd className="font-mono font-bold text-public-navy">{order.orderCode}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-600">Paket</dt>
                    <dd className="font-bold text-public-navy">Review CV AI {plan.name}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-600">Total Pembayaran</dt>
                    <dd className="text-sm font-extrabold text-[#105fbe]">
                      {formatRupiah(order.totalIdr)}
                    </dd>
                  </div>
                </dl>

                <PaymentCountdownCard isExpired={isExpired} msRemaining={msRemaining} />
              </div>

              <PaymentInstructionPanel
                order={order}
                isExpired={isExpired}
                copiedVa={copiedVa}
                activeGuideTab={activeGuideTab}
                onCopyVa={handleCopyVa}
                onChangeGuideTab={setActiveGuideTab}
                onRestart={handleRestartTransaction}
                onBack={handleBackToMethod}
                allowLocalSimulation={allowLocalSimulation}
                simulating={simulating}
                onSimulateWebhook={handleSimulatePaid}
                error={error}
              />
            </div>
          )}

          {step === 3 && order && order.status === "PAID" && (
            <PaymentSuccessCard
              order={order}
              subtitleNode={
                <>
                  Paket <strong className="text-public-navy">Review CV AI {plan.name}</strong> telah aktif
                  untuk akun Anda.
                </>
              }
              extraDetailRows={[
                {
                  label: "Paket",
                  value: `Review CV AI ${plan.name} (${plan.durationDays} hari)`,
                },
              ]}
              bannerTitle="Paket Review CV AI Aktif!"
              bannerSubtitle="Anda sudah dapat mengunggah CV dan menjalankan analisis AI di workspace."
              primaryHref="/review-cv-ai/workspace"
              primaryLabel="Buka Workspace Review CV AI"
              secondaryHref="/profile?tab=transaksi"
              secondaryLabel="Lihat Riwayat Transaksi"
            />
          )}

          <div className="mt-6 flex items-center justify-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <LockKeyhole className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
            <span>Pembayaran Aman &amp; Terenkripsi</span>
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
          </div>
        </div>
      </div>
    </main>
  );
}
