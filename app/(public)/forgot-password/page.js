"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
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
  ShieldCheck,
  User,
} from "lucide-react";

function Shield3DIcon() {
  return (
    <svg viewBox="0 0 44 44" className="h-9 w-9 drop-shadow-[0_4px_10px_rgba(8,107,255,0.38)]" aria-hidden="true">
      <defs>
        <linearGradient id="shield3dOuter" x1="15%" y1="5%" x2="85%" y2="95%">
          <stop offset="0%" stopColor="#77E9FF" />
          <stop offset="45%" stopColor="#086BFF" />
          <stop offset="100%" stopColor="#092B70" />
        </linearGradient>
        <linearGradient id="shield3dInner" x1="20%" y1="0%" x2="80%" y2="100%">
          <stop offset="0%" stopColor="#E0FCFF" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#00D5F5" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#0755D9" stopOpacity="0.95" />
        </linearGradient>
      </defs>
      <path
        d="M22 3.5 L36.5 9.2 V20.5 C36.5 29.8 30.2 37.3 22 40.5 C13.8 37.3 7.5 29.8 7.5 20.5 V9.2 L22 3.5 Z"
        fill="url(#shield3dOuter)"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth="1.2"
      />
      <path
        d="M22 6.5 L33.5 11.1 V20.3 C33.5 27.9 28.4 34 22 36.8 C15.6 34 10.5 27.9 10.5 20.3 V11.1 L22 6.5 Z"
        fill="url(#shield3dInner)"
        opacity="0.45"
      />
      <path
        d="M15.8 22.2 L20.1 26.5 L28.6 17.5"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Bolt3DIcon() {
  return (
    <svg viewBox="0 0 44 44" className="h-9 w-9 drop-shadow-[0_4px_10px_rgba(0,213,245,0.45)]" aria-hidden="true">
      <defs>
        <linearGradient id="bolt3dMain" x1="20%" y1="0%" x2="85%" y2="100%">
          <stop offset="0%" stopColor="#E0FCFF" />
          <stop offset="40%" stopColor="#00D5F5" />
          <stop offset="100%" stopColor="#0755D9" />
        </linearGradient>
        <linearGradient id="bolt3dHighlight" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#77E9FF" stopOpacity="0.1" />
        </linearGradient>
      </defs>
      <path
        d="M25.2 4.5 L11.5 23.2 H21.2 L18.6 39.5 L33.5 19.8 H23.6 L25.2 4.5 Z"
        fill="url(#bolt3dMain)"
        stroke="rgba(255,255,255,0.9)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M24.2 6.8 L14.5 21.2 H21.6 L24.2 6.8 Z"
        fill="url(#bolt3dHighlight)"
      />
    </svg>
  );
}

function Refresh3DIcon() {
  return (
    <svg viewBox="0 0 44 44" className="h-9 w-9 drop-shadow-[0_4px_10px_rgba(7,85,217,0.38)]" aria-hidden="true">
      <defs>
        <linearGradient id="refresh3dTop" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#77E9FF" />
          <stop offset="55%" stopColor="#086BFF" />
          <stop offset="100%" stopColor="#092B70" />
        </linearGradient>
        <linearGradient id="refresh3dBottom" x1="100%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#00D5F5" />
          <stop offset="65%" stopColor="#0755D9" />
          <stop offset="100%" stopColor="#092B70" />
        </linearGradient>
      </defs>
      <path
        d="M33.5 16.5 A12.5 12.5 0 0 0 11.2 14.2"
        fill="none"
        stroke="url(#refresh3dTop)"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M35.2 10.5 L35.8 18.2 L28.2 17.2 Z"
        fill="#00D5F5"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
      <path
        d="M10.5 27.5 A12.5 12.5 0 0 0 32.8 29.8"
        fill="none"
        stroke="url(#refresh3dBottom)"
        strokeWidth="4.2"
        strokeLinecap="round"
      />
      <path
        d="M8.8 33.5 L8.2 25.8 L15.8 26.8 Z"
        fill="#086BFF"
        stroke="rgba(255,255,255,0.85)"
        strokeWidth="0.9"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const INFO_CARDS = [
  {
    id: "aman",
    title: "Aman & Terlindungi",
    desc: "Data akun Anda tetap aman selama proses pemulihan.",
    Icon3D: Shield3DIcon,
    delay: 0.14,
    floatDuration: 4.4,
  },
  {
    id: "cepat",
    title: "Cepat & Mudah",
    desc: "Hanya beberapa langkah untuk mengatur ulang password.",
    Icon3D: Bolt3DIcon,
    delay: 0.24,
    floatDuration: 4.9,
  },
  {
    id: "akses",
    title: "Akses Kembali",
    desc: (
      <>
        Gunakan password baru untuk masuk ke akun{" "}
        <span className="font-bold text-[#092B70]">BakatKita Anda.</span>
      </>
    ),
    Icon3D: Refresh3DIcon,
    delay: 0.34,
    floatDuration: 5.3,
  },
];

export default function ForgotPasswordPage() {
  const prefersReducedMotion = useReducedMotion();
  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const hasMinLen = newPassword.length >= 12 && newPassword.length <= 72;
  const hasLowerUpper = /[a-z]/.test(newPassword) && /[A-Z]/.test(newPassword);
  const hasNumber = /[0-9]/.test(newPassword);
  const passwordsMatch = Boolean(newPassword) && newPassword === confirmNewPassword;

  async function handleSubmit(e) {
    e.preventDefault();
    if (loading) return;

    setError("");
    setSuccess("");

    const cleanEmail = email.trim();
    const cleanName = fullName.trim();

    if (!cleanEmail) {
      setError("Email wajib diisi.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Masukkan alamat email yang valid.");
      return;
    }
    if (!cleanName || cleanName.length < 2) {
      setError("Nama lengkap terdaftar wajib diisi (minimal 2 karakter).");
      return;
    }
    if (!hasMinLen || !hasLowerUpper || !hasNumber) {
      setError("Password baru minimal 12 karakter dengan huruf kecil, huruf besar, dan angka.");
      return;
    }
    if (!passwordsMatch) {
      setError("Konfirmasi password baru belum sama.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: cleanEmail,
          fullName: cleanName,
          newPassword,
          confirmNewPassword,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.success) {
        setError(json?.message || "Password baru belum dapat disimpan. Silakan periksa data Anda.");
        return;
      }

      setSuccess(
        json.message || "Password berhasil diperbarui. Silakan masuk menggunakan password baru Anda."
      );
      setNewPassword("");
      setConfirmNewPassword("");
    } catch {
      setError("Terjadi gangguan jaringan. Silakan coba beberapa saat lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      className="relative flex min-h-screen w-full flex-col justify-center overflow-x-hidden font-sans text-[#092B70]"
      style={{
        background:
          "linear-gradient(115deg, #092B70 0%, #0755D9 28%, #086BFF 44%, #3CC8FA 62%, #B9E8FF 84%, #E8F6FF 100%)",
      }}
    >
      {/* Decorative Layered Background (Royal Blue Left -> Glowing Cyan Arc -> Light Blue Right) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden lg:absolute"
      >
        {/* Mobile readability overlay when stacked vertically */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#092B70]/50 via-transparent to-[#E8F6FF]/85 lg:hidden" />

        {/* Radial glow behind Avatar */}
        <div
          className="absolute left-[26%] top-[28%] h-[460px] w-[460px] rounded-full blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(119, 233, 255, 0.55) 0%, rgba(0, 213, 245, 0.22) 48%, transparent 72%)",
          }}
        />

        {/* Large Sweeping Glowing Arc + Bottom-Left Cyan Wave + Bottom-Right Wave */}
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="lupaRightPanelBg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#E6F5FF" stopOpacity="0.96" />
              <stop offset="55%" stopColor="#CBEAFF" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#9EDDFF" stopOpacity="0.88" />
            </linearGradient>
            <linearGradient id="lupaArcGlow" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#77E9FF" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#00D5F5" stopOpacity="0.35" />
            </linearGradient>
            <linearGradient id="lupaLeftWave" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#77E9FF" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#00D5F5" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#086BFF" stopOpacity="0.15" />
            </linearGradient>
            <filter id="lupaGlowFilter" x="-15%" y="-15%" width="130%" height="130%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Right icy light-blue field bounded by large sweeping arc */}
          <path
            d="M 855,0 L 1440,0 L 1440,900 L 580,900 C 660,720 675,310 855,0 Z"
            fill="url(#lupaRightPanelBg)"
          />

          {/* Glowing cyan/white boundary arc */}
          <path
            d="M 855,0 C 675,310 660,720 580,900"
            fill="none"
            stroke="url(#lupaArcGlow)"
            strokeWidth="4"
            filter="url(#lupaGlowFilter)"
          />

          {/* Sweeping cyan light ribbon on left */}
          <path
            d="M -20,565 C 120,625 270,690 480,645 C 620,615 760,575 940,615 L 940,900 L -20,900 Z"
            fill="rgba(56, 189, 248, 0.24)"
          />
          <path
            d="M -20,565 C 120,625 270,690 480,645 C 620,615 760,575 940,615"
            fill="none"
            stroke="url(#lupaLeftWave)"
            strokeWidth="3.5"
            filter="url(#lupaGlowFilter)"
          />

          {/* Subtle bottom-left & bottom-right waves */}
          <path
            d="M 0,845 C 190,790 380,885 620,835 C 740,810 840,850 920,875 L 920,900 L 0,900 Z"
            fill="rgba(185, 232, 255, 0.35)"
          />
          <path
            d="M 1050,900 C 1180,850 1310,795 1440,825 L 1440,900 Z"
            fill="rgba(56, 189, 248, 0.4)"
          />
        </svg>

        {/* Two subtle 4-point sparkle stars near the arc */}
        <svg
          viewBox="0 0 32 32"
          className="absolute left-[46%] top-[16%] hidden h-6 w-6 text-white/85 lg:block"
        >
          <path
            d="M16 0 C17.5 11 21 14.5 32 16 C21 17.5 17.5 21 16 32 C14.5 21 11 17.5 0 16 C11 14.5 14.5 11 16 0 Z"
            fill="currentColor"
          />
        </svg>
        <svg
          viewBox="0 0 24 24"
          className="absolute left-[48.2%] top-[14.5%] hidden h-3.5 w-3.5 text-[#77E9FF]/90 lg:block"
        >
          <path
            d="M12 0 C13.2 8.2 15.8 10.8 24 12 C15.8 13.2 13.2 15.8 12 24 C10.8 15.8 8.2 13.2 0 12 C8.2 10.8 10.8 8.2 12 0 Z"
            fill="currentColor"
          />
        </svg>
      </div>

      {/* Main 2-Column Responsive Layout */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1920px] flex-1 items-center gap-8 px-4 py-6 sm:px-8 lg:grid-cols-[55%_45%] lg:gap-6 lg:px-10 lg:py-8 xl:px-14 2xl:px-20">
        {/* LEFT COLUMN — LOGO, HEADLINE, AVATAR & 3 HANGING INFO CARDS */}
        <section className="relative flex flex-col justify-center gap-4 lg:gap-5">
          {/* Top-Left Brand Logo */}
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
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
                className="relative h-11 w-auto object-contain brightness-[1.38] contrast-[1.08] drop-shadow-[0_2px_14px_rgba(255,255,255,0.85)] lg:h-13"
              />
            </Link>
          </motion.div>

          {/* Middle Hero Row: Headline/Desc on Left + Pointing 3D Avatar on Right */}
          <div className="relative z-10 grid items-center gap-3 sm:grid-cols-[0.95fr_1.05fr] lg:grid-cols-[46%_54%] lg:items-end">
            {/* Headline & Description */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.08, ease: "easeOut" }}
              className="relative z-20 flex flex-col items-start self-center pb-2 lg:pb-8"
            >
              <h1 className="text-[34px] font-extrabold leading-[1.04] tracking-[-0.02em] text-white sm:text-[40px] lg:text-[42px] xl:text-[50px]">
                <span className="block drop-shadow-[0_4px_16px_rgba(9,43,112,0.3)]">Lupa</span>
                <span className="relative inline-block pb-3">
                  <span
                    className="inline-block italic pr-1.5 bg-clip-text text-transparent"
                    style={{
                      backgroundImage:
                        "linear-gradient(180deg, #FFFFFF 0%, #CFFAFE 36%, #77E9FF 72%, #00D5F5 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                    }}
                  >
                    Password?
                  </span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 240 16"
                    fill="none"
                    className="pointer-events-none absolute -bottom-0.5 left-0 h-[12px] w-[98%] overflow-visible sm:h-[14px]"
                  >
                    <defs>
                      <linearGradient id="lupaHeroSwoosh" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#00D5F5" stopOpacity="0" />
                        <stop offset="22%" stopColor="#77E9FF" stopOpacity="0.9" />
                        <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
                        <stop offset="78%" stopColor="#00D5F5" stopOpacity="0.9" />
                        <stop offset="100%" stopColor="#086BFF" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 4,13 C 70,3 168,2 236,12"
                      stroke="url(#lupaHeroSwoosh)"
                      strokeWidth="4"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h1>

              <p className="mt-3 max-w-[300px] text-[13.5px] font-medium leading-[1.6] text-white/95 sm:text-[14.5px] xl:text-[15.5px]">
                Pulihkan akses ke akun BakatKita dengan memverifikasi email dan buat password baru
                yang lebih aman.
              </p>
            </motion.div>

            {/* Avatar 3D (public/images/BA/lupa-pw.png) pointing toward Form */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 22, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.55, delay: 0.14, ease: "easeOut" }}
              className="relative z-10 mx-auto -mb-10 flex h-[280px] w-full max-w-[350px] items-end justify-center sm:-mb-14 sm:h-[320px] lg:-mb-16 lg:-mt-8 lg:h-[385px] lg:max-w-none xl:-mb-16 xl:h-[445px]"
            >
              <Image
                src="/images/BA/lupa-pw.png"
                alt="Avatar 3D BakatKita menunjuk ke form pemulihan password"
                width={560}
                height={560}
                priority
                style={{
                  maskImage: "linear-gradient(to bottom, black 85%, transparent 100%)",
                  WebkitMaskImage: "linear-gradient(to bottom, black 85%, transparent 100%)",
                }}
                className="h-full w-auto object-contain object-bottom drop-shadow-[0_18px_36px_rgba(9,43,112,0.28)]"
              />
            </motion.div>
          </div>

          {/* Bottom 3 Informational Cards on Glowing Curved Cyan Line */}
          <div className="relative z-20 mt-3 pt-7 lg:mt-0 lg:pt-8">
            <svg
              aria-hidden="true"
              viewBox="0 0 900 56"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-[-3%] top-0 h-[44px] w-[106%] overflow-visible lg:h-[50px]"
            >
              <defs>
                <linearGradient id="lupaHangingLine" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#00D5F5" stopOpacity="0.35" />
                  <stop offset="20%" stopColor="#77E9FF" stopOpacity="1" />
                  <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
                  <stop offset="80%" stopColor="#77E9FF" stopOpacity="1" />
                  <stop offset="100%" stopColor="#00D5F5" stopOpacity="0.35" />
                </linearGradient>
                <filter id="lupaLineGlow" x="-15%" y="-120%" width="130%" height="340%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              <path
                d="M 0,14 C 140,28 260,36 440,26 C 620,16 760,28 900,18"
                fill="none"
                stroke="url(#lupaHangingLine)"
                strokeWidth="3.5"
                strokeLinecap="round"
                filter="url(#lupaLineGlow)"
              />
            </svg>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:gap-3.5">
              {INFO_CARDS.map((card) => {
                const Icon3D = card.Icon3D;
                return (
                  <motion.div
                    key={card.id}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 16, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.5, delay: card.delay, ease: "easeOut" }}
                    className="relative"
                  >
                    {/* Small glowing hanging clip */}
                    <span
                      aria-hidden="true"
                      className="absolute left-1/2 -top-6 hidden h-7 w-4 -translate-x-1/2 rounded-full border-[2.5px] border-[#BAE6FD] bg-gradient-to-b from-white via-[#E0F7FF] to-[#77E9FF] shadow-[0_0_12px_rgba(0,213,245,0.65)] sm:block"
                    />
                    <motion.div
                      animate={prefersReducedMotion ? undefined : { y: [0, -4, 0] }}
                      transition={
                        prefersReducedMotion
                          ? undefined
                          : {
                              duration: card.floatDuration,
                              repeat: Infinity,
                              ease: "easeInOut",
                              delay: card.delay,
                            }
                      }
                      whileHover={
                        prefersReducedMotion
                          ? undefined
                          : { y: -5, scale: 1.015, transition: { duration: 0.22 } }
                      }
                      className="group relative flex h-full items-center gap-3 rounded-[20px] border border-[#B9E8FF] bg-gradient-to-b from-white/95 via-[#F2F9FF]/92 to-[#DCF2FF]/90 px-3.5 py-3.5 text-left shadow-[0_14px_30px_rgba(7,85,217,0.16),inset_0_-2px_8px_rgba(0,213,245,0.16)] backdrop-blur-md transition duration-200 hover:border-[#77E9FF] hover:shadow-[0_20px_42px_rgba(0,213,245,0.28),inset_0_-2px_10px_rgba(0,213,245,0.24)] xl:rounded-[22px] xl:px-4 xl:py-4"
                    >
                      <span className="flex shrink-0 items-center justify-center transition-transform duration-200 group-hover:scale-105">
                        <Icon3D />
                      </span>
                      <div className="min-w-0">
                        <h2 className="text-[13px] font-extrabold leading-snug text-[#092B70] xl:text-[14px]">
                          {card.title}
                        </h2>
                        <p className="mt-1 text-[11px] font-medium leading-[1.4] text-[#31558C] xl:text-[11.5px]">
                          {card.desc}
                        </p>
                      </div>
                    </motion.div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>

        {/* RIGHT COLUMN — PASSWORD RECOVERY FORM CARD */}
        <section className="flex items-center justify-center lg:px-2">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 22, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.55, delay: 0.16, ease: "easeOut" }}
            className="relative w-full max-w-[495px] rounded-[28px] border border-white/95 bg-gradient-to-b from-white/96 via-[#F5FAFF]/94 to-[#E6F3FF]/92 p-6 shadow-[0_24px_64px_rgba(7,85,217,0.14)] ring-1 ring-[#BAE6FD]/55 backdrop-blur-xl sm:p-8 lg:px-8 lg:py-7 xl:rounded-[32px] xl:px-9 xl:py-8"
          >
            {/* Subtle 4-point decorative star top-right */}
            <svg
              aria-hidden="true"
              viewBox="0 0 40 40"
              className="pointer-events-none absolute right-6 top-6 h-9 w-9 text-[#93C5FD]/45"
            >
              <path
                d="M20 0 C22 14 26 18 40 20 C26 22 22 26 20 40 C18 26 14 22 0 20 C14 18 18 14 20 0 Z"
                fill="currentColor"
              />
            </svg>

            {/* Header Form */}
            <div className="flex flex-col items-start text-left">
              <Link
                href="/"
                aria-label="BakatKita, halaman utama"
                className="inline-flex w-fit items-center focus-visible:outline-2 focus-visible:outline-[#086BFF]"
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

              <p className="mt-3 text-[10.5px] font-extrabold uppercase tracking-[0.16em] text-[#086BFF] xl:text-[11px]">
                PEMULIHAN AKUN BAKATKITA
              </p>

              <h2 className="mt-1 text-[28px] font-extrabold leading-[1.1] tracking-[-0.02em] text-[#092B70] sm:text-[31px] xl:text-[33px]">
                Lupa{" "}
                <span className="relative inline-block pb-1.5">
                  <span className="bk-logo-text-gradient italic pr-1">Password?</span>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 150 12"
                    fill="none"
                    className="pointer-events-none absolute -bottom-0.5 left-0 h-[7px] w-full overflow-visible"
                  >
                    <defs>
                      <linearGradient id="lupaFormUnderline" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#00D5F5" />
                        <stop offset="60%" stopColor="#086BFF" />
                        <stop offset="100%" stopColor="#0755D9" stopOpacity="0.75" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M 2,8 C 44,2 108,2 146,7"
                      stroke="url(#lupaFormUnderline)"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>

              <p className="mt-1.5 text-[13px] font-medium leading-relaxed text-[#31558C] xl:text-[13.5px]">
                Masukkan email, nama lengkap terdaftar, dan kata sandi baru Anda.
              </p>
            </div>

            {error && (
              <div role="alert" className="bk-alert-error mt-4 flex items-start gap-2.5 p-3 text-xs sm:text-sm">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>{error}</p>
              </div>
            )}

            {success ? (
              <div className="mt-5 space-y-4">
                <div role="status" className="bk-alert-success flex items-start gap-3 p-3.5 text-sm">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                  <div>
                    <p className="font-bold">Password Berhasil Diperbarui</p>
                    <p className="mt-1 text-xs leading-5 opacity-90">{success}</p>
                  </div>
                </div>
                <Link
                  href="/login"
                  className="bk-login-btn-shine inline-flex min-h-[46px] w-full items-center justify-center rounded-xl bg-gradient-to-r from-[#00D5F5] via-[#086BFF] to-[#0755D9] px-5 text-[14px] font-bold text-white shadow-[0_10px_26px_rgba(7,85,217,0.28)] transition hover:brightness-105"
                >
                  Masuk ke Akun Saya
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-4 space-y-3" noValidate>
                {/* Email Terdaftar */}
                <div>
                  <label htmlFor="forgot-email" className="mb-1 block text-[12.5px] font-bold text-[#092B70]">
                    Email Terdaftar
                  </label>
                  <div className="flex items-center gap-2.5 rounded-xl border border-[#C7DCF7] bg-[#F2F7FF]/90 px-3.5 transition focus-within:border-[#086BFF] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#77E9FF]/30">
                    <Mail size={16} aria-hidden="true" className="shrink-0 text-[#5C76A6]" />
                    <input
                      id="forgot-email"
                      type="email"
                      required
                      autoComplete="email"
                      placeholder="nama@email.com"
                      disabled={loading}
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        setError("");
                      }}
                      className="min-w-0 flex-1 bg-transparent py-2.5 text-[13.5px] text-[#092B70] outline-none placeholder:text-[#6E86B3] disabled:opacity-60"
                    />
                  </div>
                </div>

                {/* Nama Lengkap Terdaftar */}
                <div>
                  <label htmlFor="forgot-fullname" className="mb-1 block text-[12.5px] font-bold text-[#092B70]">
                    Nama Lengkap Terdaftar
                  </label>
                  <div className="flex items-center gap-2.5 rounded-xl border border-[#C7DCF7] bg-[#F2F7FF]/90 px-3.5 transition focus-within:border-[#086BFF] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#77E9FF]/30">
                    <User size={16} aria-hidden="true" className="shrink-0 text-[#5C76A6]" />
                    <input
                      id="forgot-fullname"
                      type="text"
                      required
                      autoComplete="name"
                      maxLength={120}
                      placeholder="Nama lengkap sesuai akun"
                      disabled={loading}
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        setError("");
                      }}
                      className="min-w-0 flex-1 bg-transparent py-2.5 text-[13.5px] text-[#092B70] outline-none placeholder:text-[#6E86B3] disabled:opacity-60"
                    />
                  </div>
                </div>

                {/* Password Baru & Konfirmasi Password (2 balanced columns) */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label htmlFor="new-password" className="mb-1 block text-[12.5px] font-bold text-[#092B70]">
                      Password Baru
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-[#C7DCF7] bg-[#F2F7FF]/90 pl-3 pr-1.5 transition focus-within:border-[#086BFF] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#77E9FF]/30">
                      <LockKeyhole size={15} aria-hidden="true" className="shrink-0 text-[#5C76A6]" />
                      <input
                        id="new-password"
                        type={showNew ? "text" : "password"}
                        required
                        autoComplete="new-password"
                        disabled={loading}
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value);
                          setError("");
                        }}
                        placeholder="Min. 12 karakter"
                        className="min-w-0 flex-1 bg-transparent py-2.5 text-[13px] text-[#092B70] outline-none placeholder:text-[#6E86B3] disabled:opacity-60"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNew((v) => !v)}
                        aria-label={showNew ? "Sembunyikan password" : "Tampilkan password"}
                        className="rounded-md p-1.5 text-[#5C76A6] transition hover:text-[#086BFF]"
                      >
                        {showNew ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label htmlFor="confirm-password" className="mb-1 block text-[12.5px] font-bold text-[#092B70]">
                      Konfirmasi Password
                    </label>
                    <div className="flex items-center gap-2 rounded-xl border border-[#C7DCF7] bg-[#F2F7FF]/90 pl-3 pr-1.5 transition focus-within:border-[#086BFF] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#77E9FF]/30">
                      <LockKeyhole size={15} aria-hidden="true" className="shrink-0 text-[#5C76A6]" />
                      <input
                        id="confirm-password"
                        type={showConfirm ? "text" : "password"}
                        required
                        autoComplete="new-password"
                        disabled={loading}
                        value={confirmNewPassword}
                        onChange={(e) => {
                          setConfirmNewPassword(e.target.value);
                          setError("");
                        }}
                        placeholder="Ulangi password"
                        className="min-w-0 flex-1 bg-transparent py-2.5 text-[13px] text-[#092B70] outline-none placeholder:text-[#6E86B3] disabled:opacity-60"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirm((v) => !v)}
                        aria-label={showConfirm ? "Sembunyikan konfirmasi password" : "Tampilkan konfirmasi password"}
                        className="rounded-md p-1.5 text-[#5C76A6] transition hover:text-[#086BFF]"
                      >
                        {showConfirm ? <EyeOff size={15} aria-hidden="true" /> : <Eye size={15} aria-hidden="true" />}
                      </button>
                    </div>
                  </div>
                </div>

                {/* 3 Horizontal Validation Chips */}
                <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[11px] font-semibold">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 transition ${
                      hasMinLen
                        ? "border-[#00D5F5] bg-[#E0F7FF] text-[#0755D9]"
                        : "border-[#CFE3FA] bg-[#EEF6FF] text-[#31558C]"
                    }`}
                  >
                    <Check className="h-3 w-3" aria-hidden="true" /> Min. 12 karakter
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 transition ${
                      hasLowerUpper
                        ? "border-[#00D5F5] bg-[#E0F7FF] text-[#0755D9]"
                        : "border-[#CFE3FA] bg-[#EEF6FF] text-[#31558C]"
                    }`}
                  >
                    <Check className="h-3 w-3" aria-hidden="true" /> Huruf kecil &amp; besar
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 transition ${
                      hasNumber
                        ? "border-[#00D5F5] bg-[#E0F7FF] text-[#0755D9]"
                        : "border-[#CFE3FA] bg-[#EEF6FF] text-[#31558C]"
                    }`}
                  >
                    <Check className="h-3 w-3" aria-hidden="true" /> Angka
                  </span>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="bk-login-btn-shine mt-1 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#00D5F5] via-[#086BFF] to-[#0755D9] px-5 text-[14px] font-bold text-white shadow-[0_10px_26px_rgba(7,85,217,0.3)] transition hover:-translate-y-0.5 hover:shadow-[0_14px_32px_rgba(7,85,217,0.4)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#086BFF] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" aria-hidden="true" />
                      Menyimpan Password Baru...
                    </>
                  ) : (
                    "Simpan Password Baru"
                  )}
                </button>
              </form>
            )}

            {/* Footer Form */}
            {!success && (
              <p className="mt-4 text-center text-[13px] font-medium text-[#31558C]">
                Sudah ingat password Anda?{" "}
                <Link href="/login" className="font-bold text-[#086BFF] hover:underline">
                  Kembali ke Login
                </Link>
              </p>
            )}

            <p
              className={`${
                success ? "mt-4" : "mt-2.5"
              } flex items-center justify-center gap-1.5 text-center text-[11px] font-medium text-[#31558C]/90`}
            >
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#086BFF]" aria-hidden="true" />
              Sesi login lama otomatis diakhiri setelah password diperbarui.
            </p>
          </motion.div>
        </section>
      </div>
    </main>
  );
}
