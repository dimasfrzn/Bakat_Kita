"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, CheckCircle2, Eye, EyeOff, LoaderCircle } from "lucide-react";

const initialValues = {
  fullName: "",
  email: "",
  password: "",
  confirmPassword: "",
  acceptTerms: false,
  acceptPrivacy: false,
};

function validate(values) {
  if (!values.fullName.trim()) return "Nama lengkap wajib diisi.";
  if (values.fullName.trim().length < 2) return "Nama lengkap minimal 2 karakter.";
  if (values.fullName.trim().length > 120) return "Nama lengkap maksimal 120 karakter.";
  if (!values.email.trim()) return "Email wajib diisi.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) return "Format email tidak valid.";
  if (!values.password) return "Password wajib diisi.";
  if (values.password.length < 12) return "Password minimal 12 karakter.";
  if (new TextEncoder().encode(values.password).length > 72) return "Password terlalu panjang.";
  if (!/[a-z]/.test(values.password)) return "Password harus mengandung huruf kecil.";
  if (!/[A-Z]/.test(values.password)) return "Password harus mengandung huruf besar.";
  if (!/[0-9]/.test(values.password)) return "Password harus mengandung angka.";
  if (!values.confirmPassword) return "Konfirmasi password wajib diisi.";
  if (values.confirmPassword !== values.password) return "Konfirmasi password belum sama.";
  if (!values.acceptTerms) return "Syarat dan ketentuan wajib disetujui.";
  if (!values.acceptPrivacy) return "Kebijakan privasi wajib disetujui.";
  return "";
}

export default function RegisterForm() {
  const router = useRouter();
  const [values, setValues] = useState(initialValues);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  function updateField(event) {
    const { name, value, checked, type } = event.target;
    setValues((current) => ({ ...current, [name]: type === "checkbox" ? checked : value }));
    setError("");
    setSuccess("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSuccess("");

    const validationMessage = validate(values);
    if (validationMessage) {
      setError(validationMessage);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          fullName: values.fullName,
          email: values.email,
          password: values.password,
          confirmPassword: values.confirmPassword,
          acceptTerms: values.acceptTerms,
          acceptPrivacy: values.acceptPrivacy,
        }),
      });
      const payload = await response.json().catch(() => null);

      if (!response.ok || !payload?.success) {
        const fieldMessage = Object.values(payload?.errors || {}).flat().find(Boolean);
        throw new Error(fieldMessage || payload?.message || "Registrasi gagal diproses. Silakan coba kembali.");
      }

      setSuccess(payload.message || "Akun berhasil dibuat. Silakan masuk melalui halaman Login.");
      window.setTimeout(() => router.replace("/login?registered=1"), 500);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Registrasi gagal diproses. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="bk-page flex min-h-screen items-center justify-center px-4 py-8 sm:px-6">
      <section className="w-full max-w-xl">
        <Link href="/" aria-label="BakatKita, halaman utama" className="mx-auto mb-6 flex w-fit rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1675E8]">
          <Image src="/images/branding/bakatkita-logo-transparent.png" alt="BakatKita — Platform Belajar dan Pengembangan Karier" width={250} height={67} priority className="h-12 w-auto object-contain sm:h-[54px]" />
        </Link>

        <div className="rounded-3xl border border-[var(--bk-border)] bg-white p-5 shadow-[0_18px_55px_rgba(15,23,42,0.08)] sm:p-8">
          <p className="bk-eyebrow">Bergabung dengan BakatKita</p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Buat akun baru</h1>
          <p className="mt-2 text-sm leading-6 text-body">Isi data berikut untuk membuat akun belajar BakatKita.</p>

          {error && <div role="alert" className="bk-alert-error mt-5 flex items-start gap-3 p-3 text-sm"><AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" /><p>{error}</p></div>}
          {success && <div role="status" className="bk-alert-success mt-5 flex items-start gap-3 p-3 text-sm"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" /><p>{success} <Link href="/login" className="font-bold underline underline-offset-2">Masuk ke Login</Link></p></div>}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="fullName" className="mb-2 block text-sm font-semibold text-ink">Nama Lengkap</label>
              <input id="fullName" name="fullName" type="text" autoComplete="name" required maxLength={120} disabled={loading} value={values.fullName} onChange={updateField} placeholder="Nama lengkap" className="bk-input px-3.5 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-blue-600/10 disabled:opacity-60" />
            </div>

            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-semibold text-ink">Email</label>
              <input id="email" name="email" type="email" autoComplete="email" required maxLength={190} disabled={loading} value={values.email} onChange={updateField} placeholder="nama@email.com" className="bk-input px-3.5 text-sm outline-none transition focus:border-brand focus:ring-4 focus:ring-blue-600/10 disabled:opacity-60" />
            </div>

            <div>
              <label htmlFor="password" className="mb-2 block text-sm font-semibold text-ink">Password</label>
              <div className="flex items-center rounded-lg border border-[var(--bk-border)] bg-white pr-2 transition focus-within:border-brand focus-within:ring-4 focus-within:ring-blue-600/10">
                <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" required disabled={loading} value={values.password} onChange={updateField} placeholder="Minimal 12 karakter" className="min-w-0 flex-1 rounded-lg bg-transparent px-3.5 py-3 text-sm text-ink outline-none placeholder:text-muted disabled:opacity-60" />
                <button type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"} disabled={loading} className="rounded-md p-2 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1675E8] disabled:opacity-50">{showPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button>
              </div>
              <p className="mt-1.5 text-xs leading-5 text-muted">Minimal 12 karakter, dengan huruf kecil, huruf besar, dan angka.</p>
            </div>

            <div>
              <label htmlFor="confirmPassword" className="mb-2 block text-sm font-semibold text-ink">Konfirmasi Password</label>
              <div className="flex items-center rounded-lg border border-[var(--bk-border)] bg-white pr-2 transition focus-within:border-brand focus-within:ring-4 focus-within:ring-blue-600/10">
                <input id="confirmPassword" name="confirmPassword" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" required disabled={loading} value={values.confirmPassword} onChange={updateField} placeholder="Ulangi password" className="min-w-0 flex-1 rounded-lg bg-transparent px-3.5 py-3 text-sm text-ink outline-none placeholder:text-muted disabled:opacity-60" />
                <button type="button" onClick={() => setShowConfirmPassword((current) => !current)} aria-label={showConfirmPassword ? "Sembunyikan konfirmasi password" : "Tampilkan konfirmasi password"} disabled={loading} className="rounded-md p-2 text-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1675E8] disabled:opacity-50">{showConfirmPassword ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button>
              </div>
            </div>

            <div className="space-y-3 pt-1 text-sm text-body">
              <label className="flex items-start gap-2.5"><input name="acceptTerms" type="checkbox" required disabled={loading} checked={values.acceptTerms} onChange={updateField} className="mt-1 h-4 w-4 shrink-0 accent-[#1675E8]" /><span>Saya menyetujui syarat dan ketentuan BakatKita.</span></label>
              <label className="flex items-start gap-2.5"><input name="acceptPrivacy" type="checkbox" required disabled={loading} checked={values.acceptPrivacy} onChange={updateField} className="mt-1 h-4 w-4 shrink-0 accent-[#1675E8]" /><span>Saya menyetujui kebijakan privasi BakatKita.</span></label>
            </div>

            <button type="submit" disabled={loading} className="bk-button-primary mt-2 w-full gap-2 rounded-xl bg-[#1675E8] hover:bg-[#105FBE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102B55] disabled:opacity-60">
              {loading ? <><LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> Memproses registrasi...</> : "Buat Akun"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-body">Sudah memiliki akun? <Link href="/login" className="font-semibold text-[#1675E8] hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1675E8]">Masuk ke Login</Link></p>
        </div>
      </section>
    </main>
  );
}
