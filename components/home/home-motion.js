"use client";

import { useRef } from "react";
import Image from "next/image";
import {
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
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
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.6, delay, ease: EASE_OUT }}
    >
      {children}
    </Component>
  );
}

/**
 * Visual Hero: avatar transparan menyatu dengan background,
 * light trail di belakang karakter, dan parallax ringan pada glow.
 */
export function HeroVisual() {
  const containerRef = useRef(null);
  const prefersReducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });
  const glowY = useTransform(scrollYProgress, [0, 1], [0, prefersReducedMotion ? 0 : 70]);

  return (
    <div ref={containerRef} className="relative mx-auto w-full max-w-[44rem] self-end">
      {/* Background glow layer (parallax) */}
      <motion.div
        aria-hidden="true"
        style={{ y: glowY }}
        className="pointer-events-none absolute inset-x-[8%] bottom-[6%] top-[10%] -z-10"
      >
        <div className="home-hero-glow absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(85,185,245,.45),rgba(22,117,232,.14)_55%,transparent_72%)] blur-2xl" />
      </motion.div>

      {/* Light trail mengitari area avatar, berada di belakang karakter */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-[60%] z-0 aspect-square w-[92%] [transform:translate(-50%,-50%)_rotate(-10deg)_scaleY(.4)]"
      >
        <div className="home-light-trail absolute inset-0 rounded-full" />
      </div>

      {/* Avatar entrance: fade-in + slide-up + scale */}
      <motion.div
        className="relative z-10"
        initial={{ opacity: 0, y: 36, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.9, ease: EASE_OUT }}
      >
        <Image
          src="/images/beranda/banner-hero.png"
          alt="Avatar BakatKita melambaikan kedua tangan menyapa pengunjung"
          width={1536}
          height={1024}
          priority
          sizes="(max-width: 1023px) 92vw, 50vw"
          className="h-auto w-full select-none object-contain"
        />
      </motion.div>
    </div>
  );
}
