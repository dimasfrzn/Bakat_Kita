"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BadgeCheck,
  CreditCard,
  Landmark,
  LoaderCircle,
  LockKeyhole,
  QrCode,
  Smartphone,
  Tag,
  Timer,
} from "lucide-react";
import ProgramHeader from "@/components/elearning/program-header";

const METHOD_TABS = [
  { id: "QRIS", label: "QRIS", icon: QrCode, note: "Instan" },
  { id: "VIRTUAL_ACCOUNT", label: "Virtual Account", icon: Landmark, note: "Transfer bank" },
  { id: "CARD", label: "Kartu", icon: CreditCard, note: "Debit / Kredit" },
];

const SUPPORTED_BANKS = ["BCA", "MANDIRI", "BNI", "BRI"];

function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function CheckoutExperience({
  slug,
  program,
  existingPaidOrder,
}) {
  const router = useRouter();
  const [selectedMethod, setSelectedMethod] = useState("QRIS");
  const [selectedBank, setSelectedBank] = useState("BCA");
  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [pricing, setPricing] = useState(() =>
    program
      ? {
          originalPriceIdr: program.price,
          discountIdr: 0,
          totalIdr: program.price,
          couponCode: null,
        }
      : null
  );
  const [couponMessage, setCouponMessage] = useState("");
  const [validatingCoupon, setValidatingCoupon] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  async function applyCoupon(event) {
    event.preventDefault();
    if (!program) return;

    const code = couponInput.trim().toUpperCase();
    setCouponMessage("");
    setError("");

    if (!code) {
      setAppliedCoupon(null);
      setPricing({
        originalPriceIdr: program.price,
        discountIdr: 0,
        totalIdr: program.price,
        couponCode: null,
      });
      setCouponMessage("Kode promo dihapus.");
      return;
    }

    setValidatingCoupon(true);
    try {
      const response = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programSlug: program.slug,
          couponCode: code,
        }),
      });
      const data = await response.json();
      if (!response.ok || !data.success) {
        setAppliedCoupon(null);
        setPricing({
          originalPriceIdr: program.price,
          discountIdr: 0,
          totalIdr: program.price,
          couponCode: null,
        });
        setCouponMessage(data.message || "Kode promo tidak valid.");
        return;
      }

      setAppliedCoupon(data.pricing.couponCode);
      setPricing(data.pricing);
      setCouponMessage(data.message || "Kupon berhasil diterapkan.");
    } catch {
      setCouponMessage("Gagal memvalidasi kupon. Coba lagi.");
    } finally {
      setValidatingCoupon(false);
    }
  }

  async function payNow() {
    if (!program || processing) return;
    setProcessing(true);
    setError("");

    try {
      const orderRes = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          programSlug: program.slug,
          couponCode: appliedCoupon || undefined,
          paymentMethod: selectedMethod,
          bankCode:
            selectedMethod === "VIRTUAL_ACCOUNT" ? selectedBank : undefined,
        }),
      });
      const orderData = await orderRes.json();
      if (!orderRes.ok || !orderData.success) {
        setError(orderData.message || "Gagal membuat order.");
        setProcessing(false);
        return;
      }

      const payRes = await fetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderCode: orderData.order.orderCode,
        }),
      });
      const payData = await payRes.json();
      if (!payRes.ok || !payData.success) {
        setError(payData.message || "Gagal memproses pembayaran.");
        setProcessing(false);
        return;
      }

      router.push(
        `/pembayaran/sukses/${encodeURIComponent(payData.order.orderCode)}`
      );
    } catch {
      setError("Terjadi kesalahan jaringan saat memproses pembayaran.");
      setProcessing(false);
    }
  }

  if (!program) {
    return (
      <main className="bk-page">
        <div className="bk-container max-w-2xl py-16">
          <section className="bk-surface p-7 text-center">
            <h1 className="text-2xl font-bold text-ink">
              Program tidak ditemukan
            </h1>
            <p className="mt-2 text-sm text-body">
              Pilih salah satu program yang tersedia di katalog BakatKita.
            </p>
            <Link href="/program-belajar" className="bk-button-primary mt-5">
              Kembali ke katalog
            </Link>
          </section>
        </div>
      </main>
    );
  }

  return (
    <>
      <ProgramHeader />
      <main className="bk-page bg-[#f8f8fc] pb-10">
        <div className="bk-container max-w-7xl py-6 sm:py-9">
          <Link
            href={`/program-belajar/${slug}`}
            className="inline-flex min-h-9 items-center text-sm font-semibold text-body hover:text-brand"
          >
            Kembali ke program
          </Link>

          <div className="mt-5 rounded-xl border border-indigo-100 bg-[#f0f1ff] px-4 py-3">
            <p className="flex flex-wrap items-center gap-2 text-sm">
              <BadgeCheck className="h-5 w-5 text-brand" aria-hidden="true" />
              <span className="font-semibold text-brand">Program pilihan:</span>
              <span className="font-bold text-ink">{program.title}</span>
              <span className="text-muted">·</span>
              <span className="text-body">{program.pathName}</span>
            </p>
          </div>

          <header className="mb-6 mt-6 max-w-3xl">
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Selesaikan pembayaran program
            </h1>
            <p className="mt-3 text-sm leading-6 text-body">
              Pilih metode pembayaran dan terapkan kode promo jika ada. Transaksi
              akan disimpan langsung ke akun Anda di database.
            </p>
          </header>

          {error && (
            <p role="alert" className="bk-alert-error mb-5 p-4 text-sm">
              {error}
            </p>
          )}

          {existingPaidOrder ? (
            <section className="bk-surface p-6 sm:p-8" role="status">
              <h2 className="text-xl font-bold text-ink">
                Program ini sudah kamu miliki
              </h2>
              <p className="mt-2 text-sm leading-6 text-body">
                Pembelian untuk {program.title} ({existingPaidOrder.orderCode})
                sudah lunas dan tersimpan pada akun ini.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link href="/dashboard" className="bk-button-primary">
                  Buka program saya
                </Link>
                <Link
                  href={`/program-belajar/${program.slug}`}
                  className="bk-button-secondary"
                >
                  Lihat detail program
                </Link>
              </div>
            </section>
          ) : (
            <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(340px,.95fr)]">
              <div className="space-y-5">
                <section className="bk-surface p-4 sm:p-6">
                  <div className="flex flex-col gap-4 sm:flex-row">
                    <div className="relative aspect-[1.8] w-full shrink-0 overflow-hidden rounded-xl bg-[#f1f2ff] sm:aspect-square sm:w-40">
                      <Image
                        src={program.image}
                        alt={`Ilustrasi ${program.title}`}
                        fill
                        sizes="(max-width:639px) 100vw, 160px"
                        className="object-contain p-3"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold uppercase tracking-wide text-brand">
                        {program.pathName}
                      </p>
                      <h2 className="mt-1 text-lg font-bold text-ink">
                        {program.title}
                      </h2>
                      <p className="mt-2 text-sm leading-6 text-body">
                        {program.description}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {program.skills.slice(0, 3).map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-body"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                <section
                  className="bk-surface p-4 sm:p-6"
                  aria-labelledby="payment-method-title"
                >
                  <h2
                    id="payment-method-title"
                    className="text-lg font-bold text-ink"
                  >
                    Pilih metode pembayaran
                  </h2>
                  <div
                    className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#f0f1ff] p-2"
                    role="group"
                    aria-label="Metode pembayaran"
                  >
                    {METHOD_TABS.map(({ id, label, icon: Icon, note }) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedMethod(id)}
                        aria-pressed={selectedMethod === id}
                        className={`flex min-h-[68px] min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 text-center transition sm:flex-row sm:gap-2 sm:px-3 ${
                          selectedMethod === id
                            ? "bg-brand text-white shadow-sm"
                            : "text-body hover:bg-white"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="text-xs font-bold sm:text-sm">
                          {label}
                        </span>
                        <span
                          className={`hidden text-[10px] sm:inline ${
                            selectedMethod === id
                              ? "text-blue-100"
                              : "text-muted"
                          }`}
                        >
                          {note}
                        </span>
                      </button>
                    ))}
                  </div>

                  {selectedMethod === "QRIS" && (
                    <div className="mt-4 grid gap-4 rounded-2xl bg-[#f5f6ff] p-4 sm:grid-cols-[minmax(0,1fr)_150px] sm:items-center sm:p-5">
                      <div>
                        <p className="flex items-center gap-2 font-bold text-ink">
                          <Smartphone
                            className="h-4 w-4 text-brand"
                            aria-hidden="true"
                          />
                          Instruksi QRIS
                        </p>
                        <ol className="mt-3 space-y-2 text-sm leading-5 text-body">
                          <li>1. Tekan tombol Bayar Sekarang untuk mencatat order.</li>
                          <li>2. Pembayaran akan dikonfirmasi otomatis ke akun Anda.</li>
                        </ol>
                      </div>
                      <div className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-indigo-100 bg-white p-3 text-center">
                        <div
                          aria-hidden="true"
                          className="grid h-16 w-16 grid-cols-3 gap-1 rounded-md bg-slate-50 p-1"
                        >
                          {[1, 0, 1, 0, 1, 0, 1, 0, 1].map((cell, i) => (
                            <span
                              key={i}
                              className={
                                cell
                                  ? "rounded-sm bg-slate-800"
                                  : "rounded-sm bg-indigo-100"
                              }
                            />
                          ))}
                        </div>
                        <span className="mt-2 text-[10px] font-bold uppercase tracking-wide text-brand">
                          QRIS BakatKita
                        </span>
                      </div>
                    </div>
                  )}

                  {selectedMethod === "VIRTUAL_ACCOUNT" && (
                    <div className="mt-4 rounded-2xl bg-[#f5f6ff] p-4 sm:p-5">
                      <label
                        htmlFor="checkout-bank"
                        className="text-sm font-bold text-ink"
                      >
                        Pilih bank
                      </label>
                      <select
                        id="checkout-bank"
                        value={selectedBank}
                        onChange={(event) => setSelectedBank(event.target.value)}
                        className="bk-input mt-2 px-3"
                      >
                        {SUPPORTED_BANKS.map((bank) => (
                          <option key={bank} value={bank}>
                            {bank}
                          </option>
                        ))}
                      </select>
                      <div className="mt-4 rounded-xl border border-indigo-100 bg-white p-4">
                        <p className="text-xs text-muted">
                          Virtual Account {selectedBank}
                        </p>
                        <p className="mt-1 break-all font-mono text-lg font-bold tracking-wide text-ink">
                          8800 0000 0000 0000
                        </p>
                      </div>
                    </div>
                  )}

                  {selectedMethod === "CARD" && (
                    <div className="mt-4 flex gap-3 rounded-2xl bg-[#f5f6ff] p-4 sm:p-5">
                      <CreditCard
                        className="mt-0.5 h-5 w-5 shrink-0 text-brand"
                        aria-hidden="true"
                      />
                      <div>
                        <h3 className="font-bold text-ink">Pembayaran Kartu</h3>
                        <p className="mt-1 text-sm leading-6 text-body">
                          Tekan tombol Bayar Sekarang untuk menyelesaikan transaksi
                          kartu ke database order Anda.
                        </p>
                      </div>
                    </div>
                  )}
                </section>

                <section className="bk-surface p-4 sm:p-6">
                  <label
                    htmlFor="checkout-coupon"
                    className="flex items-center gap-2 text-sm font-bold text-ink"
                  >
                    <Tag
                      className="h-4 w-4 text-emerald-700"
                      aria-hidden="true"
                    />
                    Kode promo
                  </label>
                  <form
                    onSubmit={applyCoupon}
                    className="mt-3 flex flex-col gap-2 sm:flex-row"
                  >
                    <input
                      id="checkout-coupon"
                      value={couponInput}
                      onChange={(event) => setCouponInput(event.target.value)}
                      placeholder="Contoh: MULAI10"
                      className="bk-input min-w-0 flex-1 px-3"
                    />
                    <button
                      type="submit"
                      disabled={validatingCoupon}
                      className="bk-button-secondary shrink-0"
                    >
                      {validatingCoupon ? "Memeriksa…" : "Terapkan"}
                    </button>
                  </form>
                  {couponMessage && (
                    <p
                      role="status"
                      className={`mt-2 text-sm ${
                        appliedCoupon || couponMessage.includes("dihapus")
                          ? "text-emerald-700"
                          : "text-rose-700"
                      }`}
                    >
                      {couponMessage}
                    </p>
                  )}
                </section>
              </div>

              <aside className="lg:sticky lg:top-5">
                <section className="bk-surface p-5 sm:p-6">
                  <div className="flex items-center justify-between gap-3">
                    <h2 className="text-lg font-bold text-ink">
                      Ringkasan biaya
                    </h2>
                    <span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-brand">
                      MySQL
                    </span>
                  </div>
                  <div className="mt-5 space-y-4 text-sm">
                    <div className="flex justify-between gap-3">
                      <span className="text-body">{program.title}</span>
                      <span className="shrink-0 font-semibold text-ink">
                        {formatRupiah(pricing.originalPriceIdr)}
                      </span>
                    </div>
                    {pricing.discountIdr > 0 && (
                      <div className="flex justify-between gap-3">
                        <span className="text-body">
                          Diskon ({appliedCoupon})
                        </span>
                        <span className="shrink-0 font-semibold text-emerald-700">
                          −{formatRupiah(pricing.discountIdr)}
                        </span>
                      </div>
                    )}
                    <div className="border-t border-[var(--bk-border)] pt-4">
                      <p className="text-xs font-bold uppercase tracking-wide text-muted">
                        Total pembayaran
                      </p>
                      <p className="mt-1 text-3xl font-bold tracking-tight text-brand">
                        {formatRupiah(pricing.totalIdr)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-5 flex gap-3 rounded-xl bg-[#f0f1ff] p-3 text-xs leading-5 text-body">
                    <Timer className="mt-0.5 h-4 w-4 shrink-0 text-brand" aria-hidden="true" />
                    Order akan tercatat dengan masa berlaku 24 jam sebelum dibayar.
                  </div>
                  <button
                    type="button"
                    onClick={payNow}
                    disabled={processing}
                    className="bk-button-primary mt-5 min-h-14 w-full px-4 text-base"
                  >
                    {processing ? (
                      <>
                        <LoaderCircle
                          className="h-5 w-5 animate-spin"
                          aria-hidden="true"
                        />
                        Memproses pembayaran…
                      </>
                    ) : (
                      "Bayar Sekarang"
                    )}
                  </button>
                  <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted">
                    <LockKeyhole
                      className="mt-0.5 h-3.5 w-3.5 shrink-0"
                      aria-hidden="true"
                    />
                    Data order dan pembayaran disimpan aman ke database BakatKita.
                  </p>
                </section>
              </aside>
            </div>
          )}
        </div>
      </main>
    </>
  );
}
