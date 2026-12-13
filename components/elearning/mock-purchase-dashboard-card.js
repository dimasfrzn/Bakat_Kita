"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BadgeCheck, BookOpen } from "lucide-react";

function formatRupiah(amount) {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function MockPurchaseDashboardCard({ userId }) {
  const [purchases, setPurchases] = useState(null);

  useEffect(() => {
    let active = true;
    async function loadPurchases() {
      try {
        const res = await fetch("/api/orders", { cache: "no-store" });
        const data = await res.json();
        if (active && res.ok && data.success) {
          setPurchases(Array.isArray(data.purchases) ? data.purchases : []);
        } else if (active) {
          setPurchases([]);
        }
      } catch {
        if (active) setPurchases([]);
      }
    }
    loadPurchases();
    return () => {
      active = false;
    };
  }, [userId]);

  if (purchases === null) {
    return (
      <section className="mb-5 bk-surface p-5 text-sm text-body" role="status">
        Memuat program akun…
      </section>
    );
  }

  return (
    <section className="mb-5" aria-labelledby="mock-purchases-title">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="bk-eyebrow">Pembelian program</p>
          <h2 id="mock-purchases-title" className="mt-1 text-xl font-bold text-ink">
            Program saya
          </h2>
        </div>
        <span className="text-xs text-muted">Tersimpan di database</span>
      </div>
      {purchases.length ? (
        <div className="space-y-3">
          {purchases.map((purchase) => (
            <article
              key={purchase.purchaseId}
              className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[#f0f1ff] px-4 py-3 sm:px-6">
                <p className="flex items-center gap-2 text-sm font-bold text-brand">
                  <BadgeCheck className="h-4 w-4" aria-hidden="true" />
                  Program aktif
                </p>
                <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                  LUNAS
                </span>
              </div>
              <div className="grid gap-4 p-4 sm:grid-cols-[112px_minmax(0,1fr)_auto] sm:items-center sm:p-6">
                <div className="relative aspect-[1.6] overflow-hidden rounded-xl bg-[#f1f2ff] sm:aspect-square">
                  <Image
                    src={purchase.program.image}
                    alt={`Ilustrasi ${purchase.program.title}`}
                    fill
                    sizes="112px"
                    className="object-contain p-2"
                  />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wide text-brand">
                    {purchase.program.pathName}
                  </p>
                  <h3 className="mt-1 text-lg font-bold text-ink">
                    {purchase.program.title}
                  </h3>
                  <p className="mt-1 text-sm text-body">
                    Total {formatRupiah(purchase.amount)} · Progres{" "}
                    {purchase.learningProgress}%
                  </p>
                </div>
                <Link
                  href={`/roadmap`}
                  className="bk-button-secondary min-h-11 sm:min-w-40"
                >
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Mulai belajar
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="bk-surface flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-ink">Belum ada program yang dibeli</p>
            <p className="mt-1 text-sm text-body">
              Program yang berhasil dibayar akan muncul di sini.
            </p>
          </div>
          <Link href="/program-belajar" className="bk-button-primary min-h-10">
            Jelajahi program
          </Link>
        </div>
      )}
    </section>
  );
}
