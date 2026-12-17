"use client";

import Image from "next/image";
import Link from "next/link";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  GraduationCap,
  Info,
  Landmark,
  LoaderCircle,
  ShieldCheck,
  Sparkles,
  Wallet,
  X,
} from "lucide-react";
import DynamicQrisCode from "@/components/elearning/dynamic-qris-code";
import {
  EWALLET_METHODS,
  formatVaNumber,
  getBankMeta,
  getPaymentDisplayMeta,
  getQrisPaymentSteps,
  getVaPaymentGuides,
  VIRTUAL_ACCOUNT_BANKS,
} from "@/lib/elearning/payment-instructions";

export function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(Number(amount ?? 0));
}

export function formatCountdown(msRemaining) {
  if (msRemaining <= 0) return "00:00:00";
  const totalSeconds = Math.floor(msRemaining / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((v) => String(v).padStart(2, "0"))
    .join(":");
}

export function formatPaidAtWib(isoString) {
  if (!isoString) return "-";
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return "-";
  const formatted = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Jakarta",
  }).format(date);
  return `${formatted} WIB`;
}

export function CheckoutModalShell({
  titleId = "checkout-modal-title",
  step = 1,
  stage1Subtitle,
  displayMeta,
  onClose,
  children,
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose?.();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-3 backdrop-blur-[2px] sm:p-5"
    >
      <div
        className={`relative max-h-[92vh] w-full overflow-y-auto rounded-3xl border border-sky-100 bg-white shadow-[0_24px_60px_rgba(15,23,42,0.28)] ${
          step === 3 ? "max-w-xl" : "max-w-4xl"
        }`}
      >
        {step !== 3 ? (
          <div className="border-b border-slate-100 px-5 pb-4 pt-5 sm:px-7 sm:pt-6">
            <div className="relative flex items-center justify-center">
              {step === 1 ? (
                <div className="px-9 text-center">
                  <h2
                    id={titleId}
                    className="text-xl font-extrabold text-public-navy sm:text-2xl"
                  >
                    Metode Pembayaran
                  </h2>
                  {stage1Subtitle && (
                    <p className="mt-1 text-xs text-slate-600 sm:text-sm">
                      {stage1Subtitle}
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex flex-wrap items-center justify-center gap-3 px-9">
                  {displayMeta?.logo && (
                    <Image
                      src={displayMeta.logo}
                      alt={displayMeta.shortName || displayMeta.fullName || "Metode Pembayaran"}
                      width={112}
                      height={36}
                      className="h-7 w-auto object-contain mix-blend-multiply sm:h-8"
                    />
                  )}
                  <h2
                    id={titleId}
                    className="text-lg font-extrabold text-public-navy sm:text-xl"
                  >
                    Pembayaran via {displayMeta?.shortName || "Online"}
                  </h2>
                </div>
              )}

              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup modal pembayaran"
                className="absolute right-0 top-0 flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-public-navy"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5">
              <CheckoutStepper currentStep={step} />
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
            <h2
              id={titleId}
              className="text-base font-extrabold text-public-navy sm:text-lg"
            >
              Pembayaran Berhasil
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup modal pembayaran"
              className="flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-public-navy"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}

        {children}
      </div>
    </div>
  );
}

export function CheckoutStepper({ currentStep }) {
  const steps = [
    { num: 1, label: "Metode Pembayaran" },
    { num: 2, label: "Detail Pembayaran" },
    { num: 3, label: "Selesaikan Pembayaran" },
  ];
  return (
    <ol
      aria-label="Tahapan pembayaran"
      className="mx-auto mb-6 flex max-w-2xl flex-wrap items-center justify-center gap-2 sm:gap-4"
    >
      {steps.map((step, index) => {
        const done = currentStep > step.num;
        const active = currentStep === step.num;
        return (
          <li key={step.num} className="flex items-center gap-2 sm:gap-3">
            <span
              className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-extrabold ${
                done
                  ? "bg-[#105fbe] text-white"
                  : active
                    ? "bg-[#105fbe] text-white ring-4 ring-sky-100"
                    : "border border-slate-300 bg-white text-slate-500"
              }`}
            >
              {done ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : step.num}
            </span>
            <span
              className={`text-xs font-bold sm:text-sm ${
                active || done ? "text-public-navy" : "text-slate-500"
              }`}
            >
              {step.label}
            </span>
            {index < steps.length - 1 && (
              <span className="hidden h-px w-8 bg-slate-300 sm:inline-block" aria-hidden="true" />
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function PaymentMethodSelector({
  selectedMethod,
  selectedBank,
  onSelectMethod,
  onSelectBank,
}) {
  return (
    <div>
      <h2 className="text-sm font-extrabold text-public-navy sm:text-base">
        Pilih Metode Pembayaran
      </h2>

      {/* Transfer Bank (Virtual Account) */}
      <div className="mt-4">
        <p className="flex items-center gap-2 text-xs font-bold text-slate-700">
          <Landmark className="h-4 w-4 text-public-royal" aria-hidden="true" />
          Transfer Bank (Virtual Account)
        </p>
        <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {VIRTUAL_ACCOUNT_BANKS.map((bank) => {
            const active =
              selectedMethod === "VIRTUAL_ACCOUNT" && selectedBank === bank.code;
            return (
              <button
                key={bank.code}
                type="button"
                onClick={() => {
                  onSelectMethod("VIRTUAL_ACCOUNT");
                  onSelectBank(bank.code);
                }}
                aria-pressed={active}
                className={`flex h-14 items-center justify-center rounded-xl border px-3.5 py-2 transition-all duration-200 ${
                  active
                    ? "-translate-y-0.5 border-[#105fbe] bg-sky-50/75 shadow-[0_0_16px_rgba(16,95,190,0.22)]"
                    : "border-slate-200 bg-white shadow-2xs hover:border-sky-300"
                }`}
              >
                <Image
                  src={bank.logo}
                  alt={bank.name}
                  width={108}
                  height={36}
                  className="h-7 w-auto object-contain mix-blend-multiply sm:h-8"
                />
              </button>
            );
          })}
        </div>
      </div>

      {/* E-Wallet (GoPay, OVO, DANA -> QRIS) */}
      <div className="mt-5">
        <p className="flex items-center gap-2 text-xs font-bold text-slate-700">
          <Wallet className="h-4 w-4 text-public-royal" aria-hidden="true" />
          E-Wallet
        </p>
        <div className="mt-2.5 grid grid-cols-3 gap-2.5">
          {EWALLET_METHODS.map((wallet) => {
            const active =
              selectedMethod === "QRIS" && selectedBank === wallet.code;
            return (
              <button
                key={wallet.code}
                type="button"
                onClick={() => {
                  onSelectMethod("QRIS");
                  onSelectBank(wallet.code);
                }}
                aria-pressed={active}
                className={`flex h-14 items-center justify-center rounded-xl border px-3 py-2 transition-all duration-200 ${
                  active
                    ? "-translate-y-0.5 border-[#105fbe] bg-sky-50/75 shadow-[0_0_16px_rgba(16,95,190,0.22)]"
                    : "border-slate-200 bg-white shadow-2xs hover:border-sky-300"
                }`}
              >
                <Image
                  src={wallet.logo}
                  alt={wallet.name}
                  width={104}
                  height={34}
                  className="h-7 w-auto object-contain mix-blend-multiply sm:h-8"
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function PaymentCountdownCard({ isExpired, msRemaining }) {
  return (
    <div
      className={`rounded-2xl border p-4 text-center ${
        isExpired ? "border-rose-200 bg-rose-50" : "border-amber-200 bg-amber-50/70"
      }`}
    >
      <p className="flex items-center justify-center gap-1.5 text-xs font-bold text-slate-700">
        <Clock className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
        Batas Waktu Pembayaran
      </p>
      <p
        className={`mt-1 font-mono text-2xl font-extrabold tracking-wider ${
          isExpired ? "text-rose-700" : "text-orange-600"
        }`}
      >
        {isExpired ? "00:00:00" : formatCountdown(msRemaining)}
      </p>
      {isExpired && (
        <p className="mt-1 text-xs font-semibold text-rose-800">
          Transaksi telah kedaluwarsa (EXPIRED).
        </p>
      )}
    </div>
  );
}

export function PaymentInstructionPanel({
  order,
  isExpired,
  copiedVa,
  activeGuideTab,
  onCopyVa,
  onChangeGuideTab,
  onRestart,
  onBack,
  allowLocalSimulation,
  simulating,
  onSimulateWebhook,
  error,
}) {
  const bankMeta = getBankMeta(order?.bankCode);
  const displayMeta = getPaymentDisplayMeta(order?.paymentMethod, order?.bankCode);
  const formattedAmount = formatRupiah(order?.totalIdr);
  const vaGuides = order?.bankCode
    ? getVaPaymentGuides(order.bankCode, formattedAmount)
    : [];
  const qrisSteps = getQrisPaymentSteps(formattedAmount);

  return (
    <div className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-base font-extrabold text-public-navy">
            Detail Pembayaran
          </h2>
          {displayMeta?.logo && (
            <Image
              src={displayMeta.logo}
              alt={displayMeta.fullName || order.bankCode || "Metode Pembayaran"}
              width={96}
              height={32}
              className="h-7 w-auto object-contain"
            />
          )}
        </div>

        <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-sky-50 p-3 text-xs leading-5 text-public-navy">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#105fbe]" aria-hidden="true" />
          <span>
            {order.paymentMethod === "QRIS"
              ? "Selesaikan pembayaran dengan scan QR Code di bawah sebelum batas waktu berakhir."
              : "Selesaikan transfer Virtual Account sebelum batas waktu berakhir."}
          </span>
        </div>

        {/* MODE VIRTUAL ACCOUNT */}
        {order.paymentMethod === "VIRTUAL_ACCOUNT" && (
          <div className="mt-4 space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-semibold text-slate-600">
                Nomor Virtual Account ({bankMeta?.shortName || order.bankCode})
              </p>
              <div className="mt-1.5 flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-xl font-extrabold tracking-wide text-public-navy sm:text-2xl">
                  {formatVaNumber(order.vaNumber)}
                </span>
                <button
                  type="button"
                  onClick={() => onCopyVa(order.vaNumber)}
                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-gradient-to-br from-[#00D2FF] via-[#0A98FF] to-[#005CE6] px-3.5 text-xs font-bold text-white shadow-[0_4px_12px_rgba(0,115,255,0.22)] transition hover:brightness-95"
                >
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  {copiedVa ? "Tersalin!" : "Salin"}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="flex items-center gap-2 text-xs font-extrabold text-public-navy">
                <FileText className="h-4 w-4 text-[#105fbe]" aria-hidden="true" />
                Cara Pembayaran via {bankMeta?.shortName || order.bankCode}
              </p>
              {vaGuides.length > 0 && (
                <>
                  <div className="mt-3 flex flex-wrap gap-1.5 border-b border-slate-200 pb-2.5">
                    {vaGuides.map((guide, idx) => (
                      <button
                        key={guide.channel}
                        type="button"
                        onClick={() => onChangeGuideTab(idx)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                          activeGuideTab === idx
                            ? "bg-gradient-to-br from-[#00D2FF] via-[#0A98FF] to-[#005CE6] text-white shadow-2xs"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {guide.channel}
                      </button>
                    ))}
                  </div>
                  <ol className="mt-3 space-y-2 text-xs leading-5 text-slate-700">
                    {(vaGuides[activeGuideTab]?.steps || []).map((stepText, idx) => (
                      <li key={idx} className="flex items-start gap-2.5">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 text-[11px] font-extrabold text-[#105fbe]">
                          {idx + 1}
                        </span>
                        <span>{stepText}</span>
                      </li>
                    ))}
                  </ol>
                </>
              )}
            </div>
          </div>
        )}

        {/* MODE QRIS */}
        {order.paymentMethod === "QRIS" && (
          <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-4">
            <p className="flex items-center gap-2 text-xs font-extrabold text-public-navy">
              <FileText className="h-4 w-4 text-[#105fbe]" aria-hidden="true" />
              Cara Pembayaran via QRIS
            </p>
            <div className="mt-4 grid items-start gap-5 sm:grid-cols-[auto_minmax(0,1fr)]">
              <DynamicQrisCode payload={order.qrisPayload} orderCode={order.orderCode} />
              <ol className="space-y-2.5 text-xs leading-5 text-slate-700">
                {qrisSteps.map((text, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sky-100 text-[11px] font-extrabold text-[#105fbe]">
                      {idx + 1}
                    </span>
                    <span>{text}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800"
          >
            {error}
          </p>
        )}
      </div>

      <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
        {isExpired ? (
          <button
            type="button"
            onClick={onRestart}
            className="inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white hover:bg-[#0b4f9c]"
          >
            Buat Transaksi Baru
          </button>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={onBack}
                className="inline-flex min-h-10 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                Kembali
              </button>
              <span
                role="status"
                className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-sky-100 px-4 text-xs font-bold text-[#105fbe]"
              >
                <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                Menunggu Konfirmasi Otomatis...
              </span>
            </div>

            {allowLocalSimulation && (
              <div className="rounded-xl border border-dashed border-sky-300 bg-sky-50/60 p-3">
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-700">
                  <Sparkles className="h-3.5 w-3.5 text-[#105fbe]" aria-hidden="true" />
                  Mode Pengujian Localhost (Simulasi Webhook Otomatis)
                </p>
                <button
                  type="button"
                  onClick={onSimulateWebhook}
                  disabled={simulating}
                  className="mt-2 inline-flex min-h-9 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                >
                  {simulating && (
                    <LoaderCircle className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                  )}
                  Simulasikan Pembayaran Berhasil (Webhook)
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export function PaymentSuccessCard({
  order,
  subtitleNode,
  extraDetailRows = [],
  bannerTitle,
  bannerSubtitle,
  secondaryHref,
  secondaryLabel,
  primaryHref,
  primaryLabel,
  inModal = false,
}) {
  const bankMeta = getBankMeta(order?.bankCode);

  const innerContent = (
    <>
      {!inModal && (
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <span className="text-sm font-extrabold text-public-navy">
            Pembayaran Berhasil
          </span>
        </div>
      )}

      <div className={inModal ? "text-center" : "mt-6 text-center"}>
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="h-10 w-10" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-2xl font-extrabold text-public-navy">
          Pembayaran Berhasil!
        </h2>
        <p className="mt-1.5 text-sm text-slate-600">{subtitleNode}</p>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-[#fbfdff] p-5">
        <h3 className="text-sm font-extrabold text-public-navy">
          Detail Transaksi
        </h3>
        <dl className="mt-3 space-y-2.5 text-xs sm:text-sm">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-600">ID Transaksi</dt>
            <dd className="font-mono font-bold text-public-navy">
              {order.orderCode}
            </dd>
          </div>
          {extraDetailRows.map((row) => (
            <div key={row.label} className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">{row.label}</dt>
              <dd className={row.valueClassName || "font-semibold text-public-navy"}>
                {row.value}
              </dd>
            </div>
          ))}
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-600">Metode Pembayaran</dt>
            <dd className="font-semibold text-public-navy">
              {order.paymentMethod === "QRIS"
                ? "QRIS"
                : bankMeta?.name || `${order.bankCode} Virtual Account`}
            </dd>
          </div>
          {order.vaNumber && (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-slate-600">Nomor Virtual Account</dt>
              <dd className="font-mono font-semibold text-public-navy">
                {formatVaNumber(order.vaNumber)}
              </dd>
            </div>
          )}
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-600">Tanggal Pembayaran</dt>
            <dd className="font-semibold text-public-navy">
              {formatPaidAtWib(order.paidAt)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-600">Total Pembayaran</dt>
            <dd className="text-base font-extrabold text-[#105fbe]">
              {formatRupiah(order.totalIdr)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-slate-600">Status</dt>
            <dd className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Berhasil
            </dd>
          </div>
        </dl>
      </div>

      <div className="mt-4 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
        <GraduationCap
          className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
          aria-hidden="true"
        />
        <div className="text-xs leading-5 text-emerald-950">
          <p className="font-bold">{bannerTitle}</p>
          <p>{bannerSubtitle}</p>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <Link
          href={secondaryHref}
          className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-bold text-public-navy transition hover:bg-slate-50"
        >
          {secondaryLabel}
        </Link>
        <Link
          href={primaryHref}
          className="inline-flex min-h-12 items-center justify-center rounded-xl bg-gradient-to-br from-[#00D2FF] via-[#0A98FF] to-[#005CE6] px-4 text-sm font-bold text-white shadow-[0_8px_22px_rgba(0,115,255,0.28)] transition hover:brightness-95"
        >
          {primaryLabel}
        </Link>
      </div>
    </>
  );

  if (inModal) {
    return <section>{innerContent}</section>;
  }

  return (
    <section className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_14px_40px_rgba(16,43,85,.08)] sm:p-8">
      {innerContent}
    </section>
  );
}
