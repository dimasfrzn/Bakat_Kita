"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import {
  MotionConfig,
  motion,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const EASE_OUT = [0.22, 1, 0.36, 1];

/** Membungkus homepage agar seluruh animasi framer-motion menghormati prefers-reduced-motion. */
export function HomeMotionProvider({ children }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

/** Scroll reveal: fade-in + slide-up ringan, hanya sekali saat elemen masuk viewport. */
export function Reveal({ children, delay = 0, className = "", as = "div" }) {
  const Component = motion[as] || motion.div;
  return (
    <Component
      className={className}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay, ease: EASE_OUT }}
    >
      {children}
    </Component>
  );
}

/**
 * Visual Hero Beranda — menggunakan aset resmi public/images/beranda/avatar-banner.png
 * (termasuk 4 floating tiles, orbit cyan, dan sparkles bawaan aset) dipadukan dengan
 * ambient radial glow & light trail lembut. Tanpa opacity: 0 awal agar LCP tetap cepat.
 */
export function HeroVisual() {
  const containerRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const glowY = useTransform(scrollYProgress, [0, 1], [0, prefersReducedMotion ? 0 : 40]);

  // Subtle cursor-reactive parallax for depth
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const springX = useSpring(rawX, { stiffness: 90, damping: 18, mass: 0.5 });
  const springY = useSpring(rawY, { stiffness: 90, damping: 18, mass: 0.5 });
  const glowParallaxX = useTransform(springX, (v) => v * -1.4);
  const glowParallaxY = useTransform(springY, (v) => v * -1.2);

  useEffect(() => {
    if (prefersReducedMotion || typeof window === "undefined") return;
    function handleMove(e) {
      const nx = (e.clientX / window.innerWidth - 0.5) * 14;
      const ny = (e.clientY / window.innerHeight - 0.5) * 10;
      rawX.set(nx);
      rawY.set(ny);
    }
    window.addEventListener("pointermove", handleMove, { passive: true });
    return () => window.removeEventListener("pointermove", handleMove);
  }, [prefersReducedMotion, rawX, rawY]);

  return (
    <div
      ref={containerRef}
      className="relative mx-auto flex h-[310px] w-full max-w-[390px] items-end justify-center pt-2 sm:h-[370px] sm:max-w-[450px] lg:mx-0 lg:h-[455px] lg:max-w-none lg:justify-end xl:h-[490px]"
    >
      {/* Ambient radial lighting behind avatar */}
      <motion.div
        aria-hidden="true"
        style={{ y: glowY, x: glowParallaxX }}
        className="pointer-events-none absolute inset-x-[6%] bottom-[6%] top-[6%] z-0"
      >
        <motion.div
          style={{ y: glowParallaxY }}
          className="home-hero-glow absolute inset-0 rounded-full bg-[radial-gradient(circle_at_54%_48%,rgba(255,255,255,0.82)_0%,rgba(125,211,252,0.48)_44%,rgba(14,165,233,0.18)_68%,transparent_80%)] blur-2xl"
        />
      </motion.div>

      {/* Subtle light trail ring accent behind character */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[64%] z-0 aspect-square w-[86%] [transform:translate(-50%,-50%)_rotate(-9deg)_scaleY(.34)] opacity-80"
      >
        <div className="home-light-trail absolute inset-0 rounded-full" />
      </div>

      {/* Avatar BakatKita (public/images/beranda/avatar-banner.png) */}
      <motion.div
        style={prefersReducedMotion ? undefined : { x: springX, y: springY }}
        className="relative z-10 flex h-full w-full items-end justify-center lg:justify-end"
        initial={prefersReducedMotion ? false : { y: 14, scale: 0.985 }}
        animate={{ y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: EASE_OUT }}
      >
        <Image
          src="/images/beranda/avatar-banner.png"
          alt="Avatar BakatKita bersama ikon analitik, AI, karier, dan komunitas"
          width={1199}
          height={1312}
          priority
          sizes="(max-width: 639px) 88vw, (max-width: 1023px) 450px, 500px"
          className="home-float-soft h-full w-auto max-w-full select-none object-contain object-bottom drop-shadow-[0_18px_34px_rgba(4,48,128,0.24)]"
        />
      </motion.div>
    </div>
  );
}
