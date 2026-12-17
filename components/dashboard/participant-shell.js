"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  BookOpen,
  CalendarClock,
  CheckSquare,
  ClipboardList,
  GitBranch,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  TrendingUp,
  Trophy,
  X,
} from "lucide-react";
import LandingHeader from "@/components/landing-page/landing-header";

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/career-paths", label: "Career Path", icon: GitBranch },
  { href: "/skill-assessment", label: "Skill Assessment", icon: CheckSquare },
  { href: "/skill-gaps", label: "Skill Gap", icon: TrendingUp },
  { href: "/roadmap", label: "Learning Roadmap", icon: Map },
  { href: "/learning", label: "Learning Module", icon: BookOpen },
  { href: "/submissions", label: "Project", icon: ClipboardList },
  { href: "/mentoring/sessions", label: "Mentoring", icon: CalendarClock },
  { href: "/achievements", label: "Achievements", icon: Trophy },
];

function initials(name) {
  return (
    String(name || "")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || "")
      .join("") || "P"
  );
}

function Navigation({ onNavigate, pillLayoutId }) {
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  return (
    <nav aria-label="Navigasi peserta" className="space-y-1">
      {navigation.map(({ href, label, icon: Icon }) => {
        const active = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={`relative flex min-h-11 items-center gap-3 rounded-full px-4 text-sm transition-all duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#105fbe] ${
              active
                ? `${pillLayoutId ? "" : "bg-[#E8F2FF]"} font-semibold text-[#105fbe]`
                : "font-medium text-slate-600 hover:bg-sky-50/80 hover:text-public-navy"
            }`}
          >
            {active && pillLayoutId && (
              <motion.span
                layoutId={prefersReducedMotion ? undefined : pillLayoutId}
                transition={{ type: "spring", stiffness: 400, damping: 34 }}
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-full bg-[#E8F2FF] shadow-[inset_0_0_0_1px_rgba(16,95,190,0.12)]"
              />
            )}
            <Icon className="relative z-10 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
            <span className="relative z-10">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export default function ParticipantShell({
  participantName = "Peserta",
  participantEmail = "",
  participantAvatarUrl = null,
  isAuthenticated = true,
  children,
}) {
  const pathname = usePathname();
  const arrowFreeLearningPage = pathname === "/roadmap" || pathname === "/learning";
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutPending, setLogoutPending] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const current = navigation.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );
  const breadcrumb = current?.label || "Dashboard";

  useEffect(() => {
    if (!menuOpen) return undefined;
    function onKeyDown(event) {
      if (event.key === "Escape") setMenuOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  async function logout() {
    setLogoutError("");
    setLogoutPending(true);
    try {
      const response = await fetch("/api/auth/demo-logout", {
        method: "POST",
        credentials: "same-origin",
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.success) {
        throw new Error(payload?.message || "Logout gagal. Coba lagi.");
      }
      router.push("/login");
      router.refresh();
    } catch (error) {
      setLogoutError(error.message || "Logout gagal. Coba lagi.");
    } finally {
      setLogoutPending(false);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--background)] text-ink">
      {/* NAVBAR SATU KESATUAN DENGAN LANDING PAGE */}
      <Suspense fallback={<div className="h-[77px] border-b border-slate-200 bg-white" />}>
        <LandingHeader
          currentUser={
            isAuthenticated
              ? {
                  name: participantName,
                  email: participantEmail,
                  role: "USER",
                  avatarUrl: participantAvatarUrl,
                }
              : null
          }
        />
      </Suspense>

      {/* SUB-BAR MENU PESERTA UNTUK MOBILE/TABLET */}
      <div className="sticky top-[76px] z-30 flex items-center justify-between gap-3 border-b border-[var(--bk-border)] bg-white/95 px-4 py-2.5 backdrop-blur-xs min-[1280px]:hidden">
        <button
          type="button"
          onClick={() => setMenuOpen(true)}
          aria-label="Buka menu peserta"
          aria-expanded={menuOpen}
          className="inline-flex min-h-9 shrink-0 items-center gap-2 rounded-lg border border-[var(--bk-border)] bg-white px-3 text-xs font-bold text-public-navy transition hover:border-sky-600 hover:text-sky-600"
        >
          <Menu className="h-4 w-4" aria-hidden="true" />
          Menu Peserta
        </button>
        <span className="truncate text-xs font-bold text-slate-700">{breadcrumb}</span>
      </div>

      <div className="min-[1280px]:flex">
        {/* SIDEBAR MENU PESERTA DESKTOP */}
        <aside className="hidden w-[260px] shrink-0 flex-col border-r border-[var(--bk-border)] bg-white px-4 py-6 min-[1280px]:sticky min-[1280px]:top-[77px] min-[1280px]:flex min-[1280px]:h-[calc(100vh-77px)] min-[1280px]:overflow-y-auto">
          <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
            Menu peserta
          </p>
          <Navigation pillLayoutId="participant-desktop-pill" />
          <div className="mt-auto border-t border-[var(--bk-border)] pt-4">
            <div className="flex items-center gap-3 px-2">
              <span
                className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-sm font-bold text-brand"
                aria-hidden="true"
              >
                {participantAvatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={participantAvatarUrl}
                    alt={participantName}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  initials(participantName)
                )}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{participantName}</p>
                <p className="text-xs text-muted">Peserta</p>
              </div>
            </div>
            <button
              type="button"
              onClick={logout}
              disabled={logoutPending}
              className="mt-3 flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-body transition hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-brand"
            >
              {!arrowFreeLearningPage && (
                <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
              )}
              {logoutPending ? "Keluar…" : "Keluar"}
            </button>
          </div>
        </aside>

        {/* KONTEN UTAMA DASHBOARD */}
        <div className="min-w-0 flex-1">
          {logoutError && (
            <p
              role="alert"
              className="mx-4 mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 sm:mx-7"
            >
              {logoutError}
            </p>
          )}
          {children}
        </div>
      </div>

      {/* DRAWER MENU PESERTA MOBILE/TABLET */}
      {menuOpen && (
        <>
          <button
            type="button"
            aria-label="Tutup navigasi"
            onClick={() => setMenuOpen(false)}
            className="fixed inset-0 z-40 bg-slate-950/35 min-[1280px]:hidden"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Menu peserta"
            className="fixed inset-y-0 left-0 z-50 flex w-[min(18rem,calc(100vw-2rem))] flex-col overflow-y-auto border-r border-[var(--bk-border)] bg-white p-4 shadow-xl min-[1280px]:hidden"
          >
            <div className="mb-5 flex items-center justify-between border-b border-[var(--bk-border)] pb-4">
              <Link href="/dashboard" onClick={() => setMenuOpen(false)} className="inline-flex items-center px-1">
                <Image
                  src="/images/branding/BakatKita-logo.png"
                  alt="BakatKita"
                  width={210}
                  height={70}
                  className="h-9 w-auto object-contain"
                />
              </Link>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Tutup navigasi"
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--bk-border)]"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>
            <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">
              Menu peserta
            </p>
            <Navigation onNavigate={() => setMenuOpen(false)} />
            <div className="mt-auto border-t border-[var(--bk-border)] pt-4">
              <div className="mb-3 flex items-center gap-3 px-2">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-50 text-sm font-bold text-brand">
                  {participantAvatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={participantAvatarUrl}
                      alt={participantName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    initials(participantName)
                  )}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{participantName}</p>
                  <p className="text-xs text-muted">Peserta</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  void logout();
                }}
                disabled={logoutPending}
                className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
              >
                {!arrowFreeLearningPage && (
                  <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />
                )}
                {logoutPending ? "Keluar…" : "Keluar"}
              </button>
            </div>
          </aside>
        </>
      )}
    </div>
  );
}
