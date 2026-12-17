"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { LoaderCircle, LockKeyhole } from "lucide-react";
import {
  CheckoutModalShell,
  PaymentCountdownCard,
  PaymentInstructionPanel,
  PaymentMethodSelector,
  PaymentSuccessCard,
  formatRupiah,
} from "@/components/elearning/checkout-shared-ui";
import { getPaymentDisplayMeta } from "@/lib/elearning/payment-instructions";
import { useCheckoutPaymentFlow } from "@/hooks/use-checkout-payment-flow";
import { useModalLock } from "@/hooks/use-modal-lock";

export default function FloatingCheckoutModal({
  isOpen,
  onClose,
  program,
  onPaymentSuccess,
  allowLocalSimulation = true,
}) {
  if (!isOpen || !program) return null;

  return (
    <FloatingCheckoutModalContent
      key={program.slug}
      onClose={onClose}
      program={program}
      onPaymentSuccess={onPaymentSuccess}
      allowLocalSimulation={allowLocalSimulation}
    />
  );
}

function FloatingCheckoutModalContent({
  onClose,
  program,
  onPaymentSuccess,
  allowLocalSimulation,
}) {
  const [stage, setStage] = useState("payment-method");
  const [selection, setSelection] = useState({
    paymentMethod: "VIRTUAL_ACCOUNT",
    bankCode: "BCA",
  });
  const [order, setOrder] = useState(null);
  const [loadingInitial, setLoadingInitial] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [error, setError] = useState("");
  const [activeGuideTab, setActiveGuideTab] = useState(0);

  useModalLock({ isOpen: true, onClose });

  const { msRemaining, isExpired, copiedVa, copyText: handleCopyVa, syncNow } =
    useCheckoutPaymentFlow({
      order,
      isActiveStep: stage === "payment-detail",
      pollUrlBuilder: (code) => `/api/orders/${encodeURIComponent(code)}`,
      extractOrder: (data) => data?.order || null,
      onOrderUpdate: (nextOrder) => {
        setOrder(nextOrder);
      },
      onPaid: () => {
        setStage("payment-success");
        if (onPaymentSuccess) onPaymentSuccess();
      },
    });

  // Hydrate existing PENDING / PAID order for this program
  useEffect(() => {
    if (!program?.slug) return undefined;

    let cancelled = false;
    const controller = new AbortController();

    async function hydrateExistingOrder() {
      try {
        const res = await fetch("/api/orders", {
          cache: "no-store",
          credentials: "same-origin",
          signal: controller.signal,
        });
        const data = await res.json().catch(() => null);
        if (cancelled || !res.ok || !data?.success || !Array.isArray(data.orders)) {
          return;
        }

        const programOrders = data.orders.filter(
          (item) => item.program?.slug === program.slug
        );
        const paid = programOrders.find((item) => item.status === "PAID");
        if (paid) {
          setOrder(paid);
          setStage("payment-success");
          return;
        }

        const now = Date.now();
        const pending = programOrders.find(
          (item) =>
            item.status === "PENDING" &&
            item.expiresAt &&
            Date.parse(item.expiresAt) > now
        );
        if (pending) {
          setOrder(pending);
          setSelection({
            paymentMethod: pending.paymentMethod,
            bankCode: pending.bankCode,
          });
          syncNow();
          setStage("payment-detail");
        }
      } catch (err) {
        if (err?.name !== "AbortError" && !cancelled) {
          // Non-fatal: user can still select payment method cleanly
        }
      } finally {
        if (!cancelled) setLoadingInitial(false);
      }
    }

    hydrateExistingOrder();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [program?.slug, syncNow]);

  async function handlePayNow() {
    if (submitting) return;
    if (!selection?.paymentMethod || !selection?.bankCode) {
      setError("Silakan pilih salah satu metode pembayaran terlebih dahulu.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          programSlug: program.slug,
          paymentMethod: selection.paymentMethod,
          bankCode: selection.bankCode,
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.success || !payload.order) {
        throw new Error(payload?.message || "Gagal membuat transaksi pembayaran.");
      }

      setOrder(payload.order);
      setActiveGuideTab(0);
      syncNow();
      if (payload.order.status === "PAID") {
        setStage("payment-success");
        if (onPaymentSuccess) onPaymentSuccess();
      } else {
        setStage("payment-detail");
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Gagal membuat transaksi pembayaran."
      );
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
      setStage("payment-success");
      if (onPaymentSuccess) onPaymentSuccess();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Simulasi pembayaran gagal diproses."
      );
    } finally {
      setSimulating(false);
    }
  }

  const stepNumber =
    stage === "payment-success" ? 3 : stage === "payment-detail" ? 2 : 1;
  const displayMeta = order
    ? getPaymentDisplayMeta(order.paymentMethod, order.bankCode)
    : null;

  return (
    <CheckoutModalShell
      titleId="checkout-modal-title"
      step={stepNumber}
      stage1Subtitle={`Selesaikan pendaftaran Anda untuk mulai belajar ${program.name}.`}
      displayMeta={displayMeta}
      onClose={onClose}
    >
      {/* LOADING INITIAL ORDER STATE */}
      {loadingInitial && (
        <div className="flex min-h-64 items-center justify-center p-8 text-sm text-slate-600">
          <LoaderCircle
            className="mr-2 h-5 w-5 animate-spin text-[#105fbe]"
            aria-hidden="true"
          />
          Menyiapkan ringkasan pembayaran...
        </div>
      )}

      {/* STAGE 1: METODE PEMBAYARAN */}
      {!loadingInitial && stage === "payment-method" && (
        <div className="p-5 sm:p-7">
          <div className="grid gap-5 md:grid-cols-[minmax(0,.92fr)_minmax(0,1.25fr)]">
            {/* KOLOM KIRI: RINGKASAN PESANAN */}
            <div className="rounded-2xl border border-slate-200 bg-[#fbfdff] p-4 sm:p-5">
              <h3 className="text-sm font-extrabold text-public-navy sm:text-base">
                Ringkasan Pesanan
              </h3>
              <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-sky-50">
                <div className="relative aspect-[16/10] w-full">
                  <Image
                    src={
                      program.image ||
                      "/images/section-04-elearning/section4_course_html_css.png"
                    }
                    alt={program.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 340px"
                    className="object-cover"
                  />
                </div>
              </div>
              <p className="mt-3.5 text-sm font-bold text-public-navy sm:text-base">
                {program.name}
              </p>
              <dl className="mt-3 space-y-2 border-t border-slate-200 pt-3 text-xs sm:text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <dt>Harga program</dt>
                  <dd className="font-semibold text-public-navy">
                    {formatRupiah(program.priceIdr)}
                  </dd>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <dt>Biaya layanan</dt>
                  <dd className="font-semibold text-emerald-700">Rp 0 (Gratis)</dd>
                </div>
              </dl>
              <div className="mt-3 flex items-center justify-between rounded-xl bg-sky-100/70 px-3.5 py-2.5 text-sm font-extrabold text-public-navy">
                <span>Total Pembayaran</span>
                <span className="text-[#105fbe]">{formatRupiah(program.priceIdr)}</span>
              </div>
            </div>

            {/* KOLOM KANAN: PILIH METODE PEMBAYARAN */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div>
                <PaymentMethodSelector
                  selectedMethod={selection.paymentMethod}
                  selectedBank={selection.bankCode}
                  onSelectMethod={(method) => {
                    setError("");
                    setSelection((prev) => ({ ...prev, paymentMethod: method }));
                  }}
                  onSelectBank={(bank) => {
                    setError("");
                    setSelection((prev) => ({ ...prev, bankCode: bank }));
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
                  onClick={handlePayNow}
                  disabled={submitting}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-[#00D2FF] via-[#0A98FF] to-[#005CE6] px-5 text-sm font-bold text-white shadow-[0_8px_22px_rgba(0,115,255,0.28)] transition hover:brightness-95 active:scale-[0.99] disabled:opacity-60"
                >
                  {submitting && (
                    <LoaderCircle className="h-4 w-4 animate-spin" aria-hidden="true" />
                  )}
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
      {!loadingInitial && stage === "payment-detail" && order && (
        <div className="p-5 sm:p-7">
          <div className="grid gap-5 md:grid-cols-[minmax(0,.88fr)_minmax(0,1.32fr)]">
            <div className="space-y-3.5 rounded-2xl border border-slate-200 bg-[#fbfdff] p-4 sm:p-5">
              <h3 className="text-sm font-extrabold text-public-navy sm:text-base">
                Ringkasan Pesanan
              </h3>
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-slate-200 bg-sky-50">
                <Image
                  src={
                    program.image ||
                    "/images/section-04-elearning/section4_course_html_css.png"
                  }
                  alt={program.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 320px"
                  className="object-cover"
                />
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-xs font-semibold text-slate-500">Program Belajar</p>
                <p className="mt-0.5 text-sm font-extrabold text-public-navy">
                  {program.name}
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
                setStage("payment-method");
              }}
              onBack={() => {
                setError("");
                setStage("payment-method");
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
      {!loadingInitial && stage === "payment-success" && order && (
        <div className="p-5 sm:p-7">
          <PaymentSuccessCard
            inModal
            order={order}
            subtitleNode={
              <>
                Pembayaran untuk program{" "}
                <strong className="text-public-navy">{program.name}</strong> telah
                dikonfirmasi.
              </>
            }
            extraDetailRows={[
              {
                label: "Program Belajar",
                value: program.name,
              },
            ]}
            bannerTitle="Program Anda Sudah Aktif Permanen"
            bannerSubtitle="Anda memperoleh akses permanen ke materi, latihan, dan sertifikat program ini."
            secondaryHref={`/program-belajar/${encodeURIComponent(program.slug)}`}
            secondaryLabel="Lihat Detail Program"
            primaryHref={`/learning?program=${encodeURIComponent(program.slug)}`}
            primaryLabel="Mulai Belajar Sekarang"
          />
        </div>
      )}
    </CheckoutModalShell>
  );
}
