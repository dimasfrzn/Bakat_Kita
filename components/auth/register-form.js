"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  User,
} from "lucide-react";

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

const HANGING_CARDS = [
  {
    id: "petakan",
    title: "Petakan Minat & Skill",
    desc: "Mulai dari Career Discovery & Skill Assessment.",
    delay: 0.18,
  },
  {
    id: "belajar",
    title: "Belajar Terarah & Sertifikat",
    desc: "Akses materi, kuis, final project, dan raih sertifikat.",
    delay: 0.28,
  },
  {
    id: "mentoring",
    title: "Mentoring 1-on-1 & Review CV AI",
    desc: "Poles CV dan konsultasi langsung bersama mentor.",
    delay: 0.38,
  },
];

export default function RegisterForm() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();

  const [values, setValues] = useState(initialValues);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const hasMinLen = values.password.length >= 12;
  const hasLowerUpper = /[a-z]/.test(values.password) && /[A-Z]/.test(values.password);
  const hasNumber = /[0-9]/.test(values.password);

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
        throw new Error(
          fieldMessage || payload?.message || "Registrasi gagal diproses. Silakan coba kembali."
        );
      }

      setSuccess(payload.message || "Akun berhasil dibuat. Silakan masuk melalui halaman Login.");
      window.setTimeout(() => router.replace("/login?registered=1"), 500);
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Registrasi gagal diproses. Silakan coba kembali."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative flex min-h-screen w-full flex-col justify-center overflow-x-hidden bg-[#DFF0FF] font-sans text-[#0F2C6B]">
      {/* Full-bleed Background Asset */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden lg:absolute">
        <Image
          src="/images/BA/BG-Daftar.png"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        {/* Subtle mobile readability overlay when stacked vertically */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#0447B8]/70 via-[#0C66DF]/45 to-[#EBF5FF]/90 lg:hidden" />
      </div>

      {/* Main 2-Column Content Layer */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1920px] flex-1 items-center gap-8 px-4 py-6 sm:px-8 lg:grid-cols-[55%_45%] lg:gap-6 lg:px-10 lg:py-8 xl:px-14 2xl:px-20">
        {/* LEFT SECTION — HERO & 3 HANGING FEATURE CARDS */}
        <section className="relative flex flex-col justify-center gap-4 lg:gap-5">
          {/* Decorative 4-point stars matching design */}
          <svg
            aria-hidden="true"
            viewBox="0 0 32 32"
            className="pointer-events-none absolute right-[8%] top-[4%] z-10 hidden h-7 w-7 text-[#38BDF8]/80 lg:block"
          >
            <path
              d="M16 0 C17.5 11 21 14.5 32 16 C21 17.5 17.5 21 16 32 C14.5 21 11 17.5 0 16 C11 14.5 14.5 11 16 0 Z"
              fill="currentColor"
            />
          </svg>

          {/* Top-Left Brand Logo */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="relative z-20 shrink-0"
          >
            <Link
              href="/"
              aria-label="BakatKita, halaman utama"
              className="relative inline-flex w-fit items-center focus-visible:outline-2 focus-visible:outline-white"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute -inset-x-4 -inset-y-2 rounded-full bg-white/30 blur-xl"
              />
              <Image
                src="/images/branding/BakatKita-logo.png"
                alt="BakatKita"
                width={260}
                height={87}
                priority
                className="relative h-12 w-auto object-contain brightness-[1.38] contrast-[1.08] drop-shadow-[0_2px_14px_rgba(255,255,255,0.85)] lg:h-14"
              />
            </Link>
          </motion.div>

          {/* Middle Hero Row: Headline/Desc on Left + Large 3D Avatar on Right */}
          <div className="relative z-10 grid items-center gap-2 sm:grid-cols-[1.02fr_0.98fr] lg:grid-cols-[49%_51%] lg:items-end">
            {/* Hero Text Stack */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.08 }}
              className="relative z-20 flex flex-col items-start self-center pb-2 lg:pb-8"
            >
              <h1 className="text-[32px] font-extrabold leading-[1.04] tracking-[-0.02em] text-white sm:text-[38px] lg:text-[40px] xl:text-[48px]">
                <span className="block drop-shadow-[0_4px_16px_rgba(3,34,110,0.28)]">
                  Belajar Hari Ini,
                </span>
                <span className="block drop-shadow-[0_4px_16px_rgba(3,34,110,0.28)]">
                  Melangkah
                </span>
                <span className="relative inline-block pb-3">
                  <span
                    className="inline-block bg-clip-text text-transparent"
                    style={{
                      backgroundImage:
                        "linear-gradient(180deg, #FFFFFF 0%, #CFFAFE 36%, #67F0FF 72%, #22E2FF 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    Lebih Siap.
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 260 18"
                    fill="none"
                    className="pointer-events-none absolute -bottom-0.5 left-0 h-[12px] w-[96%] overflow-visible sm:h-[14px]"
                  >
                    <defs>
                      <linearGradient id="lebihSiapSwoosh" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0" />
                        <stop offset="22%" stopColor="#38E8FF" stopOpacity="0.85" />
                        <stop offset="48%" stopColor="#ECFEFF" stopOpacity="1" />
                        <stop offset="76%" stopColor="#22D3EE" stopOpacity="0.9" />
                        <stop offset="100%" stopColor="#0284C7" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 4,14 C 72,3 178,2 256,13"
                      stroke="url(#lebihSiapSwoosh)"
                      strokeWidth="4.2"
                      strokeLinecap="round"
                    />
                    <path
                      d="M 48,11 C 98,5 154,5 204,10"
                      stroke="#E0FCFF"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      opacity="0.9"
                    />
                  </svg>
                </span>
              </h1>

              <p className="mt-3.5 max-w-[295px] text-[13.5px] font-medium leading-[1.55] text-white/95 sm:text-[14.5px] xl:text-[15.5px]">
                Buat akun gratis untuk mengakses pemetaan karier, roadmap belajar, hingga bimbingan
                mentor industri.
              </p>
            </motion.div>

            {/* Large 3D Avatar (public/images/BA/daftar.png) */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.14 }}
              className="relative z-10 mx-auto -mb-10 flex h-[280px] w-full max-w-[340px] items-end justify-center sm:-mb-14 sm:h-[320px] lg:-mb-16 lg:-mt-8 lg:h-[385px] lg:max-w-none xl:-mb-16 xl:h-[445px]"
            >
              <Image
                src="/images/BA/daftar.png"
                alt="Avatar 3D BakatKita memegang laptop"
                width={560}
                height={620}
                priority
                style={{
                  maskImage: "linear-gradient(to bottom, black 84%, transparent 100%)",
                  WebkitMaskImage: "linear-gradient(to bottom, black 84%, transparent 100%)",
                }}
                className="h-full w-auto object-contain object-bottom drop-shadow-[0_18px_36px_rgba(3,41,122,0.24)]"
              />
            </motion.div>
          </div>

          {/* Bottom Hanging 3 Feature Cards on Organic Curved Cyan Line */}
          <div className="relative z-20 mt-3 pt-7 lg:mt-0 lg:pt-8">
            {/* Glowing Organic Curved Horizontal Cyan Line */}
            <svg
              aria-hidden="true"
              viewBox="0 0 900 56"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-[-4%] top-0 h-[44px] w-[108%] overflow-visible lg:h-[50px]"
            >
              <defs>
                <linearGradient id="registerHangingLine" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.35" />
                  <stop offset="18%" stopColor="#A5F3FC" stopOpacity="1" />
                  <stop offset="50%" stopColor="#E0FCFF" stopOpacity="1" />
                  <stop offset="82%" stopColor="#7DD3FC" stopOpacity="1" />
                  <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.35" />
                </linearGradient>
                <filter id="registerLineGlow" x="-15%" y="-120%" width="130%" height="340%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <path
                d="M 0,10 C 120,26 220,38 335,28 C 430,20 500,36 600,30 C 710,22 810,10 900,18"
                fill="none"
                stroke="url(#registerHangingLine)"
                strokeWidth="3.5"
                strokeLinecap="round"
                filter="url(#registerLineGlow)"
              />
            </svg>

            {/* 3 Hanging Glassmorphism Cards (NO ICONS) */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 lg:gap-4">
              {HANGING_CARDS.map((card, index) => (
                <motion.div
                  key={card.id}
                  initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: card.delay }}
                  className="relative"
                >
                  {/* Single Center Glowing Loop Hook connecting card to curved cyan line */}
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 -top-6 hidden h-7 w-4 -translate-x-1/2 rounded-full border-[3px] border-[#BAE6FD] bg-gradient-to-b from-[#FFFFFF] via-[#E0F7FF] to-[#38BDF8] shadow-[0_0_12px_rgba(56,189,248,0.7)] sm:block"
                  />

                  <motion.div
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { y: [0, index === 1 ? -4 : -3, 0] }
                    }
                    transition={{
                      duration: 4.5 + index * 0.6,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }}
                    className="relative flex h-full flex-col justify-center rounded-[22px] border border-[#A5E8FF] bg-gradient-to-b from-white/96 via-[#F0F9FF]/94 to-[#D6F1FF]/92 px-4 py-4 text-center shadow-[0_16px_34px_rgba(7,91,255,0.18),inset_0_-3px_10px_rgba(56,189,248,0.22)] backdrop-blur-md xl:rounded-[24px] xl:px-5 xl:py-5"
                  >
                    <h2 className="text-[13.5px] font-extrabold leading-snug text-[#0F2C6B] xl:text-[15px]">
                      {card.title}
                    </h2>
                    <p className="mt-1.5 text-[11.5px] font-medium leading-[1.45] text-[#264278] xl:text-[12.5px]">
                      {card.desc}
                    </p>
                  </motion.div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* RIGHT SECTION — REGISTRATION FORM CARD */}
        <section className="flex items-center justify-center lg:px-4">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            className="relative w-full max-w-[500px] rounded-[28px] border border-white/95 bg-gradient-to-b from-white/96 via-[#F5FAFF]/94 to-[#E6F3FF]/92 p-6 shadow-[0_24px_64px_rgba(7,91,255,0.14)] ring-1 ring-[#BAE6FD]/55 backdrop-blur-xl sm:p-8 lg:px-8 lg:py-7 xl:rounded-[32px] xl:px-9 xl:py-8"
          >
            {/* Subtle decorative 4-point star in top-right of form card */}
            <svg
              aria-hidden="true"
              viewBox="0 0 40 40"
              className="pointer-events-none absolute right-6 top-6 h-10 w-10 text-[#93C5FD]/45"
            >
              <path
                d="M20 0 C22 14 26 18 40 20 C26 22 22 26 20 40 C18 26 14 22 0 20 C14 18 18 14 20 0 Z"
                fill="currentColor"
              />
            </svg>

            {/* Header Form — Left-aligned matching reference */}
            <div className="flex flex-col items-start text-left">
              <Link
                href="/"
                aria-label="BakatKita, halaman utama"
                className="inline-flex w-fit items-center focus-visible:outline-2 focus-visible:outline-[#075BFF]"
              >
                <Image
                  src="/images/branding/BakatKita-logo.png"
                  alt="BakatKita"
                  width={220}
                  height={73}
                  priority
                  className="h-10 w-auto object-contain xl:h-11"
                />
              </Link>

              <p className="mt-3.5 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#075BFF] xl:text-[11px]">
                BERGABUNG DENGAN BAKATKITA
              </p>

              <h2 className="mt-1 text-[28px] font-extrabold leading-[1.1] tracking-[-0.02em] text-[#0B2559] sm:text-[31px] xl:text-[33px]">
                Buat Akun{" "}
                <span className="relative inline-block pb-1.5">
                  Baru
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 92 10"
                    fill="none"
                    className="pointer-events-none absolute -bottom-0.5 left-0 h-[7px] w-full overflow-visible"
                  >
                    <defs>
                      <linearGradient id="baruUnderline" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#38BDF8" />
                        <stop offset="60%" stopColor="#0EA5E9" />
                        <stop offset="100%" stopColor="#075BFF" stopOpacity="0.7" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 2,7 C 26,2 62,2 90,6"
                      stroke="url(#baruUnderline)"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>

              <p className="mt-1.5 text-[13px] font-medium text-[#3B5587] xl:text-[13.5px]">
                Isi data berikut untuk membuat akun belajar BakatKita.
              </p>
            </div>

            {error && (
              <div role="alert" className="bk-alert-error mt-3.5 flex items-start gap-2.5 p-3 text-xs sm:text-sm">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>{error}</p>
              </div>
            )}
            {success && (
              <div role="status" className="bk-alert-success mt-3.5 flex items-start gap-2.5 p-3 text-xs sm:text-sm">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>
                  {success}{" "}
                  <Link href="/login" className="font-bold underline underline-offset-2">
                    Masuk
                  </Link>
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
              {/* Nama Lengkap */}
              <div>
                <label htmlFor="fullName" className="mb-1 block text-[12.5px] font-bold text-[#0F2C6B]">
                  Nama Lengkap
                </label>
                <div className="flex items-center gap-2.5 rounded-xl border border-[#C7DCF7] bg-[#F2F7FF]/90 px-3.5 transition focus-within:border-[#075BFF] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#38BDF8]/20">
                  <User size={16} aria-hidden="true" className="shrink-0 text-[#5C76A6]" />
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={120}
                    disabled={loading}
                    value={values.fullName}
                    onChange={updateField}
                    placeholder="Nama lengkap"
                    className="min-w-0 flex-1 bg-transparent py-2.5 text-[13.5px] text-[#0F2C6B] outline-none placeholder:text-[#6E86B3] disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Email */}
              <div>
                <label htmlFor="email" className="mb-1 block text-[12.5px] font-bold text-[#0F2C6B]">
                  Email
                </label>
                <div className="flex items-center gap-2.5 rounded-xl border border-[#C7DCF7] bg-[#F2F7FF]/90 px-3.5 transition focus-within:border-[#075BFF] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#38BDF8]/20">
                  <Mail size={16} aria-hidden="true" className="shrink-0 text-[#5C76A6]" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={190}
                    disabled={loading}
                    value={values.email}
                    onChange={updateField}
                    placeholder="nama@email.com"
                    className="min-w-0 flex-1 bg-transparent py-2.5 text-[13.5px] text-[#0F2C6B] outline-none placeholder:text-[#6E86B3] disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Password & Konfirmasi Password (2 Columns) */}
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="password" className="mb-1 block text-[12.5px] font-bold text-[#0F2C6B]">
                    Password
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-[#C7DCF7] bg-[#F2F7FF]/90 pl-3 pr-1.5 transition focus-within:border-[#075BFF] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#38BDF8]/20">
                    <LockKeyhole size={15} aria-hidden="true" className="shrink-0 text-[#5C76A6]" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      disabled={loading}
                      value={values.password}
                      onChange={updateField}
                      placeholder="Min. 12 karakter"
                      className="min-w-0 flex-1 bg-transparent py-2.5 text-[13px] text-[#0F2C6B] outline-none placeholder:text-[#6E86B3] disabled:opacity-60"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                      disabled={loading}
                      className="rounded-md p-1.5 text-[#5C76A6] transition hover:text-[#075BFF] disabled:opacity-50"
                    >
                      {showPassword ? (
                        <EyeOff size={15} aria-hidden="true" />
                      ) : (
                        <Eye size={15} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="mb-1 block text-[12.5px] font-bold text-[#0F2C6B]">
                    Konfirmasi Password
                  </label>
                  <div className="flex items-center gap-2 rounded-xl border border-[#C7DCF7] bg-[#F2F7FF]/90 pl-3 pr-1.5 transition focus-within:border-[#075BFF] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#38BDF8]/20">
                    <LockKeyhole size={15} aria-hidden="true" className="shrink-0 text-[#5C76A6]" />
                    <input
                      id="confirmPassword"
                      name="confirmPassword"
                      type={showConfirmPassword ? "text" : "password"}
                      autoComplete="new-password"
                      required
                      disabled={loading}
                      value={values.confirmPassword}
                      onChange={updateField}
                      placeholder="Ulangi password"
                      className="min-w-0 flex-1 bg-transparent py-2.5 text-[13px] text-[#0F2C6B] outline-none placeholder:text-[#6E86B3] disabled:opacity-60"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((current) => !current)}
                      aria-label={
                        showConfirmPassword
                          ? "Sembunyikan konfirmasi password"
                          : "Tampilkan konfirmasi password"
                      }
                      disabled={loading}
                      className="rounded-md p-1.5 text-[#5C76A6] transition hover:text-[#075BFF] disabled:opacity-50"
                    >
                      {showConfirmPassword ? (
                        <EyeOff size={15} aria-hidden="true" />
                      ) : (
                        <Eye size={15} aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Password Validation Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] font-semibold">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 transition ${
                    hasMinLen
                      ? "border-[#38BDF8] bg-[#E0F2FE] text-[#0369A1]"
                      : "border-[#CFE3FA] bg-[#EEF6FF] text-[#1D5BBF]"
                  }`}
                >
                  <Check className="h-3 w-3" aria-hidden="true" /> Min. 12 karakter
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 transition ${
                    hasLowerUpper
                      ? "border-[#38BDF8] bg-[#E0F2FE] text-[#0369A1]"
                      : "border-[#CFE3FA] bg-[#EEF6FF] text-[#1D5BBF]"
                  }`}
                >
                  <Check className="h-3 w-3" aria-hidden="true" /> Huruf kecil &amp; besar
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 transition ${
                    hasNumber
                      ? "border-[#38BDF8] bg-[#E0F2FE] text-[#0369A1]"
                      : "border-[#CFE3FA] bg-[#EEF6FF] text-[#1D5BBF]"
                  }`}
                >
                  <Check className="h-3 w-3" aria-hidden="true" /> Angka
                </span>
              </div>

              {/* Checkboxes */}
              <div className="space-y-2 pt-1 text-[12px] text-[#334E82] sm:text-[12.5px]">
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    name="acceptTerms"
                    type="checkbox"
                    required
                    disabled={loading}
                    checked={values.acceptTerms}
                    onChange={updateField}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#B6CEF0] accent-[#075BFF]"
                  />
                  <span>
                    Saya menyetujui{" "}
                    <span className="font-bold text-[#075BFF]">syarat dan ketentuan</span> BakatKita.
                  </span>
                </label>
                <label className="flex cursor-pointer items-start gap-2.5">
                  <input
                    name="acceptPrivacy"
                    type="checkbox"
                    required
                    disabled={loading}
                    checked={values.acceptPrivacy}
                    onChange={updateField}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-[#B6CEF0] accent-[#075BFF]"
                  />
                  <span>
                    Saya menyetujui{" "}
                    <span className="font-bold text-[#075BFF]">kebijakan privasi</span> BakatKita.
                  </span>
                </label>
              </div>

              {/* Submit Button (NO arrow icon) */}
              <motion.button
                type="submit"
                disabled={loading}
                whileHover={prefersReducedMotion || loading ? undefined : { y: -1 }}
                whileTap={prefersReducedMotion || loading ? undefined : { scale: 0.99 }}
                className="mt-1 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#00B4FF] via-[#075BFF] to-[#0052E0] px-5 text-[14px] font-bold text-white shadow-[0_10px_26px_rgba(7,91,255,0.3)] transition hover:brightness-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075BFF] disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={18} className="animate-spin" aria-hidden="true" /> Memproses
                    registrasi...
                  </>
                ) : (
                  "Buat Akun"
                )}
              </motion.button>
            </form>

            {/* Login Link directly below button */}
            <p className="mt-3.5 text-center text-[13px] font-medium text-[#334E82]">
              Sudah memiliki akun?{" "}
              <Link
                href="/login"
                className="font-bold text-[#075BFF] hover:underline focus-visible:rounded focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075BFF]"
              >
                Masuk
              </Link>
            </p>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
