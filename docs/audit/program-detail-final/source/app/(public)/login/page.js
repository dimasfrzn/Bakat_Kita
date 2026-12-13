"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  LoaderCircle,
  CheckCircle2,
  AlertCircle,
  Compass,
} from "lucide-react";

export default function LoginPage() {
  const router = useRouter();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (url.searchParams.get("registered") !== "1") return;

    const noticeTimer = window.setTimeout(() => {
      setSuccess("Registrasi berhasil! Silakan login menggunakan akun yang telah dibuat.");
    }, 0);
    url.searchParams.delete("registered");
    window.history.replaceState(window.history.state, "", `${url.pathname}${url.search}${url.hash}`);
    return () => window.clearTimeout(noticeTimer);
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Email wajib diisi.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Format email tidak valid.");
      return;
    }
    if (!password) {
      setError("Password wajib diisi.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          email,
          password,
          next: new URLSearchParams(window.location.search).get("next"),
        }),
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.success) {
        throw new Error(payload?.message || "Login gagal diproses. Silakan coba kembali.");
      }
      setSuccess("Login berhasil. Mengalihkan halaman...");
      router.replace(typeof payload.redirectTo === "string" ? payload.redirectTo : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal diproses. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="bk-page grid min-h-screen lg:grid-cols-[1fr_0.9fr]">
      <section className="flex flex-col px-5 py-6 sm:px-10 lg:px-14 xl:px-20">
        <Link href="/" aria-label="BakatKita, halaman utama" className="inline-flex w-fit items-center rounded-lg focus-visible:outline-2 focus-visible:outline-public-royal"><Image src="/images/branding/bakatkita-logo-transparent.png" alt="BakatKita — Platform Belajar dan Pengembangan Karier" width={250} height={67} priority className="h-12 w-auto object-contain sm:h-[54px]" /></Link>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-10">
          <p className="bk-eyebrow">Ruang peserta</p><h1 className="mt-3 text-3xl font-bold tracking-tight text-ink sm:text-4xl">Selamat datang!</h1><p className="mt-3 leading-7 text-body">Masuk dan lanjutkan perjalanan menemukan potensi kariermu.</p>
          {error && <div role="alert" className="bk-alert-error mt-5 flex items-start gap-3 p-3 text-sm"><AlertCircle className="mt-0.5 h-5 w-5 shrink-0" /><p>{error}</p></div>}
          {success && <div role="status" className="bk-alert-success mt-5 flex items-start gap-3 p-3 text-sm"><CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" /><p>{success}</p></div>}
          <form onSubmit={handleSubmit} className="mt-7 space-y-5" noValidate>
            <div><label htmlFor="email" className="mb-2 block text-sm font-semibold text-ink">Email</label><div className="flex items-center gap-3 rounded-xl border border-[var(--bk-border)] bg-white px-4 transition focus-within:border-brand focus-within:ring-4 focus-within:ring-cyan-700/10"><Mail size={18} aria-hidden="true" className="shrink-0 text-muted" /><input id="email" name="email" type="email" autoComplete="email" placeholder="nama@email.com" required disabled={loading} value={email} onChange={(event) => { setEmail(event.target.value); setError(""); setSuccess(""); }} className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-ink outline-none placeholder:text-muted disabled:opacity-60" /></div></div>
            <div><label htmlFor="password" className="mb-2 block text-sm font-semibold text-ink">Password</label><div className="flex items-center gap-3 rounded-xl border border-[var(--bk-border)] bg-white px-4 transition focus-within:border-brand focus-within:ring-4 focus-within:ring-cyan-700/10"><LockKeyhole size={18} aria-hidden="true" className="shrink-0 text-muted" /><input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Masukkan password" required disabled={loading} value={password} onChange={(event) => { setPassword(event.target.value); setError(""); setSuccess(""); }} className="min-w-0 flex-1 bg-transparent py-3.5 text-sm text-ink outline-none placeholder:text-muted disabled:opacity-60" /><button type="button" onClick={() => setShowPassword((current) => !current)} aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"} disabled={loading} className="rounded-md p-1 text-muted hover:text-ink disabled:opacity-50">{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></div>
            <button type="submit" disabled={loading} className="bk-button-primary w-full focus-visible:outline-2 focus-visible:outline-offset-2">{loading ? <><LoaderCircle size={18} className="animate-spin" /> Memproses...</> : "Masuk BakatKita"}</button>
          </form>
          <p className="mt-7 text-center text-sm text-body">Belum punya akun? <Link href="/register" className="font-semibold text-brand hover:underline">Daftar sekarang</Link></p><Link href="/" className="mt-6 inline-flex items-center justify-center gap-2 text-sm font-semibold text-muted hover:text-brand">Kembali ke beranda</Link>
        </div>
      </section>
      <aside className="relative hidden overflow-hidden border-l border-[var(--bk-border)] bg-[var(--bk-primary-light)] p-10 lg:flex lg:items-center lg:justify-center xl:p-16"><div className="w-full max-w-lg"><span className="bk-eyebrow">Temukan arah. Bangun kemampuan.</span><h2 className="mt-5 text-4xl font-bold leading-tight tracking-tight text-ink">Mulai dari mengenali minatmu.</h2><p className="mt-5 max-w-md text-lg leading-8 text-body">Career Discovery membantumu melihat profil minat dan mengeksplorasi rekomendasi jalur karier.</p><div className="mt-10 rounded-3xl border border-white bg-white p-6 shadow-[0_18px_55px_rgba(15,23,42,0.08)]"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bk-primary-light)] text-brand"><Compass className="h-6 w-6" aria-hidden="true" /></span><p className="mt-5 text-sm font-bold text-ink">Career Discovery</p><p className="mt-2 text-sm leading-6 text-body">Kenali minat karier, lalu tinjau path yang relevan berdasarkan hasil assessment.</p></div></div></aside>
    </main>
  );
}



