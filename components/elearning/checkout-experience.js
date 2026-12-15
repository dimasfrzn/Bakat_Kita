"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useState } from "react";
import {
  Landmark,
  LoaderCircle,
  LockKeyhole,
  QrCode,
} from "lucide-react";
import LandingHeader from "@/components/landing-page/landing-header";
import PublicFooter from "@/components/landing-page/public-footer";
import {
  CheckoutStepper,
  formatRupiah,
  PaymentCountdownCard,
  PaymentInstructionPanel,
  PaymentSuccessCard,
} from "@/components/elearning/checkout-shared-ui";
import {
  getBankMeta,
  QRIS_METHOD_INFO,
  VIRTUAL_ACCOUNT_BANKS,
} from "@/lib/elearning/payment-instructions";
import { useCheckoutPaymentFlow } from "@/hooks/use-checkout-payment-flow";

export default function CheckoutExperience({
  slug,
  program,
  existingPaidOrder,
  activePendingOrder = null,
  allowLocalSimulation = false,
}) {
  const initialOrder = existingPaidOrder || activePendingOrder || null;
  const [order, setOrder] = useState(initialOrder);
  const [step, setStep] = useState(() => {
    if (existingPaidOrder?.status === "PAID") return 3;
    if (activePendingOrder?.status === "PENDING") return 2;
    return 1;
  });

  const [selectedMethod, setSelectedMethod] = useState(
    initialOrder?.paymentMethod || "VIRTUAL_ACCOUNT"
  );
  const [selectedBank, setSelectedBank] = useState(
    initialOrder?.bankCode && initialOrder.bankCode !== "QRIS"
      ? initialOrder.bankCode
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
      pollUrlBuilder: (code) => `/api/orders/${encodeURIComponent(code)}`,
      extractOrder: (data) => data?.order || null,
      onOrderUpdate: (nextOrder) => {
        setOrder(nextOrder);
      },
      onPaid: () => {
        setStep(3);
      },
    });

  async function handlePayNow() {
    if (!program || submitting) return;
    setError("");
    setSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          programSlug: program.slug,
          paymentMethod: selectedMethod,
          bankCode: selectedMethod === "VIRTUAL_ACCOUNT" ? selectedBank : "QRIS",
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.success || !payload.order) {
        throw new Error(payload?.message || "Gagal membuat transaksi pembayaran.");
      }

      setOrder(payload.order);
      setActiveGuideTab(0);
      syncNow();
      setStep(payload.order.status === "PAID" ? 3 : 2);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal membuat transaksi pembayaran.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSimulateWebhook() {
    if (!order?.orderCode || simulating) return;
    setError("");
    setSimulating(true);
    try {
      const res = await fetch("/api/payments/simulate", {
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
        throw new Error(data?.message || "Simulasi pembayaran gagal diproses.");
      }
      setOrder(data.order);
      syncNow();
      setStep(3);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Simulasi pembayaran gagal diproses.");
    } finally {
      setSimulating(false);
    }
  }

  const bankMeta = order?.bankCode ? getBankMeta(order.bankCode) : null;

  return (
    <div className="public-site flex min-h-screen flex-col bg-[#f4f8ff]">
      <Suspense fallback={<div className="h-[77px] border-b border-slate-200 bg-white" />}>
        <LandingHeader />
      </Suspense>

      <main className="flex-1 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <div className="mx-auto max-w-5xl">
          {!program ? (
            <section className="rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm">
              <h1 className="text-2xl font-extrabold text-public-navy">
                Program tidak ditemukan
              </h1>
              <p className="mt-2 text-sm text-slate-600">
                Program dengan slug &ldquo;{slug}&rdquo; tidak tersedia atau sudah tidak aktif.
              </p>
              <Link
                href="/program-belajar"
                className="mt-5 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white hover:bg-[#0b4f9c]"
              >
                Kembali ke Katalog Program
              </Link>
            </section>
          ) : (
            <>
              <div className="mb-6 text-center">
                <h1 className="text-2xl font-extrabold tracking-tight text-public-navy sm:text-3xl">
                  {step === 1
                    ? "Metode Pembayaran"
                    : step === 2
                      ? `Pembayaran via ${
                          order?.paymentMethod === "QRIS"
                            ? "QRIS"
                            : bankMeta?.shortName || order?.bankCode || "Virtual Account"
                        }`
                      : "Pembayaran Berhasil"}
                </h1>
                <p className="mt-1.5 text-sm text-slate-600">
                  {step === 1
                    ? `Selesaikan pendaftaran Anda untuk mulai belajar ${program.title}.`
                    : step === 2
                      ? "Selesaikan pembayaran sebelum batas waktu berakhir agar program otomatis aktif."
                      : `Pembayaran untuk program ${program.title} telah dikonfirmasi.`}
                </p>
              </div>

              <CheckoutStepper currentStep={step} />

              {/* STEP 1: PILIH METODE PEMBAYARAN */}
              {step === 1 && (
                <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(16,43,85,.08)] sm:p-8">
                  <div className="grid gap-6 lg:grid-cols-[minmax(0,.95fr)_minmax(0,1.25fr)]">
                    {/* Ringkasan Pesanan */}
                    <div className="rounded-2xl border border-slate-200 bg-[#fbfdff] p-5">
                      <h2 className="text-base font-extrabold text-public-navy">
                        Ringkasan Pesanan
                      </h2>
                      <div className="mt-4 overflow-hidden rounded-xl border border-slate-200 bg-white">
                        <div className="relative aspect-[16/10] w-full bg-sky-50">
                          <Image
                            src={program.image}
                            alt={program.title}
                            fill
                            sizes="(max-width: 1024px) 100vw, 400px"
                            className="object-cover"
                          />
                        </div>
                      </div>
                      <h3 className="mt-4 text-base font-bold text-public-navy">
                        {program.title}
                      </h3>
                      <dl className="mt-4 space-y-2.5 border-t border-slate-200 pt-4 text-sm">
                        <div className="flex items-center justify-between text-slate-600">
                          <dt>Harga program</dt>
                          <dd className="font-semibold text-public-navy">
                            {formatRupiah(program.price)}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between text-slate-600">
                          <dt>Biaya layanan</dt>
                          <dd className="font-semibold text-emerald-700">Rp 0 (Gratis)</dd>
                        </div>
                        <div className="flex items-center justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-public-navy">
                          <dt>Total Pembayaran</dt>
                          <dd className="text-[#105fbe]">{formatRupiah(program.price)}</dd>
                        </div>
                      </dl>
                    </div>

                    {/* Pilih Metode Pembayaran (VA + QRIS) */}
                    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5">
                      <div>
                        <h2 className="text-base font-extrabold text-public-navy">
                          Pilih Metode Pembayaran
                        </h2>

                        {/* Transfer Bank (Virtual Account) */}
                        <div className="mt-4">
                          <p className="flex items-center gap-2 text-xs font-bold text-slate-700">
                            <Landmark className="h-4 w-4 text-public-royal" aria-hidden="true" />
                            Transfer Bank (Virtual Account)
                          </p>
                          <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                            {VIRTUAL_ACCOUNT_BANKS.map((bank) => {
                              const active =
                                selectedMethod === "VIRTUAL_ACCOUNT" &&
                                selectedBank === bank.code;
                              return (
                                <button
                                  key={bank.code}
                                  type="button"
                                  onClick={() => {
                                    setSelectedMethod("VIRTUAL_ACCOUNT");
                                    setSelectedBank(bank.code);
                                  }}
                                  aria-pressed={active}
                                  className={`flex h-14 items-center justify-center rounded-xl border px-3 py-2 transition ${
                                    active
                                      ? "border-[#105fbe] bg-sky-50/70 ring-2 ring-[#105fbe]/25"
                                      : "border-slate-200 bg-white hover:border-sky-300"
                                  }`}
                                >
                                  <Image
                                    src={bank.logo}
                                    alt={bank.name}
                                    width={84}
                                    height={32}
                                    className="max-h-7 w-auto object-contain mix-blend-multiply"
                                  />
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* QRIS */}
                        <div className="mt-5">
                          <p className="flex items-center gap-2 text-xs font-bold text-slate-700">
                            <QrCode className="h-4 w-4 text-public-royal" aria-hidden="true" />
                            QRIS (Semua E-Wallet &amp; Mobile Banking)
                          </p>
                          <button
                            type="button"
                            onClick={() => setSelectedMethod("QRIS")}
                            aria-pressed={selectedMethod === "QRIS"}
                            className={`mt-2.5 flex w-full flex-col gap-3 rounded-2xl border p-4 text-left transition sm:flex-row sm:items-center sm:justify-between ${
                              selectedMethod === "QRIS"
                                ? "border-[#105fbe] bg-sky-50/70 ring-2 ring-[#105fbe]/25"
                                : "border-slate-200 bg-white hover:border-sky-300"
                            }`}
                          >
                            <div className="flex items-center gap-3.5">
                              <span className="flex h-11 w-16 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white px-2">
                                <Image
                                  src={QRIS_METHOD_INFO.logo}
                                  alt="QRIS"
                                  width={56}
                                  height={24}
                                  className="max-h-6 w-auto object-contain mix-blend-multiply"
                                />
                              </span>
                              <div>
                                <p className="text-sm font-bold text-public-navy">
                                  Bayar dengan QRIS
                                </p>
                                <p className="mt-0.5 text-xs leading-5 text-slate-600">
                                  {QRIS_METHOD_INFO.description}
                                </p>
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-1.5">
                              {QRIS_METHOD_INFO.supportedLogos.map((wallet) => (
                                <span
                                  key={wallet.name}
                                  className="flex h-7 w-11 items-center justify-center rounded-md border border-slate-200 bg-white px-1"
                                >
                                  <Image
                                    src={wallet.src}
                                    alt={wallet.name}
                                    width={36}
                                    height={16}
                                    className="max-h-4 w-auto object-contain mix-blend-multiply"
                                  />
                                </span>
                              ))}
                            </div>
                          </button>
                        </div>

                        {error && (
                          <p
                            role="alert"
                            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
                          >
                            {error}
                          </p>
                        )}
                      </div>

                      <div className="mt-6 border-t border-slate-100 pt-5">
                        <button
                          type="button"
                          onClick={handlePayNow}
                          disabled={submitting}
                          className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] disabled:opacity-60"
                        >
                          {submitting && (
                            <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                          )}
                          {submitting ? "Membuat Instruksi Pembayaran..." : "Bayar Sekarang"}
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
                </section>
              )}

              {/* STEP 2: DETAIL PEMBAYARAN & COUNTDOWN */}
              {step === 2 && order && (
                <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_14px_40px_rgba(16,43,85,.08)] sm:p-8">
                  <div className="grid gap-6 lg:grid-cols-[minmax(0,.9fr)_minmax(0,1.3fr)]">
                    {/* Kiri: Ringkasan Pesanan + Countdown */}
                    <div className="space-y-4 rounded-2xl border border-slate-200 bg-[#fbfdff] p-5">
                      <h2 className="text-base font-extrabold text-public-navy">
                        Ringkasan Pesanan
                      </h2>
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-200 bg-sky-50">
                        <Image
                          src={program.image}
                          alt={program.title}
                          fill
                          sizes="(max-width: 1024px) 100vw, 380px"
                          className="object-cover"
                        />
                      </div>
                      <h3 className="text-base font-bold text-public-navy">
                        {program.title}
                      </h3>

                      <dl className="space-y-2 border-t border-slate-200 pt-3 text-xs sm:text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-slate-600">ID Transaksi</dt>
                          <dd className="font-mono font-bold text-public-navy">
                            {order.orderCode}
                          </dd>
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <dt className="text-slate-600">Harga Program</dt>
                          <dd className="font-semibold text-public-navy">
                            {formatRupiah(order.originalPriceIdr)}
                          </dd>
                        </div>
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
                      Pembayaran untuk program{" "}
                      <strong className="text-public-navy">{program.title}</strong> telah
                      dikonfirmasi.
                    </>
                  }
                  bannerTitle="Program Anda sudah aktif."
                  bannerSubtitle="Anda sekarang dapat langsung mulai belajar."
                  secondaryHref={`/program-belajar/${encodeURIComponent(program.slug)}`}
                  secondaryLabel="Kembali ke Detail Program"
                  primaryHref="/dashboard"
                  primaryLabel="Mulai Belajar"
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
