"use client";

import { useEffect, useState } from "react";
import { Wallet } from "lucide-react";
import { formatIdr, MentoringStatusBadge } from "@/components/mentoring/mentoring-status-badge";

export default function MentorPayoutsView() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/mentor/mentoring/payouts", { credentials: "same-origin" })
      .then((r) => r.json().then((j) => ({ ok: r.ok, j })))
      .then(({ ok, j }) => {
        if (!active) return;
        if (ok && j?.success) {
          setData(j);
        } else {
          setError(j?.message || "Gagal memuat data kompensasi mentoring.");
        }
      })
      .catch(() => {
        if (active) setError("Terjadi kendala koneksi saat memuat kompensasi.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Memuat data kompensasi mentoring...
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-semibold text-rose-700">
        {error || "Data kompensasi mentoring belum tersedia."}
      </div>
    );
  }

  const s = data.summary || {};
  const batches = data.batches || [];
  const adjustments = data.adjustments || [];

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-sky-100 bg-white p-5">
        <div className="flex items-center gap-2">
          <Wallet className="h-5 w-5 text-[#105fbe]" />
          <h1 className="text-lg font-extrabold text-public-navy">Kompensasi & Pencairan Mentoring</h1>
        </div>
        <p className="mt-1 text-xs text-slate-600">
          Pantau estimasi pendapatan dari sesi terjadwal, status verifikasi, nominal siap dicairkan, dan histori batch transfer Admin.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-bold text-slate-500">ESTIMASI BERJALAN</p>
          <p className="mt-1 text-lg font-extrabold text-public-navy">{formatIdr(s.estimatedPendingIdr)}</p>
          <p className="mt-1 text-[11px] text-slate-500">Sesi aktif &amp; masa tunggu H+48 jam</p>
        </div>
        <div className="rounded-2xl border border-amber-200 bg-amber-50/40 p-4">
          <p className="text-[11px] font-bold text-amber-800">MENUNGGU VERIFIKASI</p>
          <p className="mt-1 text-lg font-extrabold text-amber-900">{formatIdr(s.pendingVerificationIdr)}</p>
          <p className="mt-1 text-[11px] text-amber-700">Kehadiran no-show ditinjau Admin</p>
        </div>
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/40 p-4">
          <p className="text-[11px] font-bold text-emerald-800">SIAP DICAIRKAN</p>
          <p className="mt-1 text-lg font-extrabold text-emerald-900">{formatIdr(s.eligibleIdr)}</p>
          <p className="mt-1 text-[11px] text-emerald-700">Siap masuk batch transfer Admin</p>
        </div>
        <div className="rounded-2xl border border-sky-200 bg-sky-50/40 p-4">
          <p className="text-[11px] font-bold text-[#105fbe]">DALAM BATCH</p>
          <p className="mt-1 text-lg font-extrabold text-[#105fbe]">{formatIdr(s.inBatchIdr)}</p>
          <p className="mt-1 text-[11px] text-slate-500">Sedang diproses di batch DRAFT</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-bold text-slate-500">SUDAH DICAIRKAN</p>
          <p className="mt-1 text-lg font-extrabold text-emerald-700">{formatIdr(s.paidIdr)}</p>
          <p className="mt-1 text-[11px] text-slate-500">Total transfer telah selesai</p>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-extrabold text-public-navy">Histori Batch Pencairan</h2>
        {batches.length === 0 ? (
          <p className="mt-3 rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
            Belum ada batch pencairan kompensasi yang tercatat.
          </p>
        ) : (
          <div className="mt-3 space-y-2">
            {batches.map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 text-xs"
              >
                <div>
                  <p className="font-bold text-public-navy">
                    {b.batchCode} ({b.itemsCount} sesi)
                  </p>
                  <p className="text-slate-600">
                    Gross: {formatIdr(b.grossAmountIdr)} • Potongan: {formatIdr(b.adjustmentAmountIdr)} • Net:{" "}
                    <strong>{formatIdr(b.netAmountIdr)}</strong>
                  </p>
                  {b.transferReference && (
                    <p className="text-[11px] text-slate-500">Ref Transfer: {b.transferReference}</p>
                  )}
                </div>
                <MentoringStatusBadge status={b.status} kind="payout" />
              </div>
            ))}
          </div>
        )}
      </div>

      {adjustments.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-extrabold text-public-navy">Penyesuaian Kompensasi (Clawback)</h2>
          <div className="mt-3 space-y-2">
            {adjustments.map((a) => (
              <div
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 text-xs"
              >
                <span>
                  Booking #{a.bookingId} • {a.adjustmentType} • <strong>{formatIdr(a.amountIdr)}</strong>
                </span>
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                  {a.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
