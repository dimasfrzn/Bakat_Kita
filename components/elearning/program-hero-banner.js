import Image from "next/image";

/**
 * Shared Hero Banner untuk seluruh halaman Program (/program & /program-belajar).
 * Mempertahankan desain visual default halaman /program (gradient, waves, orbital ring,
 * 3 icon cards, dan avatar /images/BA/daftar.png) sementara isi teks kiri dinamis lewat children.
 */
export default function ProgramHeroBanner({
  ariaLabelledBy,
  idPrefix = "prog",
  avatarAlt = "Avatar BakatKita Program Pembelajaran",
  children,
}) {
  return (
    <div className="mx-auto max-w-[1380px] px-4 pt-5 sm:px-6 sm:pt-7 lg:px-8">
      <section
        aria-labelledby={ariaLabelledBy}
        className="relative overflow-hidden rounded-[26px] border border-white/85 shadow-[0_18px_48px_rgba(14,116,214,0.12)] sm:rounded-[32px]"
        style={{
          background:
            "linear-gradient(108deg, #F5FAFF 0%, #FFFFFF 34%, #DBF0FF 64%, #7AD3FF 86%, #38BDF8 100%)",
        }}
      >
        {/* Decorative Layered Waves, Glow & Orbital Ring */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
          <div
            className="absolute right-[10%] top-[6%] h-[320px] w-[320px] rounded-full blur-3xl sm:h-[380px] sm:w-[380px]"
            style={{
              background:
                "radial-gradient(circle, rgba(186,230,253,0.7) 0%, rgba(56,189,248,0.28) 52%, transparent 74%)",
            }}
          />

          <svg
            viewBox="0 0 1280 420"
            preserveAspectRatio="none"
            className="absolute inset-0 h-full w-full"
          >
            <defs>
              <linearGradient id={`${idPrefix}WaveBack`} x1="0%" y1="100%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#93D5FF" stopOpacity="0.18" />
                <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.34" />
                <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.52" />
              </linearGradient>
              <linearGradient id={`${idPrefix}WaveFront`} x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.22" />
                <stop offset="48%" stopColor="#38BDF8" stopOpacity="0.46" />
                <stop offset="100%" stopColor="#086BFF" stopOpacity="0.68" />
              </linearGradient>
              <linearGradient id={`${idPrefix}OrbitGlow`} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.1" />
                <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0.88" />
                <stop offset="70%" stopColor="#7DD3FC" stopOpacity="0.85" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.15" />
              </linearGradient>
            </defs>

            {/* Soft sweeping wave behind right side */}
            <path
              d="M 520,420 C 660,360 760,260 935,245 C 1085,232 1185,175 1280,120 L 1280,420 Z"
              fill={`url(#${idPrefix}WaveBack)`}
            />

            {/* Bottom layered waves */}
            <path
              d="M 160,420 C 340,382 480,322 650,334 C 820,346 945,392 1105,365 C 1185,352 1235,315 1280,285 L 1280,420 Z"
              fill={`url(#${idPrefix}WaveFront)`}
            />
            <path
              d="M 160,420 C 340,382 480,322 650,334 C 820,346 945,392 1105,365 C 1185,352 1235,315 1280,285"
              fill="none"
              stroke="rgba(255, 255, 255, 0.72)"
              strokeWidth="2.2"
            />

            {/* Glowing orbital ring around avatar */}
            <ellipse
              cx="910"
              cy="278"
              rx="235"
              ry="62"
              transform="rotate(-9 910 278)"
              fill="none"
              stroke={`url(#${idPrefix}OrbitGlow)`}
              strokeWidth="3"
            />
          </svg>
        </div>

        <div className="relative z-10 grid items-center gap-6 lg:min-h-[380px] lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-4">
          {/* LEFT CONTENT (Dinamis per halaman) */}
          <div className="px-6 pb-2 pt-7 sm:px-9 sm:pt-9 lg:py-10 lg:pl-12 lg:pr-2">
            {children}
          </div>

          {/* RIGHT STAGE: AVATAR + 3 ICON CARDS (Identik dengan default /program) */}
          <div className="relative mx-auto flex h-[300px] w-full max-w-[460px] items-end justify-center px-4 sm:h-[350px] sm:max-w-[560px] lg:mx-0 lg:h-[385px] lg:max-w-none lg:px-0">
            {/* Icon 1: Lightbulb (upper-left of avatar) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[4%] top-[8%] z-10 aspect-square w-[92px] overflow-hidden drop-shadow-[0_10px_22px_rgba(8,107,255,0.28)] sm:left-[6%] sm:w-[116px] lg:left-[2%] lg:top-[10%] lg:w-[132px]"
            >
              <Image
                src="/images/contoh/icon-banner-program.png"
                alt=""
                width={2172}
                height={724}
                priority
                className="h-full w-[300%] max-w-none object-contain"
                style={{ transform: "translateX(0%)" }}
              />
            </div>

            {/* Icon 2: AI Robot (lower-left of avatar) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[10%] left-[2%] z-20 aspect-square w-[88px] overflow-hidden drop-shadow-[0_10px_22px_rgba(8,107,255,0.28)] sm:left-[5%] sm:w-[108px] lg:bottom-[11%] lg:left-[0%] lg:w-[122px]"
            >
              <Image
                src="/images/contoh/icon-banner-program.png"
                alt=""
                width={2172}
                height={724}
                priority
                className="h-full w-[300%] max-w-none object-contain"
                style={{ transform: "translateX(-33.3333%)" }}
              />
            </div>

            {/* Icon 3: Chemistry Flask (upper-right of avatar) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute right-[2%] top-[12%] z-10 aspect-square w-[92px] overflow-hidden drop-shadow-[0_10px_22px_rgba(8,107,255,0.28)] sm:right-[4%] sm:w-[116px] lg:right-[3%] lg:top-[12%] lg:w-[132px]"
            >
              <Image
                src="/images/contoh/icon-banner-program.png"
                alt=""
                width={2172}
                height={724}
                priority
                className="h-full w-[300%] max-w-none object-contain"
                style={{ transform: "translateX(-66.6667%)" }}
              />
            </div>

            {/* Main Avatar */}
            <div className="relative z-10 flex h-full items-end justify-center lg:pl-8 lg:pr-16">
              <Image
                src="/images/BA/daftar.png"
                alt={avatarAlt}
                width={1199}
                height={1312}
                priority
                sizes="(max-width: 1024px) 90vw, 420px"
                className="h-full w-auto max-w-full object-contain object-bottom drop-shadow-[0_16px_30px_rgba(9,43,112,0.22)]"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
