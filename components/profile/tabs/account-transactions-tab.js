"use client";

import Link from "next/link";
import { formatPaidAtWib, formatRupiah } from "@/components/elearning/checkout-shared-ui";
import { txStatusBadge } from "@/components/profile/account-center-helpers";

export default function AccountTransactionsTab({ transactions = [] }) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-extrabold text-public-navy">
          Riwayat Transaksi
        </h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Seluruh transaksi pembelian program satuan, langganan, Review CV AI, dan Mentoring 1-on-1.
        </p>
      </div>

      <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm">
        {transactions.length > 0 ? (
          <div className="space-y-3">
            {transactions.map((tx) => (
              <article
                key={tx.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 p-4"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-[#105fbe]">
                      {tx.kindLabel}
                    </span>
                    <span className="font-mono text-xs font-bold text-slate-500">
                      {tx.orderCode}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${txStatusBadge(
                        tx.status
                      )}`}
                    >
                      {tx.status}
                    </span>
                  </div>
                  <h3 className="mt-1.5 text-sm font-extrabold text-public-navy sm:text-base">
                    {tx.itemTitle}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500">
                    {tx.paymentMethod === "QRIS"
                      ? "QRIS"
                      : `${tx.bankCode || ""} Virtual Account`}{" "}
                    · {formatPaidAtWib(tx.paidAt || tx.createdAt)}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <p className="text-base font-extrabold text-public-navy">
                    {formatRupiah(tx.totalIdr)}
                  </p>
                  {tx.canContinuePayment && tx.continuePaymentUrl ? (
                    <Link
                      href={tx.continuePaymentUrl}
                      className="inline-flex min-h-9 items-center justify-center rounded-xl bg-[#105fbe] px-4 text-xs font-bold text-white hover:bg-[#0b4f9c]"
                    >
                      Lanjutkan Pembayaran
                    </Link>
                  ) : null}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-slate-50 p-6 text-center">
            <p className="text-sm font-bold text-public-navy">
              Belum ada riwayat transaksi
            </p>
            <p className="mt-1 text-xs text-slate-600">
              Transaksi pembelian program atau paket berlangganan akan tampil di sini.
            </p>
            <Link
              href="/program"
              className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-xs font-bold text-white"
            >
              Jelajahi Program
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
