"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  BookOpen,
  Check,
  CircleCheck,
  FileText,
  GraduationCap,
  Headphones,
  Layers3,
  ShieldCheck,
} from "lucide-react";
import LandingHeader from "@/components/landing-page/landing-header";
import PublicFooter from "@/components/landing-page/public-footer";

const METHOD_LABELS = {
  QRIS: "QRIS",
  VIRTUAL_ACCOUNT: "Virtual Account",
  CARD: "Kartu",
};

function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function PaymentSuccessExperience({ order }) {
  const router = useRouter();
  const payment =
    order?.payments?.find((item) => item.status === "SUCCESS") ||
    order?.payments?.[0] ||
    null;

  const paidAt = order?.paidAt ? new Date(order.paidAt) : null;
  const formattedDate =
    paidAt && !Number.isNaN(paidAt.getTime())
      ? new Intl.DateTimeFormat("id-ID", {
          dateStyle: "long",
          timeStyle: "short",
        }).format(paidAt)
      : "Tidak tersedia";

  return (
    <div className="public-site flex min-h-screen flex-col">
      <Suspense fallback={<div className="h-[77px] border-b border-slate-200 bg-white" />}>
        <LandingHeader />
      </Suspense>
      <main className="bk-page flex-1 bg-[#f8f8fc] px-4 py-8 sm:px-6 sm:py-12">
        <div className="mx-auto max-w-4xl overflow-hidden rounded-3xl bg-white shadow-[0_18px_50px_rgba(15,23,42,.12)]">
          <div className="h-2 bg-gradient-to-r from-emerald-600 via-blue-600 to-indigo-600" />
          {!order ? (
            <section className="p-6 text-center sm:p-12">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-800">
                <FileText className="h-6 w-6" aria-hidden="true" />
              </span>
              <h1 className="mt-5 text-2xl font-bold text-ink">
                Data transaksi tidak ditemukan
              </h1>
              <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-body">
                Transaksi ini tidak tersedia untuk akun aktif atau pembayarannya
                belum selesai. Mulai dari katalog untuk memilih program.
              </p>
              <Link href="/program-belajar" className="bk-button-primary mt-5">
                Kembali ke katalog
              </Link>
            </section>
          ) : (
            <>
              <section className="px-5 pb-6 pt-9 text-center sm:px-10 sm:pt-10">
                <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-700 text-white shadow-lg shadow-emerald-700/20">
                  <ShieldCheck className="h-10 w-10" aria-hidden="true" />
                </span>
                <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-wide text-emerald-800">
                  <span className="h-2 w-2 rounded-full bg-emerald-600" />
                  Transaksi berhasil
                </span>
                <h1 className="mx-auto mt-4 max-w-2xl text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
                  Pembayaran Berhasil!
                </h1>
                <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-body">
                  Pembelian program{" "}
                  <strong className="text-ink">{order.program?.title}</strong>{" "}
                  telah tercatat di database untuk akun Anda.
                </p>
              </section>

              <section
                className="mx-5 rounded-2xl bg-[#f0f1ff] p-4 sm:mx-10 sm:p-6"
                aria-labelledby="payment-details-title"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-indigo-100 pb-4">
                  <h2
                    id="payment-details-title"
                    className="flex items-center gap-2 text-sm font-bold text-ink"
                  >
                    <FileText
                      className="h-4 w-4 text-brand"
                      aria-hidden="true"
                    />
                    Rincian pembayaran
                  </h2>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-300/70 px-3 py-1 text-xs font-bold text-emerald-900">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    LUNAS
                  </span>
                </div>
                <dl className="mt-4 grid gap-x-8 gap-y-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                      Nomor order
                    </dt>
                    <dd className="mt-1 break-all font-mono font-bold text-ink">
                      {order.orderCode}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                      Kode pembayaran
                    </dt>
                    <dd className="mt-1 break-all font-mono font-bold text-ink">
                      {payment?.paymentCode || "-"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                      Waktu pembayaran
                    </dt>
                    <dd className="mt-1 font-medium text-ink">
                      {formattedDate}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                      Metode
                    </dt>
                    <dd className="mt-1 font-medium text-ink">
                      {METHOD_LABELS[order.paymentMethod] || order.paymentMethod}
                      {order.bankCode ? ` · ${order.bankCode}` : ""}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                      Program
                    </dt>
                    <dd className="mt-1 font-medium text-ink">
                      {order.program?.title} · {order.program?.categoryLabel}
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                      Total dibayar
                    </dt>
                    <dd className="mt-1 text-2xl font-bold text-brand">
                      {formatRupiah(order.totalIdr)}
                    </dd>
                  </div>
                </dl>
              </section>

              <section className="px-5 py-7 sm:px-10 sm:py-8">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <p className="bk-eyebrow">Langkah berikutnya</p>
                    <h2 className="mt-1 text-xl font-bold text-ink">
                      Mulai belajar dari dashboard
                    </h2>
                  </div>
                </div>
                <ol className="mt-4 space-y-3">
                  <li className="flex gap-3 rounded-xl bg-[#f0f1ff] p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand font-bold text-white">
                      1
                    </span>
                    <div>
                      <p className="text-sm font-bold text-ink">
                        Program aktif di akun Anda
                      </p>
                      <p className="mt-1 text-sm leading-5 text-body">
                        Akses program sudah tersimpan di database dan dapat
                        diakses dari perangkat mana pun.
                      </p>
                    </div>
                    <BookOpen
                      className="ml-auto mt-2 hidden h-5 w-5 shrink-0 text-slate-400 sm:block"
                      aria-hidden="true"
                    />
                  </li>
                  <li className="flex gap-3 rounded-xl bg-[#f0f1ff] p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white">
                      2
                    </span>
                    <div>
                      <p className="text-sm font-bold text-ink">
                        Buka Roadmap & Materi
                      </p>
                      <p className="mt-1 text-sm leading-5 text-body">
                        Mulai pelajari materi per tahap dan selesaikan kuis
                        kelulusan di Learning Roadmap.
                      </p>
                    </div>
                    <GraduationCap
                      className="ml-auto mt-2 hidden h-5 w-5 shrink-0 text-slate-400 sm:block"
                      aria-hidden="true"
                    />
                  </li>
                  <li className="flex gap-3 rounded-xl bg-[#f0f1ff] p-4">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-700 font-bold text-white">
                      3
                    </span>
                    <div>
                      <p className="text-sm font-bold text-ink">
                        Pantau progres di Dashboard
                      </p>
                      <p className="mt-1 text-sm leading-5 text-body">
                        Daftar program yang Anda miliki tampil langsung pada
                        dashboard peserta.
                      </p>
                    </div>
                    <Layers3
                      className="ml-auto mt-2 hidden h-5 w-5 shrink-0 text-slate-400 sm:block"
                      aria-hidden="true"
                    />
                  </li>
                </ol>

                <div className="mt-7 grid gap-3 sm:grid-cols-2">
                  <Link
                    href={
                      order?.program?.slug
                        ? `/program-belajar/${encodeURIComponent(order.program.slug)}`
                        : "/program-belajar"
                    }
                    className="bk-button-secondary min-h-14 px-4 text-sm"
                  >
                    Kembali ke Detail Program
                  </Link>
                  <button
                    type="button"
                    onClick={() => router.push("/dashboard")}
                    className="bk-button-primary min-h-14 px-4 text-sm sm:text-base"
                  >
                    Mulai Belajar
                  </button>
                </div>
              </section>
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#f0f1ff] px-5 py-4 text-xs text-body sm:px-10">
                <span className="flex items-center gap-2">
                  <CircleCheck
                    className="h-4 w-4 text-emerald-700"
                    aria-hidden="true"
                  />
                  BakatKita E-Learning
                </span>
                <span className="flex items-center gap-2">
                  <Headphones
                    className="h-4 w-4 text-brand"
                    aria-hidden="true"
                  />
                  Tersimpan di MySQL
                </span>
              </div>
            </>
          )}
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
