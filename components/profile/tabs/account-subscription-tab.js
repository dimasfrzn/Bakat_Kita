"use client";

import Link from "next/link";
import { formatPaidAtWib, formatRupiah } from "@/components/elearning/checkout-shared-ui";

export default function AccountSubscriptionTab({
  activeSubscription,
  subscriptionHistory = [],
  isPremiumMember,
  remainingDays,
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-extrabold text-public-navy">Langganan</h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Pantau status paket berlangganan dan riwayat masa aktif akunmu.
        </p>
      </div>

      <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
          <div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${
                isPremiumMember
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {isPremiumMember ? "Subscription Aktif" : "Belum Berlangganan"}
            </span>
            <h3 className="mt-2.5 text-lg font-extrabold text-public-navy">
              {isPremiumMember
                ? `Paket ${activeSubscription.currentPlan?.planName}`
                : "Akses Reguler"}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {isPremiumMember
                ? `Berlaku hingga ${formatPaidAtWib(activeSubscription.effectiveExpiresAt)} (${remainingDays} hari tersisa)`
                : "Berlangganan untuk membuka seluruh program belajar dan program baru BakatKita."}
            </p>
          </div>

          <Link
            href="/program#paket-langganan"
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c]"
          >
            {isPremiumMember ? "Perpanjang Paket" : "Pilih Paket Berlangganan"}
          </Link>
        </div>

        {isPremiumMember && activeSubscription.currentPlan && (
          <dl className="mt-4 grid gap-4 rounded-2xl bg-[#f8fbff] p-4 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-slate-500">Tanggal Mulai</dt>
              <dd className="mt-0.5 font-bold text-public-navy">
                {formatPaidAtWib(activeSubscription.currentPlan.startsAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Berakhir Pada</dt>
              <dd className="mt-0.5 font-bold text-public-navy">
                {formatPaidAtWib(activeSubscription.effectiveExpiresAt)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Sisa Masa Aktif</dt>
              <dd className="mt-0.5 font-bold text-[#105fbe]">{remainingDays} Hari</dd>
            </div>
          </dl>
        )}

        <div className="mt-6">
          <h4 className="text-sm font-extrabold text-public-navy">
            Riwayat Periode Langganan
          </h4>
          {subscriptionHistory.length > 0 ? (
            <div className="mt-3 space-y-2.5">
              {subscriptionHistory.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 px-4 py-3 text-xs sm:text-sm"
                >
                  <div>
                    <p className="font-bold text-public-navy">
                      Paket {item.planName} ({item.orderCode})
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {formatPaidAtWib(item.startsAt)} – {formatPaidAtWib(item.expiresAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-slate-700">
                      {formatRupiah(item.totalIdr)}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                        item.status === "ACTIVE"
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-2 text-sm text-slate-500">
              Belum ada riwayat langganan pada akun ini.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
