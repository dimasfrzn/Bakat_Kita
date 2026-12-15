"use client";

import { LogOut } from "lucide-react";
import { formatPaidAtWib } from "@/components/elearning/checkout-shared-ui";

export default function AccountSecurityTab({
  currentPassword,
  newPassword,
  confirmNewPassword,
  savingPassword,
  passwordFeedback,
  loggingOutAll,
  loginHistory = [],
  onChangeCurrentPassword,
  onChangeNewPassword,
  onChangeConfirmNewPassword,
  onSubmitPassword,
  onLogoutAllDevices,
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-xl font-extrabold text-public-navy">
          Keamanan Akun
        </h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Perbarui kata sandi akunmu secara berkala untuk menjaga keamanan data.
        </p>
      </div>

      <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm">
        <form onSubmit={onSubmitPassword} className="max-w-lg space-y-4">
          <div>
            <label
              htmlFor="current-password"
              className="block text-xs font-bold text-slate-700"
            >
              Password Saat Ini
            </label>
            <input
              id="current-password"
              type="password"
              required
              value={currentPassword}
              onChange={(e) => onChangeCurrentPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#105fbe] focus:ring-2 focus:ring-sky-100"
            />
          </div>

          <div>
            <label
              htmlFor="new-password"
              className="block text-xs font-bold text-slate-700"
            >
              Password Baru
            </label>
            <input
              id="new-password"
              type="password"
              required
              value={newPassword}
              onChange={(e) => onChangeNewPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#105fbe] focus:ring-2 focus:ring-sky-100"
            />
            <p className="mt-1 text-[11px] text-slate-500">
              Minimal 12 karakter, mengandung huruf besar, huruf kecil, dan angka.
            </p>
          </div>

          <div>
            <label
              htmlFor="confirm-new-password"
              className="block text-xs font-bold text-slate-700"
            >
              Konfirmasi Password Baru
            </label>
            <input
              id="confirm-new-password"
              type="password"
              required
              value={confirmNewPassword}
              onChange={(e) => onChangeConfirmNewPassword(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-[#105fbe] focus:ring-2 focus:ring-sky-100"
            />
          </div>

          {passwordFeedback.message ? (
            <p
              role="status"
              className={`rounded-xl px-4 py-2.5 text-xs font-semibold ${
                passwordFeedback.type === "error"
                  ? "border border-rose-200 bg-rose-50 text-rose-700"
                  : "border border-emerald-200 bg-emerald-50 text-emerald-700"
              }`}
            >
              {passwordFeedback.message}
            </p>
          ) : null}

          <button
            type="submit"
            disabled={savingPassword}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#105fbe] px-6 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] disabled:opacity-60"
          >
            {savingPassword ? "Menyimpan..." : "Ubah Password"}
          </button>
        </form>
      </div>

      {/* RIWAYAT SESI LOGIN & LOGOUT SEMUA PERANGKAT */}
      <div className="rounded-3xl border border-sky-100 bg-white p-6 shadow-sm space-y-5">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-base font-extrabold text-public-navy">
              Sesi &amp; Riwayat Login
            </h3>
            <p className="mt-0.5 text-xs text-slate-500">
              Pantau aktivitas masuk akun dan akhiri seluruh sesi aktif di perangkat lain.
            </p>
          </div>
          <button
            type="button"
            disabled={loggingOutAll}
            onClick={onLogoutAllDevices}
            className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 text-xs font-bold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            {loggingOutAll ? "Memproses..." : "Logout dari Semua Perangkat"}
          </button>
        </div>

        {loginHistory.length === 0 ? (
          <p className="text-xs text-slate-500">Belum ada riwayat login yang tercatat.</p>
        ) : (
          <ul className="divide-y divide-slate-100 text-xs">
            {loginHistory.map((item) => (
              <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="font-bold text-public-navy">{item.title}</p>
                  <p className="text-[11px] text-slate-500">{item.detail}</p>
                </div>
                <span className="shrink-0 text-[11px] text-slate-500">
                  {formatPaidAtWib(item.createdAt)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
