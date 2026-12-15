"use client";

import { useCallback, useState } from "react";
import { LoaderCircle, LockKeyhole, ShieldCheck } from "lucide-react";
import {
  CheckoutModalShell,
  formatRupiah,
  PaymentCountdownCard,
  PaymentInstructionPanel,
  PaymentMethodSelector,
  PaymentSuccessCard,
} from "@/components/elearning/checkout-shared-ui";
import { useCheckoutPaymentFlow } from "@/hooks/use-checkout-payment-flow";
import { useModalLock } from "@/hooks/use-modal-lock";
import { getPaymentDisplayMeta } from "@/lib/elearning/payment-instructions";

function adaptMentoringOrder(payload) {
  const order = payload?.order;
  if (!order) return null;
  const inst = payload?.payment?.instruction || {};
  return {
    id: order.id,
    bookingId: payload?.booking?.id || null,
    orderCode: String(order.id),
    trxCode: order.trxCode,
    gatewayTrxId: order.gatewayTrxId,
    paymentMethod: order.paymentMethod,
    bankCode: order.bankCode,
    totalIdr: order.amountIdr,
    vaNumber: inst.vaNumber || null,
    qrisPayload: inst.qrisPayload || null,
    expiresAt: order.expiresAt,
    status: order.status,
    paidAt: order.paidAt,
  };
}

export default function MentoringCheckoutModal({
  category,
  mentor,
  dateWib,
  slot,
  allowLocalSimulation = false,
  onClose,
}) {
  const [step, setStep] = useState(1);
  const [selectedMethod, setSelectedMethod] = useState("VIRTUAL_ACCOUNT");
  const [selectedBank, setSelectedBank] = useState("BCA");
  const [topicSummary, setTopicSummary] = useState("");
  const [contextType, setContextType] = useState("NONE");
  const [creating, setCreating] = useState(false);
  const [simulating, setSimulating] = useState(false);
  const [error, setError] = useState("");
  const [activeGuideTab, setActiveGuideTab] = useState(0);
  const [order, setOrder] = useState(null);

  useModalLock({ isOpen: true, onClose });

  const pollUrlBuilder = useCallback(
    (orderCode) =>
      orderCode ? `/api/mentoring/orders/${encodeURIComponent(orderCode)}` : null,
    []
  );
  const extractOrder = useCallback((json) => adaptMentoringOrder(json), []);
  const handlePaid = useCallback(() => setStep(3), []);

  const { msRemaining, isExpired, copiedVa, copyText } = useCheckoutPaymentFlow({
    order,
    isActiveStep: step === 2,
    pollUrlBuilder,
    extractOrder,
    onOrderUpdate: setOrder,
    onPaid: handlePaid,
  });

  async function handleCreateOrder() {
    if (creating) return;
    setError("");
    setCreating(true);
    try {
      const res = await fetch("/api/mentoring/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          categoryCode: category.code,
          mentorUserId: mentor.mentorUserId,
          dateWib,
          startTimeWib: slot.startTimeWib,
          paymentMethod: selectedMethod,
          bankCode: selectedBank,
          topicSummary,
          contextType,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setError(json?.message || "Gagal membuat order pembayaran mentoring.");
        return;
      }
      setOrder(adaptMentoringOrder(json));
      setStep(2);
    } catch {
      setError("Koneksi bermasalah saat membuat order.");
    } finally {
      setCreating(false);
    }
  }

  async function handleSimulateWebhook() {
    if (!order || simulating) return;
    setError("");
    setSimulating(true);
    try {
      const res = await fetch("/api/mentoring/payments/simulate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          trxCode: order.trxCode,
          gatewayTrxId: order.gatewayTrxId,
          amountIdr: order.totalIdr,
          status: "PAID",
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.success) {
        setError(json?.message || "Simulasi pembayaran gagal.");
        return;
      }
      setOrder(adaptMentoringOrder(json));
      setStep(3);
    } catch {
      setError("Gagal menghubungi endpoint simulasi.");
    } finally {
      setSimulating(false);
    }
  }

  async function handleReturnToStep1() {
    setError("");
    if (order?.bookingId && order.status === "PENDING" && !isExpired) {
      try {
        await fetch(`/api/mentoring/sessions/${order.bookingId}/cancel`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "same-origin",
          body: JSON.stringify({ reason: "Mengubah metode pembayaran sebelum bayar" }),
        });
      } catch {
        // Ignore network error when returning to Step 1
      }
    }
    setOrder(null);
    setStep(1);
  }

  const displayMeta = order ? getPaymentDisplayMeta(order.paymentMethod, order.bankCode) : null;

  return (
    <CheckoutModalShell
      titleId="mentoring-checkout-title"
      step={step}
      stage1Subtitle={`${category.name} bersama ${mentor.name} (${dateWib} • ${slot.startTimeWib}–${slot.endTimeWib} WIB)`}
      displayMeta={displayMeta}
      onClose={onClose}
    >
      {step === 1 && (
        <div className="p-5 sm:p-7">
          <div className="grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.12fr)]">
            {/* Kolom Kiri: Ringkasan Booking + Topik/Konteks */}
            <div className="flex flex-col rounded-2xl border border-slate-200 bg-[#fbfdff] p-4 sm:p-5">
              <h3 className="text-sm font-extrabold text-public-navy sm:text-base">
                Ringkasan Pesanan
              </h3>
              <p className="mt-2 text-sm font-bold text-public-navy sm:text-base">
                {category.name}
              </p>
              <dl className="mt-3 space-y-2 border-t border-slate-200 pt-3 text-xs sm:text-sm">
                <div className="flex items-center justify-between gap-2 text-slate-600">
                  <dt>Mentor</dt>
                  <dd className="text-right font-semibold text-public-navy">{mentor.name}</dd>
                </div>
                <div className="flex items-center justify-between gap-2 text-slate-600">
                  <dt>Jadwal (WIB)</dt>
                  <dd className="text-right font-semibold text-public-navy">
                    {dateWib} • {slot.startTimeWib}–{slot.endTimeWib}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 text-slate-600">
                  <dt>Biaya sesi</dt>
                  <dd className="font-semibold text-public-navy">
                    {formatRupiah(category.priceIdr)}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-2 text-slate-600">
                  <dt>Biaya layanan</dt>
                  <dd className="font-semibold text-emerald-700">Rp 0 (Gratis)</dd>
                </div>
              </dl>

              <div className="mt-3 flex items-center justify-between rounded-xl bg-sky-100/70 px-3.5 py-2.5 text-sm font-extrabold text-public-navy">
                <span>Total Pembayaran</span>
                <span className="text-[#105fbe]">{formatRupiah(category.priceIdr)}</span>
              </div>

              <div className="mt-4 space-y-3 border-t border-slate-200 pt-4">
                <div>
                  <label
                    htmlFor="mentoring-topic"
                    className="block text-xs font-bold text-public-navy"
                  >
                    Topik / Pertanyaan Sesi (Opsional)
                  </label>
                  <textarea
                    id="mentoring-topic"
                    rows={2}
                    value={topicSummary}
                    onChange={(e) => setTopicSummary(e.target.value)}
                    placeholder="Ceritakan target atau kendala yang ingin dibahas..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-800 focus:border-[#105fbe] focus:outline-none sm:text-sm"
                  />
                </div>
                <div>
                  <label
                    htmlFor="mentoring-context"
                    className="block text-xs font-bold text-public-navy"
                  >
                    Bagikan Konteks ke Mentor (Opt-In)
                  </label>
                  <select
                    id="mentoring-context"
                    value={contextType}
                    onChange={(e) => setContextType(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white py-2 pl-3 pr-8 text-xs text-slate-800 focus:border-[#105fbe] focus:outline-none sm:text-sm"
                  >
                    <option value="NONE">Tidak perlu lampirkan konteks tambahan</option>
                    <option value="LMS_PROJECT">Progres &amp; Final Project LMS terbaru</option>
                    <option value="CAREER_DISCOVERY">Hasil Career Discovery terbaru</option>
                    <option value="CV_REVIEW">Hasil Review CV AI terbaru</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Kolom Kanan: Metode Pembayaran */}
            <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
              <div>
                <PaymentMethodSelector
                  selectedMethod={selectedMethod}
                  selectedBank={selectedBank}
                  onSelectMethod={setSelectedMethod}
                  onSelectBank={setSelectedBank}
                />

                <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-sky-100 bg-sky-50/70 p-3 text-xs leading-relaxed text-slate-600">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#105fbe]" aria-hidden="true" />
                  <span>
                    Jadwal langsung terkonfirmasi setelah pembayaran berhasil. Pembatalan mandiri hingga{" "}
                    <strong className="font-semibold text-public-navy">H-6 jam</strong> sebelum sesi berhak atas pengembalian dana penuh.
                  </span>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700"
                  >
                    {error}
                  </p>
                )}
              </div>

              <div className="mt-5 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  disabled={creating}
                  onClick={handleCreateOrder}
                  className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] active:scale-[0.99] disabled:opacity-60"
                >
                  {creating && <LoaderCircle className="h-4 w-4 animate-spin" />}
                  {creating ? "Memproses Pesanan..." : "Lanjut ke Pembayaran"}
                </button>
                <p className="mt-2.5 text-center text-[11px] text-slate-500">
                  Dengan melanjutkan, Anda menyetujui Syarat &amp; Ketentuan BakatKita.
                </p>
              </div>
            </div>
          </div>

          <p className="mt-5 flex items-center justify-center gap-1.5 text-xs text-slate-500">
            <LockKeyhole className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            Slot dikunci 15 menit saat order dibuat • Pembayaran Aman &amp; Terenkripsi
          </p>
        </div>
      )}

      {step === 2 && order && (
        <div className="p-5 sm:p-7">
          <div className="grid gap-5 md:grid-cols-[minmax(0,.88fr)_minmax(0,1.32fr)]">
            <div className="space-y-3.5 rounded-2xl border border-slate-200 bg-[#fbfdff] p-4 sm:p-5">
              <h3 className="text-sm font-extrabold text-public-navy sm:text-base">
                Ringkasan Pesanan
              </h3>
              <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                <p className="text-xs font-semibold text-slate-500">Sesi Mentoring</p>
                <p className="mt-0.5 text-sm font-extrabold text-public-navy">{category.name}</p>
                <p className="mt-1 text-xs text-slate-600">
                  {mentor.name} • {dateWib} ({slot.startTimeWib}–{slot.endTimeWib} WIB)
                </p>
                <p className="mt-2 text-base font-extrabold text-[#105fbe]">
                  {formatRupiah(order.totalIdr)}
                </p>
                <p className="mt-1 font-mono text-[11px] text-slate-500">{order.trxCode}</p>
              </div>
              <PaymentCountdownCard isExpired={isExpired} msRemaining={msRemaining} />
            </div>
            <PaymentInstructionPanel
              order={order}
              isExpired={isExpired}
              copiedVa={copiedVa}
              activeGuideTab={activeGuideTab}
              onCopyVa={() => copyText(order.vaNumber)}
              onChangeGuideTab={setActiveGuideTab}
              onRestart={handleReturnToStep1}
              onBack={handleReturnToStep1}
              allowLocalSimulation={allowLocalSimulation}
              simulating={simulating}
              onSimulateWebhook={handleSimulateWebhook}
              error={error}
            />
          </div>
        </div>
      )}

      {step === 3 && order && (
        <div className="p-5 sm:p-7">
          <PaymentSuccessCard
            order={{ ...order, orderCode: order.trxCode || order.orderCode }}
            inModal
            subtitleNode={`${category.name} bersama ${mentor.name} (${dateWib} • ${slot.startTimeWib}–${slot.endTimeWib} WIB)`}
            bannerTitle="Jadwal Mentoring Terkonfirmasi"
            bannerSubtitle="Link meeting akan muncul di halaman Sesi Mentoring Saya sebelum sesi dimulai."
            primaryHref="/mentoring/sessions"
            primaryLabel="Lihat Sesi Mentoring Saya"
            secondaryHref="/mentoring"
            secondaryLabel="Kembali ke Katalog"
          />
        </div>
      )}
    </CheckoutModalShell>
  );
}
