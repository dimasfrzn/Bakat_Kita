"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { BadgeCheck, CreditCard, Landmark, LoaderCircle, LockKeyhole, QrCode, ShieldCheck, Smartphone, Tag, Timer } from "lucide-react";
import ProgramHeader from "@/components/elearning/program-header";
import { calculateProgramPrice, findCourseBySlug, formatRupiah, normalizeCouponCode } from "@/lib/elearning/course-catalog";
import { createMockCheckout, mockPaymentOptions, simulateMockPayment, updateMockCheckout } from "@/lib/elearning/mock-purchase-service";

const METHOD_TABS = [
  { id: "QRIS", label: "QRIS", icon: QrCode, note: "Simulasi cepat" },
  { id: "VIRTUAL_ACCOUNT", label: "Virtual Account", icon: Landmark, note: "Nomor fiktif" },
  { id: "CARD", label: "Kartu", icon: CreditCard, note: "Tanpa data kartu" },
];

const FAILURE_MESSAGES = {
  AUTH_REQUIRED: "Masuk dengan akun peserta untuk menyimpan pembelian ke dashboard.",
  STORAGE_UNAVAILABLE: "Browser tidak dapat menyimpan simulasi. Izinkan penyimpanan lokal lalu coba kembali.",
  CHECKOUT_NOT_FOUND: "Sesi checkout tidak ditemukan. Silakan mulai lagi dari detail program.",
  DUPLICATE_PURCHASE: "Program ini sudah memiliki pembelian sukses pada akunmu.",
};

export default function CheckoutExperience({ slug, userId }) {
  const router = useRouter();
  const program = findCourseBySlug(slug);
  const [checkout, setCheckout] = useState(null);
  const [duplicatePurchase, setDuplicatePurchase] = useState(null);
  const [loading, setLoading] = useState(true);
  const [storageError, setStorageError] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [couponMessage, setCouponMessage] = useState("");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const result = program ? createMockCheckout(slug, userId) : { ok: false, reason: "PROGRAM_NOT_FOUND" };
      if (result.ok) {
        setCheckout(result.checkout);
        setCouponInput(result.checkout.coupon || "");
      } else if (result.reason === "STORAGE_UNAVAILABLE") setStorageError(true);
      else if (result.reason === "DUPLICATE_PURCHASE") setDuplicatePurchase(result.purchase);
      else setError(FAILURE_MESSAGES[result.reason] || "Checkout simulasi belum dapat dimuat.");
      setLoading(false);
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [slug, program, userId]);

  function selectMethod(method) {
    const result = updateMockCheckout({ checkoutId: checkout.checkoutId, userId, paymentMethod: method });
    if (result.ok) setCheckout(result.checkout);
    else setError(FAILURE_MESSAGES[result.reason] || "Metode pembayaran simulasi tidak dapat dipilih.");
  }

  function applyCoupon(event) {
    event.preventDefault();
    setCouponMessage("");
    const result = updateMockCheckout({ checkoutId: checkout.checkoutId, userId, coupon: couponInput });
    if (!result.ok) {
      setCouponMessage(result.reason === "INVALID_COUPON" ? "Kode tidak dikenal. Coba kode simulasi MULAI10." : FAILURE_MESSAGES[result.reason] || "Kode belum dapat diterapkan.");
      return;
    }
    setCheckout(result.checkout);
    setCouponMessage(result.checkout.discount ? "Diskon simulasi 10% berhasil diterapkan." : "Kode simulasi dihapus.");
  }

  async function payNow() {
    if (!checkout || !mockPaymentOptions.methods.includes(checkout.paymentMethod)) return;
    setProcessing(true);
    setError("");
    await new Promise((resolve) => window.setTimeout(resolve, 650));
    const result = simulateMockPayment(checkout.checkoutId, userId);
    setProcessing(false);
    if (!result.ok) {
      setError(FAILURE_MESSAGES[result.reason] || "Simulasi pembayaran belum dapat diproses.");
      return;
    }
    router.push(`/pembayaran/sukses/${encodeURIComponent(result.transaction.transactionId)}`);
  }

  const pricing = checkout ? calculateProgramPrice(program, normalizeCouponCode(checkout.coupon)) : null;
  const selectedMethod = checkout?.paymentMethod || "QRIS";

  if (!loading && !program) return <main className="bk-page"><div className="bk-container max-w-2xl py-16"><section className="bk-surface p-7 text-center"><h1 className="text-2xl font-bold text-ink">Program tidak ditemukan</h1><p className="mt-2 text-sm text-body">Pilih salah satu program yang tersedia di katalog BakatKita.</p><Link href="/program-belajar" className="bk-button-primary mt-5">Kembali ke katalog</Link></section></div></main>;

  return <>
    <ProgramHeader />
    <main className="bk-page bg-[#f8f8fc] pb-10">
      <div className="bk-container max-w-7xl py-6 sm:py-9">
        <Link href={`/program-belajar/${slug}`} className="inline-flex min-h-9 items-center text-sm font-semibold text-body hover:text-brand">Kembali ke program</Link>
        {program && <>
          <div className="mt-5 rounded-xl border border-indigo-100 bg-[#f0f1ff] px-4 py-3"><p className="flex flex-wrap items-center gap-2 text-sm"><BadgeCheck className="h-5 w-5 text-brand" aria-hidden="true" /><span className="font-semibold text-brand">Program pilihan:</span><span className="font-bold text-ink">{program.title}</span><span className="text-muted">·</span><span className="text-body">{program.pathName}</span><span className="rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-800">Simulasi pembayaran</span></p></div>
          <header className="mb-6 mt-6 max-w-3xl"><h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">Selesaikan pembayaran program</h1><p className="mt-3 text-sm leading-6 text-body">Pilih metode untuk melihat contoh instruksi. Tombol bayar hanya membuat transaksi mock di browser ini.</p></header>

          {storageError && <p role="alert" className="bk-alert-error mb-5 p-4 text-sm">Penyimpanan lokal tidak tersedia. Pembayaran simulasi tidak dapat disimpan di browser ini.</p>}
          {error && <p role="alert" className="bk-alert-error mb-5 p-4 text-sm">{error}</p>}
          {loading || (!checkout && !duplicatePurchase) ? <div className="bk-surface flex min-h-56 items-center justify-center gap-3 p-6 text-body" role="status"><LoaderCircle className="h-5 w-5 animate-spin text-brand" />Menyiapkan checkout simulasi…</div> : duplicatePurchase ? <section className="bk-surface p-6 sm:p-8" role="status"><h2 className="text-xl font-bold text-ink">Program ini sudah kamu miliki</h2><p className="mt-2 text-sm leading-6 text-body">Pembelian sukses untuk {program.title} sudah tersimpan pada akun ini. Kamu tidak perlu membayar lagi.</p><div className="mt-5 flex flex-wrap gap-3"><Link href="/dashboard" className="bk-button-primary">Buka program saya</Link><Link href={`/program-belajar/${program.slug}`} className="bk-button-secondary">Lihat detail program</Link></div></section> : !checkout ? <section className="bk-surface p-6 sm:p-8" role="alert"><h2 className="text-xl font-bold text-ink">Checkout belum tersedia</h2><p className="mt-2 text-sm leading-6 text-body">{storageError ? "Penyimpanan lokal browser tidak tersedia. Izinkan penyimpanan lalu muat ulang halaman." : error || "Sesi checkout belum dapat dimuat."}</p><Link href="/program-belajar" className="bk-button-primary mt-5">Kembali ke katalog</Link></section> : <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1.6fr)_minmax(340px,.95fr)]">
            <div className="space-y-5">
              <section className="bk-surface p-4 sm:p-6"><div className="flex flex-col gap-4 sm:flex-row"><div className="relative aspect-[1.8] w-full shrink-0 overflow-hidden rounded-xl bg-[#f1f2ff] sm:aspect-square sm:w-40"><Image src={program.image} alt={`Ilustrasi ${program.title}`} fill sizes="(max-width:639px) 100vw, 160px" className="object-contain p-3" /></div><div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-wide text-brand">{program.pathName}</p><h2 className="mt-1 text-lg font-bold text-ink">{program.title}</h2><p className="mt-2 text-sm leading-6 text-body">{program.description}</p><div className="mt-3 flex flex-wrap gap-2">{program.skills.slice(0, 3).map((skill) => <span key={skill} className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-body">{skill}</span>)}</div></div></div><p className="mt-4 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-900">Program ini hanya disimpan sebagai pembelian simulasi. Tidak ada Enrollment nyata atau materi yang dibuka.</p></section>

              <section className="bk-surface p-4 sm:p-6" aria-labelledby="payment-method-title"><h2 id="payment-method-title" className="text-lg font-bold text-ink">Pilih metode pembayaran</h2><p className="mt-1 text-sm leading-6 text-body">Semua pilihan di bawah adalah demonstrasi visual, bukan kanal pembayaran aktif.</p>
                <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-[#f0f1ff] p-2" role="group" aria-label="Metode pembayaran simulasi">{METHOD_TABS.map(({ id, label, icon: Icon, note }) => <button key={id} type="button" onClick={() => selectMethod(id)} aria-pressed={selectedMethod === id} className={`flex min-h-[68px] min-w-0 flex-col items-center justify-center gap-1 rounded-lg px-1 text-center transition sm:flex-row sm:gap-2 sm:px-3 ${selectedMethod === id ? "bg-brand text-white shadow-sm" : "text-body hover:bg-white"}`}><Icon className="h-4 w-4 shrink-0" aria-hidden="true" /><span className="text-xs font-bold sm:text-sm">{label}</span><span className={`hidden text-[10px] sm:inline ${selectedMethod === id ? "text-blue-100" : "text-muted"}`}>{note}</span></button>)}</div>

                {selectedMethod === "QRIS" && <div className="mt-4 grid gap-4 rounded-2xl bg-[#f5f6ff] p-4 sm:grid-cols-[minmax(0,1fr)_150px] sm:items-center sm:p-5"><div><p className="flex items-center gap-2 font-bold text-ink"><Smartphone className="h-4 w-4 text-brand" aria-hidden="true" />Instruksi QR simulasi</p><ol className="mt-3 space-y-2 text-sm leading-5 text-body"><li>1. Pilih tombol bayar untuk membuat transaksi contoh.</li><li>2. Tidak ada QR pembayaran yang diterbitkan.</li><li>3. Konfirmasi sukses ditampilkan langsung pada prototipe.</li></ol></div><div className="flex min-h-36 flex-col items-center justify-center rounded-xl border border-indigo-100 bg-white p-3 text-center"><div aria-hidden="true" className="grid h-16 w-16 grid-cols-3 gap-1 rounded-md bg-slate-50 p-1">{[1,0,1,0,1,0,1,0,1].map((cell, i) => <span key={i} className={cell ? "rounded-sm bg-slate-800" : "rounded-sm bg-indigo-100"} />)}</div><span className="mt-2 text-[10px] font-bold uppercase tracking-wide text-rose-700">Bukan QR pembayaran</span></div></div>}

                {selectedMethod === "VIRTUAL_ACCOUNT" && <div className="mt-4 rounded-2xl bg-[#f5f6ff] p-4 sm:p-5"><label htmlFor="mock-bank" className="text-sm font-bold text-ink">Pilih contoh bank</label><select id="mock-bank" value={checkout.bank} onChange={(event) => { const result = updateMockCheckout({ checkoutId: checkout.checkoutId, userId, bank: event.target.value }); if (result.ok) setCheckout(result.checkout); }} className="bk-input mt-2 px-3">{mockPaymentOptions.banks.map((bank) => <option key={bank}>{bank}</option>)}</select><div className="mt-4 rounded-xl border border-indigo-100 bg-white p-4"><p className="text-xs text-muted">Contoh nomor virtual account</p><p className="mt-1 break-all font-mono text-lg font-bold tracking-wide text-ink">8800 0000 0000 0000</p><p className="mt-2 text-xs leading-5 text-rose-700">Nomor fiktif untuk tampilan. Jangan melakukan transfer.</p></div></div>}

                {selectedMethod === "CARD" && <div className="mt-4 flex gap-3 rounded-2xl bg-[#f5f6ff] p-4 sm:p-5"><CreditCard className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" /><div><h3 className="font-bold text-ink">Simulasi kartu</h3><p className="mt-1 text-sm leading-6 text-body">Prototipe tidak meminta nomor kartu, tanggal kedaluwarsa, atau CVV. Tekan tombol simulasi untuk melihat konfirmasi.</p></div></div>}
              </section>

              <section className="bk-surface p-4 sm:p-6"><label htmlFor="mock-coupon" className="flex items-center gap-2 text-sm font-bold text-ink"><Tag className="h-4 w-4 text-emerald-700" aria-hidden="true" />Kode promo simulasi</label><form onSubmit={applyCoupon} className="mt-3 flex flex-col gap-2 sm:flex-row"><input id="mock-coupon" value={couponInput} onChange={(event) => setCouponInput(event.target.value)} placeholder="Contoh: MULAI10" className="bk-input min-w-0 flex-1 px-3" /><button type="submit" className="bk-button-secondary shrink-0">Terapkan</button></form>{couponMessage && <p role="status" className={`mt-2 text-sm ${couponMessage.includes("berhasil") || couponMessage.includes("dihapus") ? "text-emerald-700" : "text-rose-700"}`}>{couponMessage}</p>}<p className="mt-2 text-xs text-muted">Kode MULAI10 memberi potongan 10% khusus data mock pada browser ini.</p></section>
            </div>

            <aside className="lg:sticky lg:top-5"><section className="bk-surface p-5 sm:p-6"><div className="flex items-center justify-between gap-3"><h2 className="text-lg font-bold text-ink">Ringkasan biaya</h2><span className="rounded-full bg-blue-50 px-2.5 py-1 text-xs font-semibold text-brand">Mock</span></div><div className="mt-5 space-y-4 text-sm"><div className="flex justify-between gap-3"><span className="text-body">{program.title}</span><span className="shrink-0 font-semibold text-ink">{formatRupiah(pricing.originalPrice)}</span></div>{pricing.discount > 0 && <div className="flex justify-between gap-3"><span className="text-body">Diskon simulasi ({checkout.coupon})</span><span className="shrink-0 font-semibold text-emerald-700">−{formatRupiah(pricing.discount)}</span></div>}<div className="border-t border-[var(--bk-border)] pt-4"><p className="text-xs font-bold uppercase tracking-wide text-muted">Total simulasi</p><p className="mt-1 text-3xl font-bold tracking-tight text-brand">{formatRupiah(pricing.total)}</p><p className="mt-1 text-xs text-muted">Nilai demo; tidak ditagihkan.</p></div></div>
                <div className="mt-5 flex gap-3 rounded-xl bg-[#fff4f2] p-3 text-xs leading-5 text-rose-800"><Timer className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />Tidak ada hitung mundur atau batas waktu pembayaran.</div>
                <button type="button" onClick={payNow} disabled={processing || storageError || !checkout} className="bk-button-primary mt-5 min-h-14 w-full px-4 text-base">{processing ? <><LoaderCircle className="h-5 w-5 animate-spin" aria-hidden="true" />Memproses simulasi…</> : "Bayar Sekarang"}</button>
                <p className="mt-3 flex items-start gap-2 text-xs leading-5 text-muted"><LockKeyhole className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />Simulasi lokal saja. Tidak ada transaksi, koneksi bank, atau data kartu yang dikirim.</p>
                <p className="mt-4 text-center text-xs leading-5 text-muted">Dengan melanjutkan, kamu hanya menguji tampilan prototipe checkout.</p>
              </section><div className="mt-4 flex gap-3 rounded-xl border border-indigo-100 bg-[#f0f1ff] p-4"><ShieldCheck className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" /><p className="text-xs leading-5 text-body">Pembelian mock disimpan per akun pada browser ini dan dapat dihapus dengan menghapus data situs.</p></div></aside>
          </div>}
        </>}
      </div>
    </main>
  </>;
}
