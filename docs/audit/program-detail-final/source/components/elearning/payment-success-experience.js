"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen, Check, CircleCheck, Clock3, FileText, GraduationCap, Headphones, Layers3, ShieldCheck } from "lucide-react";
import ProgramHeader from "@/components/elearning/program-header";
import { formatRupiah } from "@/lib/elearning/course-catalog";
import { getMockPurchaseByTransaction, getMockTransaction } from "@/lib/elearning/mock-purchase-service";

const METHOD_LABELS = { QRIS: "QRIS simulasi", VIRTUAL_ACCOUNT: "Virtual Account simulasi", CARD: "Kartu simulasi" };

export default function PaymentSuccessExperience({ transactionId, userId }) {
  const router = useRouter();
  const [record, setRecord] = useState(undefined);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const transaction = getMockTransaction(transactionId, userId);
      const purchase = getMockPurchaseByTransaction(transactionId, userId);
      setRecord(transaction && purchase ? { transaction, purchase } : null);
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [transactionId, userId]);

  const transaction = record?.transaction;
  const purchase = record?.purchase;

  const paidAt = transaction?.paidAt ? new Date(transaction.paidAt) : null;
  const formattedDate = paidAt && !Number.isNaN(paidAt.getTime())
    ? new Intl.DateTimeFormat("id-ID", { dateStyle: "long", timeStyle: "short" }).format(paidAt)
    : "Tidak tersedia";

  return <>
    <ProgramHeader />
    <main className="bk-page bg-[#f8f8fc] px-4 py-8 sm:px-6 sm:py-12">
      <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl bg-white shadow-[0_18px_50px_rgba(15,23,42,.12)]">
        <div className="h-2 bg-gradient-to-r from-emerald-600 via-blue-600 to-indigo-600" />
        {record === undefined ? <section className="flex min-h-72 items-center justify-center p-8 text-sm text-body" role="status"><Clock3 className="mr-2 h-5 w-5 animate-pulse text-brand" />Memuat bukti simulasi…</section> : !record ? <section className="p-6 text-center sm:p-12"><span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-800"><FileText className="h-6 w-6" aria-hidden="true" /></span><h1 className="mt-5 text-2xl font-bold text-ink">Data simulasi tidak ditemukan</h1><p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-body">Transaksi ini tidak tersedia untuk akun aktif pada browser ini, atau transaksinya belum berhasil. Mulai dari katalog untuk membuat transaksi mock baru.</p><Link href="/program-belajar" className="bk-button-primary mt-5">Kembali ke katalog</Link></section> : <>
          <section className="px-5 pb-6 pt-9 text-center sm:px-10 sm:pt-10"><span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-700 text-white shadow-lg shadow-emerald-700/20"><ShieldCheck className="h-10 w-10" aria-hidden="true" /></span><span className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-800"><span className="h-2 w-2 rounded-full bg-emerald-600" />Transaksi simulasi berhasil</span><h1 className="mx-auto mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">Pembayaran Berhasil!</h1><p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-body">Konfirmasi mock untuk <strong className="text-ink">{purchase.program.title}</strong> tersimpan untuk akun ini. Tidak ada pembayaran nyata atau Enrollment yang dibuat.</p></section>

          <section className="mx-5 rounded-2xl bg-[#f0f1ff] p-4 sm:mx-10 sm:p-6" aria-labelledby="payment-details-title"><div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-100 pb-4"><h2 id="payment-details-title" className="flex items-center gap-2 text-sm font-bold text-ink"><FileText className="h-4 w-4 text-brand" aria-hidden="true" />Rincian pembayaran mock</h2><span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-300/70 px-3 py-1 text-xs font-bold text-emerald-900"><Check className="h-3.5 w-3.5" aria-hidden="true" />LUNAS · SIMULASI</span></div><dl className="mt-4 grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2"><div><dt className="text-xs font-semibold uppercase tracking-wide text-muted">Nomor invoice fiktif</dt><dd className="mt-1 break-all font-mono font-bold text-ink">{transaction.invoiceNumber}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-muted">Waktu simulasi</dt><dd className="mt-1 font-medium text-ink">{formattedDate}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-muted">Metode</dt><dd className="mt-1 font-medium text-ink">{METHOD_LABELS[transaction.paymentMethod] || "Metode simulasi"}{transaction.bank ? ` · ${transaction.bank}` : ""}</dd></div><div><dt className="text-xs font-semibold uppercase tracking-wide text-muted">Program</dt><dd className="mt-1 font-medium text-ink">{purchase.program.title} · {purchase.program.pathName}</dd></div><div className="sm:col-span-2"><dt className="text-xs font-semibold uppercase tracking-wide text-muted">Total mock</dt><dd className="mt-1 text-2xl font-bold text-brand">{formatRupiah(transaction.total)} <span className="text-xs font-semibold text-muted">(tidak ditagihkan)</span></dd></div></dl></section>

          <section className="px-5 py-7 sm:px-10 sm:py-8"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="bk-eyebrow">Langkah berikutnya</p><h2 className="mt-1 text-xl font-bold text-ink">Mulai dari dashboard peserta</h2></div><span className="text-xs text-body">3 langkah sederhana</span></div><ol className="mt-4 space-y-3"><li className="flex gap-3 rounded-xl bg-[#f0f1ff] p-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand font-bold text-white">1</span><div><p className="text-sm font-bold text-ink">Program tersimpan untuk akun ini</p><p className="mt-1 text-sm leading-5 text-body">Daftar program mock akun ini tampil di dashboard selama data situs pada browser ini tidak dihapus.</p></div><BookOpen className="ml-auto mt-2 hidden h-5 w-5 shrink-0 text-slate-400 sm:block" aria-hidden="true" /></li><li className="flex gap-3 rounded-xl bg-[#f0f1ff] p-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white">2</span><div><p className="text-sm font-bold text-ink">Buka dashboard peserta</p><p className="mt-1 text-sm leading-5 text-body">Dashboard menunjukkan status mock dan progres awal 0%. Login akun tetap mengikuti aturan aplikasi.</p></div><GraduationCap className="ml-auto mt-2 hidden h-5 w-5 shrink-0 text-slate-400 sm:block" aria-hidden="true" /></li><li className="flex gap-3 rounded-xl bg-[#f0f1ff] p-4"><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-700 font-bold text-white">3</span><div><p className="text-sm font-bold text-ink">Kurikulum belum tersedia</p><p className="mt-1 text-sm leading-5 text-body">Belum ada materi resmi yang dipetakan. Simulasi tidak menandai Lesson atau Module sebagai selesai.</p></div><Layers3 className="ml-auto mt-2 hidden h-5 w-5 shrink-0 text-slate-400 sm:block" aria-hidden="true" /></li></ol>

            <div className="mt-7 grid gap-3 sm:grid-cols-2"><button type="button" onClick={() => router.push("/dashboard?mockPurchase=1")} className="bk-button-primary min-h-14 px-4 text-sm sm:text-base">Masuk ke Dashboard Peserta</button><button type="button" onClick={() => window.print()} className="bk-button-secondary min-h-14 px-4 text-sm">Cetak bukti mock</button></div><p className="mt-3 text-center text-xs leading-5 text-muted">Dashboard memerlukan login sesuai aturan aplikasi. Bukti transaksi ini bukan invoice resmi.</p>
          </section>
          <footer className="flex flex-wrap items-center justify-between gap-3 bg-[#f0f1ff] px-5 py-4 text-xs text-body sm:px-10"><span className="flex items-center gap-2"><CircleCheck className="h-4 w-4 text-emerald-700" aria-hidden="true" />Simulasi lokal BakatKita</span><span className="flex items-center gap-2"><Headphones className="h-4 w-4 text-brand" aria-hidden="true" />Tidak ada pembayaran nyata</span></footer>
        </>}
      </div>
    </main>
  </>;
}
