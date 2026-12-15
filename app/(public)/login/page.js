"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";
import { AlertCircle, CheckCircle2, Eye, EyeOff, LoaderCircle, LockKeyhole, Mail } from "lucide-react";

const FEATURE_CARDS = [
  {
    id: "program",
    title: "Program Belajar",
    desc: "Kelas terstruktur dengan materi praktis dan bersertifikat.",
    gridPosClass: "lg:z-30 lg:col-start-1 lg:row-start-1 lg:self-start lg:justify-self-start lg:mt-2",
    stringHeight: "h-[460px] -mt-[460px]",
    enterDelay: 0.45,
    floatY: [0, -10, 0, 8, 0],
    floatRot: [-1.1, 1.2, -0.7, 1.0, -1.1],
    floatDuration: 4.1,
    parallaxFactor: 10,
  },
  {
    id: "career",
    title: "Career Discovery",
    desc: "Kenali minat, potensi, dan rekomendasi jalur karier yang sesuai untukmu.",
    gridPosClass: "lg:z-30 lg:col-start-3 lg:row-start-1 lg:self-start lg:justify-self-start lg:mt-0",
    stringHeight: "h-[460px] -mt-[460px]",
    enterDelay: 0.58,
    floatY: [0, 9, -11, 4, 0],
    floatRot: [1.2, -1.1, 0.9, -0.9, 1.2],
    floatDuration: 4.6,
    parallaxFactor: -12,
  },
  {
    id: "cv",
    title: "Review CV AI",
    desc: "Dapatkan analisis dan saran perbaikan CV secara cerdas dan profesional.",
    gridPosClass: "lg:z-20 lg:col-start-1 lg:row-start-2 lg:self-start lg:justify-self-end lg:mt-1",
    stringHeight: "h-[680px] -mt-[680px]",
    enterDelay: 0.72,
    floatY: [0, 10, -8, 6, 0],
    floatRot: [0.9, -1.2, 0.8, -0.9, 0.9],
    floatDuration: 3.7,
    parallaxFactor: -9,
  },
  {
    id: "mentoring",
    title: "Mentoring",
    desc: "Sesi privat 1-on-1 bersama mentor berpengalaman di bidangnya.",
    gridPosClass: "lg:z-20 lg:col-start-3 lg:row-start-2 lg:self-start lg:justify-self-end lg:mt-2",
    stringHeight: "h-[680px] -mt-[680px]",
    enterDelay: 0.86,
    floatY: [0, -11, 6, -8, 0],
    floatRot: [-1.2, 0.9, -1.0, 1.1, -1.2],
    floatDuration: 4.3,
    parallaxFactor: 12,
  },
];

function FloatingFeatureCard({ card, pointerX, pointerY, prefersReducedMotion }) {
  const px = useTransform(pointerX, [-0.5, 0.5], [-card.parallaxFactor, card.parallaxFactor]);
  const py = useTransform(
    pointerY,
    [-0.5, 0.5],
    [-card.parallaxFactor * 0.7, card.parallaxFactor * 0.7]
  );

  return (
    /* Outer wrapper: grid positioning + entrance */
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.65, delay: card.enterDelay, ease: "easeOut" }}
      className={`relative z-20 w-full max-w-[230px] justify-self-center lg:w-[186px] xl:w-[218px] ${card.gridPosClass}`}
    >
      {/* Middle wrapper: subtle pointer parallax */}
      <motion.div style={prefersReducedMotion ? undefined : { x: px, y: py }}>
        {/* Inner wrapper: continuous organic float & rotation */}
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  y: card.floatY,
                  rotate: card.floatRot,
                }
          }
          transition={
            prefersReducedMotion
              ? undefined
              : {
                  duration: card.floatDuration,
                  repeat: Infinity,
                  ease: "easeInOut",
                  delay: card.enterDelay,
                }
          }
          whileHover={
            prefersReducedMotion
              ? undefined
              : {
                  y: -5,
                  scale: 1.02,
                  transition: { duration: 0.2 },
                }
          }
          className="flex flex-col items-center will-change-transform"
        >
          {/* Hanging string layer synchronized with card (continuous vertical white line + cyan teardrop hook) */}
          <div className="pointer-events-none hidden flex-col items-center lg:flex" aria-hidden="true">
            <span
              className={`w-[1.5px] bg-gradient-to-b from-white/55 via-white/85 to-white ${card.stringHeight}`}
            />
            <svg
              viewBox="0 0 14 18"
              className="-mb-1.5 z-20 h-[15px] w-[12px] drop-shadow-[0_2px_6px_rgba(14,165,233,0.55)]"
            >
              <defs>
                <linearGradient id={`dropBead-${card.id}`} x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#7DD3FC" />
                  <stop offset="55%" stopColor="#22B8FF" />
                  <stop offset="100%" stopColor="#0284C7" />
                </linearGradient>
              </defs>
              <path
                d="M7 1 C7 1 13 8.5 13 12 A6 6 0 1 1 1 12 C1 8.5 7 1 7 1 Z"
                fill={`url(#dropBead-${card.id})`}
                stroke="rgba(255,255,255,0.85)"
                strokeWidth="1"
              />
            </svg>
          </div>

          {/* Glassmorphism card with organic multi-layer cyan bottom wave */}
          <div className="bk-login-glass-card relative w-full rounded-[24px] border border-white/90 bg-gradient-to-b from-white/90 via-[#F2F9FF]/86 to-[#E4F3FF]/84 px-4 pb-6 pt-4 text-left shadow-[0_18px_40px_rgba(7,91,255,0.14),inset_0_1px_1px_rgba(255,255,255,0.95)] backdrop-blur-md transition duration-300 hover:bg-white/95 hover:shadow-[0_22px_46px_rgba(7,91,255,0.2)] xl:rounded-[26px] xl:px-5 xl:pb-7 xl:pt-4.5">
            <svg
              viewBox="0 0 240 56"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-11 w-full xl:h-12"
            >
              <defs>
                <linearGradient id={`cardWaveBack-${card.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.65" />
                  <stop offset="55%" stopColor="#7DD3FC" stopOpacity="0.72" />
                  <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.6" />
                </linearGradient>
                <linearGradient id={`cardWaveFront-${card.id}`} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.72" />
                  <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.78" />
                </linearGradient>
              </defs>
              {/* Back soft organic wave */}
              <path
                d="M0,26 C55,6 125,42 190,18 C215,9 230,14 240,18 L240,56 L0,56 Z"
                fill={`url(#cardWaveBack-${card.id})`}
              />
              {/* Front richer cyan wave */}
              <path
                d="M0,36 C50,48 115,16 175,30 C205,37 226,28 240,24 L240,56 L0,56 Z"
                fill={`url(#cardWaveFront-${card.id})`}
              />
              {/* Thin bright white-cyan highlight crest */}
              <path
                d="M0,36 C50,48 115,16 175,30 C205,37 226,28 240,24"
                fill="none"
                stroke="rgba(255,255,255,0.72)"
                strokeWidth="1.4"
              />
            </svg>

            <h3 className="bk-feature-title-gradient relative z-10 text-[18px] font-extrabold leading-[1.15] tracking-tight xl:text-[22px]">
              {card.title}
            </h3>
            <p className="relative z-10 mt-1.5 text-[12px] font-medium leading-[1.4] text-[#102A63]/85 xl:text-[13.5px]">
              {card.desc}
            </p>
          </div>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef(null);

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const rawMouseX = useMotionValue(0);
  const rawMouseY = useMotionValue(0);
  const pointerX = useSpring(rawMouseX, { stiffness: 70, damping: 20 });
  const pointerY = useSpring(rawMouseY, { stiffness: 70, damping: 20 });

  const avatarParallaxX = useTransform(pointerX, [-0.5, 0.5], [-6, 6]);
  const avatarParallaxY = useTransform(pointerY, [-0.5, 0.5], [-5, 5]);
  const bgParallaxX = useTransform(pointerX, [-0.5, 0.5], [10, -10]);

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

  function handleHeroPointerMove(event) {
    if (prefersReducedMotion || !heroRef.current) return;
    const rect = heroRef.current.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    rawMouseX.set(nx);
    rawMouseY.set(ny);
  }

  function handleHeroPointerLeave() {
    rawMouseX.set(0);
    rawMouseY.set(0);
  }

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
      router.replace(typeof payload.redirectTo === "string" ? payload.redirectTo : "/");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal diproses. Silakan coba kembali.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.main
      initial={prefersReducedMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.45 }}
      className="bk-login-bg relative flex min-h-screen w-full flex-col justify-center overflow-x-hidden font-sans text-[#102A63]"
    >
      {/* Decorative Background Layer (z-0, left sweeping arcs + soft cyan radial light) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden lg:absolute"
      >
        {/* Left sweeping cyan & sky-blue curved arcs framing the Login Card */}
        <svg
          viewBox="0 0 1440 900"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full"
        >
          <defs>
            <linearGradient id="loginLeftArcOuter" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#BAE6FD" stopOpacity="0.48" />
              <stop offset="55%" stopColor="#7DD3FC" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.14" />
            </linearGradient>
            <linearGradient id="loginLeftArcInner" x1="0%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
              <stop offset="55%" stopColor="#E0F4FF" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#BAE6FD" stopOpacity="0.22" />
            </linearGradient>
            <linearGradient id="loginRightBeam" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#075BFF" stopOpacity="0.16" />
            </linearGradient>
          </defs>

          {/* Outer sweeping arc wrapping around the left edge of the Login Card */}
          <path
            d="M0,185 C180,145 360,260 390,470 C418,665 280,825 110,900 L0,900 Z"
            fill="url(#loginLeftArcOuter)"
          />
          {/* Inner luminous crescent arc */}
          <path
            d="M0,260 C155,220 295,320 315,500 C334,670 215,815 60,900 L0,900 Z"
            fill="url(#loginLeftArcInner)"
          />
          {/* Subtle upper-left sweeping highlight ribbon */}
          <path
            d="M0,120 C210,75 430,195 480,415 C455,215 245,100 0,145 Z"
            fill="rgba(255, 255, 255, 0.52)"
          />
          {/* Right-side soft diagonal light sweep behind hero */}
          <path
            d="M960,0 L1440,0 L1440,560 C1250,480 1070,270 960,0 Z"
            fill="url(#loginRightBeam)"
          />
        </svg>

        {/* Soft cyan & white radial light blooms */}
        <div className="absolute left-[-6%] top-[-8%] h-[420px] w-[420px] rounded-full bg-white/55 blur-3xl" />
        <div className="absolute right-[16%] top-[24%] h-[480px] w-[480px] rounded-full bg-radial from-white/75 via-[#BAE6FD]/40 to-transparent blur-3xl" />
        <div className="absolute right-[-6%] top-[-6%] h-[420px] w-[420px] rounded-full bg-[#38BDF8]/25 blur-3xl" />
      </div>

      {/* Multi-Layer Animated Bottom Waves (z-[1] strictly behind content, rich Bézier depth) */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[1] overflow-hidden lg:absolute"
      >
        <motion.div
          style={prefersReducedMotion ? undefined : { x: bgParallaxX }}
          className="relative mx-[-6%] h-[115px] overflow-hidden sm:h-[140px] lg:h-[155px] xl:h-[172px]"
        >
          {/* Layer 1: Translucent cyan back wave */}
          <svg
            viewBox="0 0 1440 200"
            preserveAspectRatio="none"
            className="bk-login-wave-1 absolute inset-0 h-full w-full"
          >
            <path
              d="M0,64 C210,124 440,22 720,76 C1000,130 1230,30 1440,66 L1440,200 L0,200 Z"
              fill="rgba(125, 211, 252, 0.52)"
            />
          </svg>

          {/* Layer 2: Icy white-blue mid wave */}
          <svg
            viewBox="0 0 1440 200"
            preserveAspectRatio="none"
            className="bk-login-wave-2 absolute inset-0 h-full w-full"
          >
            <path
              d="M0,104 C280,44 590,148 930,86 C1160,44 1320,98 1440,84 L1440,200 L0,200 Z"
              fill="rgba(224, 244, 255, 0.72)"
            />
          </svg>

          {/* Layer 3: Rich cyan-to-royal-blue front wave + thin white highlight crest */}
          <svg
            viewBox="0 0 1440 200"
            preserveAspectRatio="none"
            className="bk-login-wave-3 absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient id="bottomElectricWave" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#60D5FF" />
                <stop offset="48%" stopColor="#188BFF" />
                <stop offset="100%" stopColor="#075BFF" />
              </linearGradient>
            </defs>
            <path
              d="M0,132 C260,170 540,72 860,118 C1130,156 1310,92 1440,114 L1440,200 L0,200 Z"
              fill="url(#bottomElectricWave)"
            />
            <path
              d="M0,132 C260,170 540,72 860,118 C1130,156 1310,92 1440,114"
              fill="none"
              stroke="rgba(255, 255, 255, 0.72)"
              strokeWidth="2.5"
            />
          </svg>
        </motion.div>
      </div>

      {/* Main 2-Column Content Layer (z-10 strictly above waves) */}
      <div className="relative z-10 mx-auto grid w-full max-w-[1680px] flex-1 items-center gap-6 px-4 pb-12 pt-5 sm:px-8 lg:grid-cols-[43%_57%] lg:gap-4 lg:px-10 lg:pb-12 lg:pt-6 xl:px-14">
        {/* LEFT SECTION — LOGIN FORM */}
        <section className="flex flex-col justify-center">
          <div className="mx-auto flex w-full max-w-[450px] flex-col gap-3 xl:max-w-[470px] xl:gap-4">
            {/* Logo menempel langsung di background tanpa card terpisah dan tanpa menu tambahan */}
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.08 }}
              className="-ml-1 shrink-0"
            >
              <Link
                href="/"
                aria-label="BakatKita, halaman utama"
                className="inline-flex w-fit items-center focus-visible:outline-2 focus-visible:outline-[#075BFF]"
              >
                <Image
                  src="/images/branding/BakatKita-logo.png"
                  alt="BakatKita"
                  width={260}
                  height={87}
                  priority
                  className="h-14 w-auto object-contain sm:h-15 lg:h-[60px] xl:h-[68px]"
                />
              </Link>
            </motion.div>

            {/* Login Card */}
            <div className="flex w-full flex-col justify-center">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.16, ease: "easeOut" }}
              className="rounded-[28px] border border-white/90 bg-gradient-to-b from-white/94 via-[#F5FAFF]/90 to-[#EAF4FF]/88 p-6 shadow-[0_24px_60px_rgba(7,91,255,0.14)] backdrop-blur-xl sm:rounded-[32px] sm:p-8 lg:p-7 xl:p-9"
            >
              <div className="text-center">
                <h1 className="text-[32px] font-extrabold leading-[1.1] tracking-tight text-[#102A63] sm:text-[38px] lg:text-[36px] xl:text-[42px]">
                  Selamat{" "}
                  <span className="relative inline-block pb-1.5">
                    <span className="bk-logo-text-gradient italic pr-1">Datang!</span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 130 12"
                      fill="none"
                      className="pointer-events-none absolute -bottom-0.5 left-0 h-[7px] w-full overflow-visible"
                    >
                      <defs>
                        <linearGradient id="datangUnderline" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#38BDF8" />
                          <stop offset="60%" stopColor="#0EA5E9" />
                          <stop offset="100%" stopColor="#075BFF" stopOpacity="0.75" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M 2,8 C 36,2 92,2 126,7"
                        stroke="url(#datangUnderline)"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </h1>
                <p className="mt-2.5 text-[14px] leading-relaxed text-[#102A63]/80 sm:text-[15px] xl:text-[16px]">
                  Masuk untuk melanjutkan perjalanan belajar dan pengembangan kariermu di BakatKita.
                </p>
              </div>

              {error && (
                <div role="alert" className="bk-alert-error mt-4 flex items-start gap-3 p-3 text-xs sm:text-sm">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                  <p>{error}</p>
                </div>
              )}
              {success && (
                <div role="status" className="bk-alert-success mt-4 flex items-start gap-3 p-3 text-xs sm:text-sm">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 sm:h-5 sm:w-5" />
                  <p>{success}</p>
                </div>
              )}

              <form onSubmit={handleSubmit} className="mt-5 space-y-4 xl:mt-6 xl:space-y-5" noValidate>
                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-[14px] font-bold text-[#102A63] xl:text-[15px]"
                  >
                    Email
                  </label>
                  <div className="flex items-center gap-3 rounded-2xl border border-[#BAE6FD] bg-white/95 px-4 transition duration-200 focus-within:border-[#075BFF] focus-within:ring-4 focus-within:ring-[#075BFF]/12">
                    <Mail size={18} aria-hidden="true" className="shrink-0 text-[#102A63]/50" />
                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="nama@email.com"
                      required
                      disabled={loading}
                      value={email}
                      onChange={(event) => {
                        setEmail(event.target.value);
                        setError("");
                        setSuccess("");
                      }}
                      className="min-w-0 flex-1 bg-transparent py-3 text-[14px] text-[#102A63] outline-none placeholder:text-[#102A63]/40 disabled:opacity-60 xl:py-3.5 xl:text-[15px]"
                    />
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <label
                      htmlFor="password"
                      className="block text-[14px] font-bold text-[#102A63] xl:text-[15px]"
                    >
                      Password
                    </label>
                    <Link
                      href="/forgot-password"
                      className="text-xs font-bold text-[#075BFF] transition hover:underline sm:text-[13px]"
                    >
                      Lupa password?
                    </Link>
                  </div>
                  <div className="flex items-center gap-3 rounded-2xl border border-[#BAE6FD] bg-white/95 px-4 transition duration-200 focus-within:border-[#075BFF] focus-within:ring-4 focus-within:ring-[#075BFF]/12">
                    <LockKeyhole size={18} aria-hidden="true" className="shrink-0 text-[#102A63]/50" />
                    <input
                      id="password"
                      name="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Masukkan password"
                      required
                      disabled={loading}
                      value={password}
                      onChange={(event) => {
                        setPassword(event.target.value);
                        setError("");
                        setSuccess("");
                      }}
                      className="min-w-0 flex-1 bg-transparent py-3 text-[14px] text-[#102A63] outline-none placeholder:text-[#102A63]/40 disabled:opacity-60 xl:py-3.5 xl:text-[15px]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((current) => !current)}
                      aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
                      disabled={loading}
                      className="rounded-lg p-1.5 text-[#102A63]/50 transition hover:text-[#075BFF] disabled:opacity-50"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                  </div>
                </div>

                <motion.button
                  type="submit"
                  disabled={loading}
                  whileHover={prefersReducedMotion || loading ? undefined : { y: -2 }}
                  whileTap={prefersReducedMotion || loading ? undefined : { scale: 0.99 }}
                  className="bk-login-btn-shine inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#22B8FF] via-[#127CFF] to-[#075BFF] px-6 text-[15px] font-bold text-white shadow-[0_14px_30px_rgba(7,91,255,0.3)] transition duration-200 hover:shadow-[0_18px_36px_rgba(7,91,255,0.38)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#075BFF] disabled:cursor-not-allowed disabled:opacity-60 xl:min-h-[52px] xl:text-[16px]"
                >
                  {loading ? (
                    <>
                      <LoaderCircle size={18} className="animate-spin" /> Memproses...
                    </>
                  ) : (
                    "Masuk BakatKita"
                  )}
                </motion.button>
              </form>

              <div className="my-5 h-px w-full bg-[#DCE8F8] xl:my-6" aria-hidden="true" />

              <p className="text-center text-[14px] text-[#102A63]/80 xl:text-[15px]">
                Belum punya akun?{" "}
                <Link
                  href="/register"
                  className="font-bold text-[#075BFF] transition hover:underline"
                >
                  Daftar sekarang
                </Link>
              </p>
            </motion.div>
            </div>
          </div>
        </section>

        {/* RIGHT SECTION — HERO SHOWCASE */}
        <section
          ref={heroRef}
          onMouseMove={handleHeroPointerMove}
          onMouseLeave={handleHeroPointerLeave}
          className="relative flex flex-col justify-center px-2 pb-10 pt-2 lg:px-6 lg:pb-10 lg:pt-4 xl:px-8"
        >
          {/* 1. Headline & 2. Supporting Text */}
          <div className="relative z-20 mx-auto max-w-2xl shrink-0 text-center">
            <motion.h2
              initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.24, ease: "easeOut" }}
              className="text-[28px] font-extrabold leading-[1.1] tracking-tight text-[#102A63] sm:text-[36px] lg:text-[36px] xl:text-[46px]"
            >
              Kembangkan Potensimu Bersama{" "}
              <span className="relative inline-block pb-2 align-baseline">
                <Image
                  src="/images/branding/font.png"
                  alt="BakatKita."
                  width={2172}
                  height={724}
                  priority
                  className="-my-[0.22em] inline-block h-[1.52em] w-auto -skew-x-6 align-[-0.14em] object-contain opacity-95 brightness-105 drop-shadow-[0_4px_12px_rgba(14,165,233,0.22)]"
                />
                <svg
                  aria-hidden="true"
                  viewBox="0 0 180 12"
                  fill="none"
                  className="pointer-events-none absolute -bottom-0.5 left-0 h-[8px] w-full overflow-visible"
                >
                  <defs>
                    <linearGradient id="bakatKitaUnderline" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#38BDF8" />
                      <stop offset="60%" stopColor="#0EA5E9" />
                      <stop offset="100%" stopColor="#075BFF" stopOpacity="0.75" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M 2,8 C 52,2 128,2 176,7"
                    stroke="url(#bakatKitaUnderline)"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </motion.h2>
            <motion.p
              initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.34, ease: "easeOut" }}
              className="mx-auto mt-2.5 max-w-xl text-[14px] font-medium leading-[1.5] text-[#102A63]/85 sm:text-[16px] lg:text-[14.5px] xl:mt-3 xl:text-[17px]"
            >
              Satu ekosistem lengkap untuk belajar, menemukan potensi, mengasah keterampilan, dan
              mempersiapkan karier impianmu.
            </motion.p>
          </div>

          {/* 3. Dedicated 3-Column x 2-Row Stage: Cards in Col 1 & Col 3, Avatar in Col 2 */}
          <div className="relative mx-auto mt-6 grid w-full max-w-[820px] flex-1 grid-cols-1 items-center gap-4 sm:grid-cols-2 lg:mt-2 lg:min-h-0 lg:grid-cols-[minmax(0,1fr)_minmax(230px,1.2fr)_minmax(0,1fr)] lg:grid-rows-2 lg:gap-x-3 lg:gap-y-3 xl:gap-x-5">
            {FEATURE_CARDS.map((card) => (
              <FloatingFeatureCard
                key={card.id}
                card={card}
                pointerX={pointerX}
                pointerY={pointerY}
                prefersReducedMotion={prefersReducedMotion}
              />
            ))}

            {/* Avatar Layer (Col 2, Row 1-2, z-10) */}
            <motion.div
              style={prefersReducedMotion ? undefined : { x: avatarParallaxX, y: avatarParallaxY }}
              initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.6, ease: "easeOut" }}
              className="relative z-10 flex h-full w-full items-end justify-center sm:col-span-2 lg:col-span-1 lg:col-start-2 lg:row-span-2 lg:row-start-1"
            >
              {/* Soft Glow Breathing */}
              <div
                aria-hidden="true"
                className="bk-login-glow pointer-events-none absolute bottom-8 h-[210px] w-[210px] rounded-full bg-radial from-[#075BFF]/30 via-[#7DD3FC]/35 to-transparent blur-2xl lg:h-[260px] lg:w-[260px] xl:h-[310px] xl:w-[310px]"
              />

              {/* Inner Floating Wrapper */}
              <motion.div
                animate={
                  prefersReducedMotion
                    ? undefined
                    : {
                        y: [0, -9, 0],
                        rotate: [-0.7, 0.8, -0.7],
                      }
                }
                transition={
                  prefersReducedMotion
                    ? undefined
                    : {
                        duration: 4.8,
                        repeat: Infinity,
                        ease: "easeInOut",
                      }
                }
                className="relative h-[280px] w-[250px] will-change-transform sm:h-[330px] sm:w-[295px] lg:h-[360px] lg:w-[320px] lg:translate-y-4 xl:h-[420px] xl:w-[375px]"
              >
                <Image
                  src="/images/BA/login.png"
                  alt="Avatar 3D BakatKita memegang tablet"
                  fill
                  sizes="(max-width: 640px) 250px, (max-width: 1280px) 320px, 375px"
                  priority
                  style={{
                    maskImage: "linear-gradient(to bottom, black 85%, transparent 100%)",
                    WebkitMaskImage: "linear-gradient(to bottom, black 85%, transparent 100%)",
                  }}
                  className="object-contain object-bottom drop-shadow-[0_20px_32px_rgba(16,42,99,0.28)]"
                />
              </motion.div>
            </motion.div>
          </div>
        </section>
      </div>
    </motion.main>
  );
}
