"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";

export default function ResetPasswordClient({ token = "" }) {
  const [tokenState, setTokenState] = useState("checking"); // checking | valid | invalid
  const [tokenReason, setTokenReason] = useState("");

  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!token) return undefined;
    let active = true;
    fetch(`/api/auth/reset-password?token=${encodeURIComponent(token)}`, {
      cache: "no-store",
    })
      .then(async (res) => {
        const json = await res.json().catch(() => null);
        if (!active) return;
        if (res.ok && json?.success && json?.data?.valid) {
          setTokenState("valid");
        } else {
          setTokenState("invalid");
          setTokenReason(json?.data?.reason || "INVALID");
        }
      })
      .catch(() => {
        if (active) setTokenState("invalid");
      });
    return () => {
      active = false;
    };
  }, [token]);

  const rules = [
    { label: "Minimal 12 karakter", met: newPassword.length >= 12 && newPassword.length <= 72 },
    { label: "Mengandung huruf kecil (a-z)", met: /[a-z]/.test(newPassword) },
    { label: "Mengandung huruf besar (A-Z)", met: /[A-Z]/.test(newPassword) },
    { label: "Mengandung angka (0-9)", met: /[0-9]/.test(newPassword) },
    {
      label: "Konfirmasi password sama",
      met: Boolean(newPassword) && newPassword === confirmNewPassword,
    },
  ];
  const allRulesMet = rules.every((r) => r.met);

  async function handleSubmit(e) {
    e.preventDefault();
    if (submitting) return;
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          token,
          newPassword,
          confirmNewPassword,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.message || "Password baru belum dapat disimpan.");
        return;
      }
      setSuccess(
        json.message || "Password berhasil diperbarui. Silakan masuk dengan password baru Anda."
      );
    } catch {
      setError("Terjadi gangguan jaringan saat menyimpan password baru.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="bk-login-bg relative flex min-h-screen w-full flex-col justify-center overflow-x-hidden px-4 py-8 font-sans text-[#102A63] sm:px-8">
      <div className="mx-auto grid w-full max-w-[1040px] items-center gap-8 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="flex flex-col gap-5">
          <Link
            href="/"
            aria-label="BakatKita, halaman utama"
            className="inline-flex w-fit items-center focus-visible:outline-2 focus-visible:outline-[#075BFF]"
          >
            <Image
              src="/images/branding/BakatKita-logo.png"
              alt="BakatKita"
              width={240}
              height={80}
              priority
              className="h-11 w-auto object-contain sm:h-12"
            />
          </Link>

          <div className="rounded-[28px] border border-white/95 bg-gradient-to-b from-white/95 via-[#F5FAFF]/92 to-[#EAF4FF]/90 p-6 shadow-[0_24px_60px_rgba(7,91,255,0.14)] backdrop-blur-xl sm:rounded-[32px] sm:p-8">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#075BFF]">
              Atur Ulang Password
            </p>
            <h1 className="mt-1.5 text-[28px] font-extrabold leading-tight tracking-tight text-[#102A63] sm:text-[34px]">
              Buat <span className="bk-logo-text-gradient italic pr-1">Password Baru</span>
            </h1>

          {tokenState === "checking" ? (
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
              <LoaderCircle className="h-5 w-5 animate-spin text-[#105fbe]" aria-hidden="true" />
              Memverifikasi tautan reset password...
            </div>
          ) : tokenState === "invalid" ? (
            <div className="mt-6 space-y-4 rounded-2xl border border-rose-200 bg-rose-50 p-5">
              <div className="flex items-start gap-3">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-700" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-rose-900">
                    {tokenReason === "USED"
                      ? "Tautan Sudah Pernah Digunakan"
                      : tokenReason === "EXPIRED"
                        ? "Tautan Reset Sudah Kedaluwarsa"
                        : "Tautan Reset Password Tidak Valid"}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-rose-800">
                    Silakan ajukan permintaan reset password baru melalui halaman Lupa Password.
                  </p>
                </div>
              </div>
              <Link href="/forgot-password" className="bk-button-primary inline-flex w-full justify-center">
                Ajukan Reset Password Baru
              </Link>
            </div>
          ) : success ? (
            <div className="mt-6 space-y-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-5">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-emerald-950">Password Berhasil Diperbarui</p>
                  <p className="mt-1 text-xs leading-5 text-emerald-900">{success}</p>
                </div>
              </div>
              <Link href="/login" className="bk-button-primary inline-flex w-full justify-center">
                Masuk ke Akun Saya
              </Link>
            </div>
          ) : (
            <>
              <p className="mt-3 leading-7 text-body">
                Pastikan password baru Anda kuat dan belum pernah digunakan pada layanan lain.
              </p>

              {error && (
                <div role="alert" className="bk-alert-error mt-5 flex items-start gap-3 p-3.5 text-sm">
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <p>{error}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                <div>
                  <label htmlFor="new-password" className="mb-1.5 block text-sm font-semibold text-ink">
                    Password Baru
                  </label>
                  <div className="flex items-center gap-3 rounded-xl border border-[var(--bk-border)] bg-white px-4 transition focus-within:border-brand focus-within:ring-4 focus-within:ring-cyan-700/10">
                    <LockKeyhole size={18} aria-hidden="true" className="shrink-0 text-muted" />
                    <input
                      id="new-password"
                      type={showNew ? "text" : "password"}
                      required
                      disabled={submitting}
                      value={newPassword}
                      onChange={(e) => {
                        setNewPassword(e.target.value);
                        setError("");
                      }}
                      placeholder="Minimal 12 karakter"
                      className="min-w-0 flex-1 bg-transparent py-3 text-sm text-ink outline-none placeholder:text-muted"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNew((v) => !v)}
                      aria-label={showNew ? "Sembunyikan password" : "Tampilkan password"}
                      className="rounded-md p-1 text-muted hover:text-ink"
                    >
                      {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="confirm-password" className="mb-1.5 block text-sm font-semibold text-ink">
                    Konfirmasi Password Baru
                  </label>
                  <div className="flex items-center gap-3 rounded-xl border border-[var(--bk-border)] bg-white px-4 transition focus-within:border-brand focus-within:ring-4 focus-within:ring-cyan-700/10">
                    <LockKeyhole size={18} aria-hidden="true" className="shrink-0 text-muted" />
                    <input
                      id="confirm-password"
                      type={showConfirm ? "text" : "password"}
                      required
                      disabled={submitting}
                      value={confirmNewPassword}
                      onChange={(e) => {
                        setConfirmNewPassword(e.target.value);
                        setError("");
                      }}
                      placeholder="Ulangi password baru"
                      className="min-w-0 flex-1 bg-transparent py-3 text-sm text-ink outline-none placeholder:text-muted"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm((v) => !v)}
                      aria-label={showConfirm ? "Sembunyikan password" : "Tampilkan password"}
                      className="rounded-md p-1 text-muted hover:text-ink"
                    >
                      {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <ul className="space-y-1.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 text-xs">
                  {rules.map((r) => (
                    <li
                      key={r.label}
                      className={`flex items-center gap-2 font-semibold ${
                        r.met ? "text-emerald-700" : "text-slate-500"
                      }`}
                    >
                      <CheckCircle2
                        className={`h-3.5 w-3.5 shrink-0 ${
                          r.met ? "text-emerald-600" : "text-slate-300"
                        }`}
                        aria-hidden="true"
                      />
                      {r.label}
                    </li>
                  ))}
                </ul>

                <button
                  type="submit"
                  disabled={submitting || !allRulesMet}
                  className="bk-login-btn-shine inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#22B8FF] via-[#127CFF] to-[#075BFF] px-6 text-[15px] font-bold text-white shadow-[0_14px_30px_rgba(7,91,255,0.28)] transition hover:shadow-[0_18px_36px_rgba(7,91,255,0.36)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075BFF] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
                      Menyimpan Password...
                    </>
                  ) : (
                    "Simpan Password Baru"
                  )}
                </button>
              </form>
            </>
          )}

          <div className="my-5 h-px w-full bg-[#DCE8F8]" aria-hidden="true" />

          <p className="text-center text-sm text-[#102A63]/80">
            <Link href="/login" className="font-bold text-[#075BFF] hover:underline">
              Kembali ke halaman Login
            </Link>
          </p>
        </div>
      </section>

      <aside className="hidden rounded-[28px] border border-white/85 bg-white/65 p-8 shadow-[0_20px_55px_rgba(7,91,255,0.1)] backdrop-blur-md lg:block">
        <span className="inline-flex items-center rounded-full border border-[#BAE6FD] bg-[#E0F2FE] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#075BFF]">
          Standar Keamanan BakatKita
        </span>
        <h2 className="mt-4 text-3xl font-extrabold leading-tight tracking-tight text-[#102A63]">
          Password kuat menjaga akun Anda tetap aman.
        </h2>
        <p className="mt-3 text-[15px] leading-7 text-[#102A63]/80">
          Gunakan kombinasi minimal 12 karakter dengan huruf besar, huruf kecil, dan angka.
        </p>
        <div className="mt-7 rounded-2xl border border-white/95 bg-white/90 p-5 shadow-[0_14px_35px_rgba(7,91,255,0.08)]">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E0F2FE] text-[#075BFF]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-4 text-sm font-extrabold text-[#102A63]">Token Sekali Pakai</p>
          <p className="mt-1.5 text-sm leading-6 text-[#102A63]/75">
            Setelah password baru tersimpan, tautan reset otomatis hangus dan tidak dapat dipakai
            kembali.
          </p>
        </div>
      </aside>
    </div>
    </main>
  );
}
