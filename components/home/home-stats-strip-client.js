"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "framer-motion";
import { Layers, MapPinned, UserCheck, Users } from "lucide-react";

const STAT_ICONS = {
  programs: Layers,
  paths: MapPinned,
  participants: Users,
  mentors: UserCheck,
};

function CountUpNumber({ value, start }) {
  const target = Number(value) || 0;
  const prefersReducedMotion = useReducedMotion();
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion || !start) return;

    let rafId = 0;
    const duration = 950;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // Smooth easeOutCubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * target));
      if (progress < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setDisplay(target);
      }
    }

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [start, target, prefersReducedMotion]);

  const renderedValue = prefersReducedMotion ? target : display;
  return <>{renderedValue.toLocaleString("id-ID")}</>;
}

/** 3D interlocking sky-blue/metallic chain hanger linking the stats capsule to the Hero card above */
function ChainHanger({ className = "" }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute -top-7 z-20 flex flex-col items-center ${className}`}
    >
      <svg
        viewBox="0 0 30 44"
        fill="none"
        className="h-10 w-7 drop-shadow-[0_4px_10px_rgba(8,107,255,0.34)]"
      >
        <defs>
          <linearGradient id="chainLinkGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E0F7FF" />
            <stop offset="45%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#086BFF" />
          </linearGradient>
          <radialGradient id="chainRingPin" cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="50%" stopColor="#7DD3FC" />
            <stop offset="100%" stopColor="#0284C7" />
          </radialGradient>
        </defs>
        {/* Top anchor pin attached to Hero bottom edge */}
        <circle cx="15" cy="5" r="4.5" fill="url(#chainRingPin)" stroke="#FFFFFF" strokeWidth="1.2" />
        {/* Top chain link (front oval) */}
        <rect
          x="9.5"
          y="7"
          width="11"
          height="15"
          rx="5.5"
          stroke="url(#chainLinkGrad)"
          strokeWidth="3.2"
          fill="none"
        />
        {/* Middle interlocking vertical link */}
        <rect
          x="12.5"
          y="16"
          width="5"
          height="13"
          rx="2.5"
          fill="url(#chainLinkGrad)"
          stroke="#FFFFFF"
          strokeWidth="0.9"
        />
        {/* Bottom chain link (front oval) */}
        <rect
          x="9.5"
          y="23"
          width="11"
          height="15"
          rx="5.5"
          stroke="url(#chainLinkGrad)"
          strokeWidth="3.2"
          fill="none"
        />
        {/* Bottom anchor pin attached to Stats capsule top edge */}
        <circle cx="15" cy="39" r="4.5" fill="url(#chainRingPin)" stroke="#FFFFFF" strokeWidth="1.2" />
      </svg>
    </div>
  );
}

export default function HomeStatsStripClient({ metrics = [] }) {
  const containerRef = useRef(null);
  const isInView = useInView(containerRef, { once: true, amount: 0.35 });

  if (!metrics.length) return null;

  const gridColsClass =
    metrics.length === 1
      ? "sm:grid-cols-1 max-w-sm"
      : metrics.length === 2
        ? "sm:grid-cols-2 max-w-2xl"
        : metrics.length === 3
          ? "sm:grid-cols-3 max-w-4xl"
          : "sm:grid-cols-2 lg:grid-cols-4";

  return (
    <div ref={containerRef} className="relative mx-auto mt-6 max-w-[1220px] px-4 sm:px-6 lg:px-8">
      <div className="relative">
        {/* Left & Right Chain Hangers connecting to Hero Banner above */}
        <ChainHanger className="left-8 sm:left-16 lg:left-24" />
        <ChainHanger className="right-8 sm:right-16 lg:right-24" />

        {/* Outer Capsule with Running-Light Perimeter Border (5s per orbit) */}
        <div className="relative rounded-[28px] p-[2.5px] shadow-[0_14px_38px_rgba(8,107,255,0.22),0_0_24px_rgba(56,189,248,0.18)] lg:rounded-full">
          {/* Animated running light spinning behind the inner capsule */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-hidden rounded-[28px] lg:rounded-full"
          >
            <div
              className="stats-border-runner absolute left-1/2 top-1/2 h-[420%] w-[160%]"
              style={{
                background:
                  "conic-gradient(from 0deg, rgba(186,230,253,0.45) 0deg, rgba(56,189,248,0.5) 70deg, rgba(255,255,255,1) 92deg, rgba(125,211,252,0.95) 105deg, rgba(14,165,233,0.45) 135deg, rgba(56,189,248,0.45) 250deg, rgba(255,255,255,1) 272deg, rgba(125,211,252,0.95) 285deg, rgba(186,230,253,0.45) 360deg)",
              }}
            />
          </div>

          {/* Inner Sky Blue → Electric Blue Capsule Body */}
          <div
            className="relative isolate overflow-hidden rounded-[25.5px] px-4 py-4 sm:px-6 sm:py-4 lg:rounded-full lg:px-6 lg:py-3.5"
            style={{
              background:
                "linear-gradient(96deg, #7AD6FF 0%, #38BDF8 28%, #0C8BFF 66%, #0052E6 100%)",
            }}
          >
            {/* Running-lamp light sweep moving left to right (2.6s) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
            >
              <div
                className="stats-lamp-sweep absolute inset-y-0 left-0 w-1/3"
                style={{
                  background:
                    "linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.28) 45%, rgba(224,247,255,0.55) 55%, transparent 100%)",
                  filter: "blur(10px)",
                }}
              />
            </div>

            <dl
              className={`relative z-10 mx-auto grid gap-3.5 lg:gap-7 ${gridColsClass}`}
              aria-label="Statistik platform BakatKita"
            >
              {metrics.map(({ key, value, label }, index) => {
                const Icon = STAT_ICONS[key] || Layers;
                return (
                  <div key={key} className="relative flex items-center">
                    {/* Inner White Glossy Stat Card */}
                    <div className="group relative flex w-full items-center justify-center gap-3.5 overflow-hidden rounded-[20px] border border-white/95 bg-gradient-to-br from-white via-[#F7FCFF] to-[#E6F4FF] px-4 py-3 shadow-[0_6px_18px_rgba(7,43,97,0.12),inset_0_1px_0_rgba(255,255,255,0.98)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-[#BAE6FD] hover:shadow-[0_12px_28px_rgba(8,107,255,0.28),0_0_18px_rgba(125,211,252,0.55)] lg:rounded-[22px] lg:px-5 lg:py-3.5">
                      {/* Subtle glossy top-right diagonal reflection */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-5 -top-6 h-20 w-24 rotate-12 rounded-full bg-gradient-to-b from-[#BAE6FD]/55 to-transparent blur-sm transition-opacity duration-300 group-hover:opacity-90"
                      />

                      {/* Floating Icon (3.5s) */}
                      <span
                        className="stats-icon-float relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#E6F4FF] to-[#CBE9FF] text-[#086BFF] shadow-[0_4px_12px_rgba(8,107,255,0.14),inset_0_1px_0_rgba(255,255,255,0.9)] ring-1 ring-sky-200/80"
                        style={{ animationDelay: `${index * 0.45}s` }}
                      >
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>

                      <span
                        aria-hidden="true"
                        className="relative z-10 h-10 w-px shrink-0 bg-sky-200/80"
                      />

                      {/* Centered Stat Number (Count-Up once on viewport) + Label */}
                      <div className="relative z-10 min-w-0 text-center">
                        <dd className="text-[26px] font-extrabold leading-none tracking-[-0.025em] text-[#086BFF] sm:text-[28px] lg:text-[30px]">
                          <CountUpNumber value={value} start={isInView} />
                        </dd>
                        <dt className="mt-1 whitespace-nowrap text-[13px] font-bold leading-tight text-[#092B70] sm:text-[13.5px]">
                          {label}
                        </dt>
                      </div>
                    </div>

                    {/* Glowing Left-to-Right Running Connector between cards (Desktop lg+) */}
                    {index < metrics.length - 1 && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-[22px] top-1/2 z-20 hidden -translate-y-1/2 items-center lg:flex"
                      >
                        <span
                          className="stats-connector-glow h-[4px] w-4 rounded-full bg-gradient-to-r from-[#E0F7FF] via-white to-[#7DD3FC]"
                          style={{ animationDelay: `${index * 0.45}s` }}
                        />
                      </span>
                    )}
                  </div>
                );
              })}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
