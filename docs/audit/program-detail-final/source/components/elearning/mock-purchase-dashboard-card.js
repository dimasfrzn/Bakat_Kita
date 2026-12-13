"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BadgeCheck, BookOpen, CircleHelp } from "lucide-react";
import { formatRupiah } from "@/lib/elearning/course-catalog";
import { getMockPurchases } from "@/lib/elearning/mock-purchase-service";

export default function MockPurchaseDashboardCard({ userId }) {
  const [purchases, setPurchases] = useState(null);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => setPurchases(getMockPurchases(userId)), 0);
    return () => window.clearTimeout(timeoutId);
  }, [userId]);

  if (purchases === null) return <section className="mb-5 bk-surface p-5 text-sm text-body" role="status">Memuat program mock akun…</section>;

  return <section className="mb-5" aria-labelledby="mock-purchases-title">
    <div className="mb-3 flex flex-wrap items-end justify-between gap-2"><div><p className="bk-eyebrow">Pembelian simulasi</p><h2 id="mock-purchases-title" className="mt-1 text-xl font-bold text-ink">Program saya</h2></div><span className="text-xs text-muted">Akses lokal untuk akun ini</span></div>
    {purchases.length ? <div className="space-y-3">{purchases.map((purchase) => <article key={purchase.purchaseId} className="overflow-hidden rounded-2xl border border-indigo-100 bg-white shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#f0f1ff] px-4 py-3 sm:px-6"><p className="flex items-center gap-2 text-sm font-bold text-brand"><BadgeCheck className="h-4 w-4" aria-hidden="true" />Program mock tersimpan</p><span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">LUNAS · SIMULASI</span></div>
      <div className="grid gap-4 p-4 sm:grid-cols-[112px_minmax(0,1fr)_auto] sm:items-center sm:p-6"><div className="relative aspect-[1.6] overflow-hidden rounded-xl bg-[#f1f2ff] sm:aspect-square"><Image src={purchase.program.image} alt={`Ilustrasi ${purchase.program.title}`} fill sizes="112px" className="object-contain p-2" /></div><div className="min-w-0"><p className="text-xs font-bold uppercase tracking-wide text-brand">{purchase.program.pathName}</p><h3 className="mt-1 text-lg font-bold text-ink">{purchase.program.title}</h3><p className="mt-1 text-sm text-body">Total mock {formatRupiah(purchase.amount)} · Progres {purchase.learningProgress}%</p><p className="mt-2 flex items-start gap-2 text-xs leading-5 text-amber-800"><CircleHelp className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />Pembelian ini tidak membuat Enrollment. Kurikulum resmi belum tersedia dan materi belum dapat dibuka.</p></div><Link href={`/program-belajar/${purchase.programSlug}#kurikulum`} className="bk-button-secondary min-h-11 sm:min-w-40"><BookOpen className="h-4 w-4" aria-hidden="true" />Lihat program</Link></div>
    </article>)}</div> : <div className="bk-surface flex flex-col items-start gap-3 p-5 sm:flex-row sm:items-center sm:justify-between"><div><p className="font-semibold text-ink">Belum ada program yang dibeli</p><p className="mt-1 text-sm text-body">Program simulasi yang berhasil dibayar akan muncul di sini.</p></div><Link href="/program-belajar" className="bk-button-primary min-h-10">Jelajahi program</Link></div>}
  </section>;
}
