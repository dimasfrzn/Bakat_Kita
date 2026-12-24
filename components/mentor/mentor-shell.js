"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  CalendarClock,
  ClipboardCheck,
  FileSpreadsheet,
  LayoutDashboard,
  ListChecks,
  Menu,
  MessageSquare,
  UserCheck,
  Users,
  Video,
  Wallet,
  X,
} from "lucide-react";
import ProfileAvatarDropdown from "@/components/auth/profile-avatar-dropdown";
import NotificationBell from "@/components/notifications/notification-bell";

const NAV_ITEMS = [
  { href: "/mentor", label: "Dashboard", icon: LayoutDashboard },
  { href: "/mentor/reviews", label: "Antrean Review", icon: ClipboardCheck },
  { href: "/mentor/discussions", label: "Forum Diskusi", icon: MessageSquare },
  { href: "/mentor/program-submissions", label: "Pengajuan Program", icon: FileSpreadsheet },
  { href: "/mentor/rubrics", label: "Rubrik & Project", icon: ListChecks },
  { href: "/mentor/learners", label: "Peserta Project", icon: Users },
  { href: "/mentor/profile", label: "Profil Keahlian", icon: UserCheck },
  { href: "/mentor/mentoring/availability", label: "Jadwal Mentoring", icon: CalendarClock },
  { href: "/mentor/mentoring/sessions", label: "Sesi Mentoring", icon: Video },
  { href: "/mentor/mentoring/payouts", label: "Kompensasi Mentoring", icon: Wallet },
];

const PAGE_TITLES = {
  "/mentor": "Dashboard Mentor",
  "/mentor/reviews": "Antrean Review & Penilaian",
  "/mentor/discussions": "Forum Diskusi & Keluhan Peserta",
  "/mentor/program-submissions": "Pengajuan Program Baru",
  "/mentor/rubrics": "Rubrik & Project",
  "/mentor/learners": "Peserta Project",
  "/mentor/profile": "Profil Keahlian Mentor",
  "/mentor/mentoring/availability": "Jadwal & Pengaturan Mentoring",
  "/mentor/mentoring/sessions": "Sesi Mentoring 1-on-1",
  "/mentor/mentoring/payouts": "Kompensasi Mentoring",
};

export default function MentorShell({ mentorProfile, children }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const pageTitle = PAGE_TITLES[pathname] || "Area Mentor";
  const verificationStatus = mentorProfile?.verificationStatus || "PENDING";

  const renderSidebarContent = (pillLayoutId) => (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-5">
      <div>
        <Link
          href="/mentor"
          onClick={() => setMobileOpen(false)}
          className="flex items-center gap-2.5 px-2 py-1.5"
        >
          <span className="inline-flex items-center">
            <Image
              src="/images/branding/BakatKita-logo.png"
              alt="BakatKita"
              width={210}
              height={70}
              className="h-9 w-auto object-contain"
            />
          </span>
          <span className="rounded-full bg-sky-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#105fbe]">
            Mentor
          </span>
        </Link>

        <nav aria-label="Navigasi Mentor" className="mt-6 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/mentor"
                ? pathname === "/mentor"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                aria-current={active ? "page" : undefined}
                className={`relative flex items-center gap-3 rounded-full px-3.5 py-2.5 text-xs font-bold transition-all duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#105fbe] sm:text-sm ${
                  active
                    ? `${pillLayoutId ? "" : "bg-[#E8F2FF]"} text-[#105fbe]`
                    : "text-slate-600 hover:bg-sky-50/80 hover:text-[#105fbe]"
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
                <Icon className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="space-y-2.5">
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="flex min-h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition hover:border-sky-300 hover:text-[#105fbe] sm:hidden"
        >
          Lihat Website
        </Link>
        <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-3.5 text-xs">
          <p className="font-extrabold text-public-navy">Status Verifikasi</p>
          <p className="mt-1 flex items-center gap-1.5 font-bold">
            <span
              className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-extrabold ${
                verificationStatus === "VERIFIED"
                  ? "bg-emerald-100 text-emerald-800"
                  : verificationStatus === "REJECTED"
                    ? "bg-rose-100 text-rose-800"
                    : "bg-amber-100 text-amber-800"
              }`}
            >
              {verificationStatus}
            </span>
          </p>
          <p className="mt-1.5 text-[11px] leading-4 text-slate-600">
            {verificationStatus === "VERIFIED"
              ? "Anda aktif menilai submission dan mengelola rubrik."
              : "Menunggu verifikasi Admin sebelum menilai project."}
          </p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f8fd] text-public-navy">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block">
        {renderSidebarContent("mentor-desktop-pill")}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col overflow-y-auto border-r border-slate-200 bg-white shadow-2xl">
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Tutup menu mentor"
              className="absolute right-3 top-4 z-10 rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
            {renderSidebarContent(undefined)}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="min-w-0 lg:pl-64">
        <header className="sticky top-0 z-20 flex min-h-[70px] items-center justify-between gap-3 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Buka menu mentor"
              className="shrink-0 rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-[10px] font-extrabold uppercase tracking-wider text-[#105fbe]">
                Area Mentor BakatKita
              </p>
              <h1 className="truncate text-base font-extrabold text-public-navy sm:text-lg">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="hidden rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 transition hover:border-sky-300 hover:text-[#105fbe] sm:inline-flex"
            >
              Lihat Website
            </Link>
            <NotificationBell />
            <ProfileAvatarDropdown
              name={mentorProfile?.name || "Mentor"}
              email={mentorProfile?.email || ""}
              role="MENTOR"
              avatarUrl={mentorProfile?.avatarUrl || null}
              redirectAfterLogout="/login"
            />
          </div>
        </header>

        <main className="mx-auto min-w-0 max-w-7xl p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
