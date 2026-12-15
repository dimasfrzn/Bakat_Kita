"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import ProfileAvatarDropdown from "@/components/auth/profile-avatar-dropdown";
import NotificationBell from "@/components/notifications/notification-bell";

const navigation = [
  { href: "/#top", label: "Beranda" },
  { href: "/career-discovery", label: "Career Discovery" },
  { href: "/program", label: "Program" },
  { href: "/review-cv-ai", label: "Review CV AI" },
  { href: "/mentoring", label: "Mentoring" },
  { href: "/tentang-kami", label: "Tentang Kami" },
];

function isNavItemActive(href, pathname) {
  if (!pathname) return false;
  if (href === "/#top") return pathname === "/";
  if (href === "/career-discovery") {
    return (
      pathname === "/career-discovery" ||
      pathname.startsWith("/career-discovery/") ||
      pathname === "/career-paths" ||
      pathname.startsWith("/career-paths/")
    );
  }
  if (href === "/program") {
    return (
      pathname === "/program" ||
      pathname.startsWith("/program/") ||
      pathname === "/program-belajar" ||
      pathname.startsWith("/program-belajar/")
    );
  }
  if (href === "/review-cv-ai") {
    return pathname === "/review-cv-ai" || pathname.startsWith("/review-cv-ai/");
  }
  if (href === "/mentoring") {
    return pathname === "/mentoring" || pathname.startsWith("/mentoring/");
  }
  if (href === "/tentang-kami") {
    return pathname === "/tentang-kami" || pathname.startsWith("/tentang-kami/");
  }
  return false;
}

export default function LandingHeader({ currentUser = null }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  function closeMenu() {
    setMenuOpen(false);
  }

  function handleNavClick(event, href) {
    closeMenu();
    if (pathname === "/" && href.startsWith("/#")) {
      const targetId = href.slice(2);
      const target = document.getElementById(targetId);
      if (target) {
        event.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
        if (window.location.hash !== `#${targetId}`) {
          window.history.replaceState(null, "", `#${targetId}`);
        }
      }
    }
  }

  return (
    <header className="public-header sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          aria-label="BakatKita, halaman utama"
          onClick={closeMenu}
          className="inline-flex shrink-0 items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-public-royal"
        >
          <Image
            src="/images/branding/BakatKita-logo.png"
            alt="BakatKita — Platform Belajar dan Pengembangan Karier"
            width={240}
            height={80}
            priority
            className="h-10 w-auto object-contain sm:h-11"
          />
        </Link>

        <button
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-public-navy transition hover:border-public-royal hover:text-public-royal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal lg:hidden"
          aria-label={menuOpen ? "Tutup navigasi" : "Buka navigasi"}
          aria-expanded={menuOpen}
          aria-controls="public-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X aria-hidden="true" className="h-5 w-5" /> : <Menu aria-hidden="true" className="h-5 w-5" />}
        </button>

        <nav
          id="public-navigation"
          aria-label="Navigasi utama"
          className={`${menuOpen ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col gap-1.5 border-b border-slate-200 bg-white p-4 shadow-xl lg:static lg:flex lg:flex-row lg:items-center lg:gap-2 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none xl:gap-3`}
        >
          {navigation.map((item) => {
            const active = isNavItemActive(item.href, pathname);
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={(event) => handleNavClick(event, item.href)}
                aria-current={active ? "page" : undefined}
                className={`relative inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal ${active
                  ? "bg-[#E8F2FF] text-public-royal lg:bg-transparent"
                  : "text-slate-600 hover:bg-sky-50/80 hover:text-public-navy"
                  }`}
              >
                {active && (
                  <motion.span
                    layoutId={prefersReducedMotion ? undefined : "navbar-active-pill"}
                    transition={{ type: "spring", stiffness: 400, damping: 34 }}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 hidden rounded-full bg-[#E8F2FF] shadow-[inset_0_0_0_1px_rgba(16,95,190,0.12)] lg:block"
                  />
                )}
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
          <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-4 lg:hidden">
            {currentUser ? (
              <>
                <div className="rounded-xl bg-sky-50/70 px-4 py-2.5">
                  <p className="truncate text-sm font-bold text-public-navy">
                    {currentUser.name}
                  </p>
                  {currentUser.email && (
                    <p className="truncate text-xs text-slate-600">{currentUser.email}</p>
                  )}
                </div>
                <Link
                  href={
                    currentUser.role === "ADMIN"
                      ? "/admin"
                      : currentUser.role === "MENTOR"
                        ? "/mentor"
                        : "/dashboard"
                  }
                  onClick={closeMenu}
                  className="rounded-xl bg-[#105fbe] px-4 py-3 text-center text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
                >
                  {currentUser.role === "ADMIN"
                    ? "Area Admin"
                    : currentUser.role === "MENTOR"
                      ? "Area Mentor"
                      : "My Learning"}
                </Link>
                <Link
                  href="/profile"
                  onClick={closeMenu}
                  className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-center text-sm font-bold text-public-navy transition hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
                >
                  Profile
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={closeMenu}
                  className="rounded-xl px-4 py-3 text-center text-sm font-bold text-public-navy hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  onClick={closeMenu}
                  className="rounded-xl bg-[#105fbe] px-4 py-3 text-center text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
                >
                  Daftar
                </Link>
              </>
            )}
          </div>
        </nav>

        <div className="hidden shrink-0 items-center gap-3 lg:flex">
          {currentUser ? (
            <>
              <NotificationBell isAuthenticated={Boolean(currentUser)} />

              <ProfileAvatarDropdown
                name={currentUser.name}
                email={currentUser.email}
                role={currentUser.role}
                avatarUrl={currentUser.avatarUrl || null}
              />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-xl px-4 py-3 text-sm font-bold text-public-navy transition hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className="rounded-xl bg-[#105fbe] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(16,95,190,.2)] transition hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
              >
                Daftar
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
