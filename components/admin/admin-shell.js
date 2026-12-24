"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import {
  Activity,
  Award,
  BarChart3,
  BookOpen,
  CalendarClock,
  Compass,
  CreditCard,
  FileSpreadsheet,
  LayoutDashboard,
  Menu,
  MessageSquare,
  Settings,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import ProfileAvatarDropdown from "@/components/auth/profile-avatar-dropdown";
import NotificationBell from "@/components/notifications/notification-bell";

const NAV_GROUPS = [
  {
    group: "Utama",
    items: [
      { href: "/admin", label: "Dashboard Overview", icon: LayoutDashboard, activePhase: true },
      { href: "/admin/activity-logs", label: "Aktivitas Admin", icon: Activity, activePhase: true },
    ],
  },
  {
    group: "Pengguna & Mentor",
    items: [
      { href: "/admin/users", label: "Manajemen Pengguna", icon: Users, activePhase: true },
      { href: "/admin/mentors", label: "Kelola Mentor", icon: UserCheck, activePhase: true },
    ],
  },
  {
    group: "Kurikulum & Karier",
    items: [
      { href: "/admin/learning", label: "Kelola Pembelajaran", icon: BookOpen, activePhase: true },
      { href: "/admin/program-submissions", label: "Pengajuan Program", icon: FileSpreadsheet, activePhase: true },
      { href: "/admin/career", label: "Career Path & Skill", icon: Compass, activePhase: true },
    ],
  },
  {
    group: "Monetisasi & Evaluasi",
    items: [
      { href: "/admin/finance", label: "Transaksi & Langganan", icon: CreditCard, activePhase: true },
      { href: "/admin/mentoring", label: "Kelola Mentoring", icon: CalendarClock, activePhase: true },
      { href: "/admin/certificates", label: "Sertifikat & Ulasan", icon: Award, activePhase: true },
      { href: "/admin/discussions", label: "Moderasi Diskusi", icon: MessageSquare, activePhase: true },
    ],
  },
  {
    group: "Laporan & Sistem",
    items: [
      { href: "/admin/analytics", label: "Analitik & Laporan", icon: BarChart3, activePhase: true },
      { href: "/admin/settings", label: "Pengaturan & Pengumuman", icon: Settings, activePhase: true },
    ],
  },
];

export default function AdminShell({ adminUser, children }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const pageTitle = pathname.startsWith("/admin/activity-logs")
    ? "Aktivitas Admin (Audit Log)"
    : pathname.startsWith("/admin/users")
      ? "Manajemen Pengguna"
      : pathname.startsWith("/admin/mentors")
        ? "Kelola Mentor"
        : pathname.startsWith("/admin/program-submissions")
          ? "Pengajuan Program Mentor"
          : pathname.startsWith("/admin/learning")
            ? "Kelola Pembelajaran"
          : pathname.startsWith("/admin/career")
            ? "Career Discovery, Path & Skill"
            : pathname.startsWith("/admin/finance")
              ? "Transaksi & Monetisasi"
              : pathname.startsWith("/admin/mentoring")
                ? "Kelola Mentoring"
                : pathname.startsWith("/admin/certificates")
                ? "Sertifikat & Moderasi Ulasan"
                : pathname.startsWith("/admin/discussions")
                  ? "Moderasi Diskusi"
                  : pathname.startsWith("/admin/analytics")
                  ? "Analitik & Laporan"
                  : pathname.startsWith("/admin/settings")
                    ? "Pengaturan Sistem & Pengumuman"
                    : "Dashboard Overview";

  const renderSidebarContent = (pillLayoutId) => (
    <div className="flex h-full flex-col">
      <div className="flex h-[72px] items-center justify-between border-b border-slate-200 px-5">
        <Link href="/admin" className="flex items-center gap-2.5" onClick={() => setSidebarOpen(false)}>
          <span className="inline-flex items-center">
            <Image
              src="/images/branding/BakatKita-logo.png"
              alt="BakatKita Admin"
              width={210}
              height={70}
              className="h-9 w-auto object-contain"
            />
          </span>
          <span className="rounded-md bg-sky-100 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#105fbe]">
            Admin
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          aria-label="Tutup sidebar admin"
          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav aria-label="Navigasi Area Admin" className="flex-1 space-y-5 overflow-y-auto px-3.5 py-5">
        {NAV_GROUPS.map((section) => (
          <div key={section.group}>
            <p className="px-3 text-[11px] font-extrabold uppercase tracking-[.12em] text-slate-400">
              {section.group}
            </p>
            <ul className="mt-2 space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;
                if (!item.activePhase) {
                  return (
                    <li key={item.label}>
                      <div
                        aria-disabled="true"
                        className="flex cursor-not-allowed items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold text-slate-400"
                      >
                        <span className="flex items-center gap-2.5 truncate">
                          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          <span className="truncate">{item.label}</span>
                        </span>
                        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-500">
                          {item.phaseBadge}
                        </span>
                      </div>
                    </li>
                  );
                }

                const isActive =
                  item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href);

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      onClick={() => setSidebarOpen(false)}
                      aria-current={isActive ? "page" : undefined}
                      className={`relative flex items-center gap-2.5 rounded-full px-3.5 py-2.5 text-sm font-bold transition-all duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#105fbe] ${
                        isActive
                          ? `${pillLayoutId ? "" : "bg-[#E8F2FF]"} text-[#105fbe]`
                          : "text-slate-600 hover:bg-sky-50/80 hover:text-[#105fbe]"
                      }`}
                    >
                      {isActive && pillLayoutId && (
                        <motion.span
                          layoutId={prefersReducedMotion ? undefined : pillLayoutId}
                          transition={{ type: "spring", stiffness: 400, damping: 34 }}
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 rounded-full bg-[#E8F2FF] shadow-[inset_0_0_0_1px_rgba(16,95,190,0.12)]"
                        />
                      )}
                      <Icon className="relative z-10 h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="relative z-10 truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="space-y-2.5 border-t border-slate-200 p-4">
        <Link
          href="/"
          onClick={() => setSidebarOpen(false)}
          className="flex min-h-10 w-full items-center justify-center rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-bold text-slate-700 transition hover:border-[#105fbe] hover:text-[#105fbe] sm:hidden"
        >
          Lihat Website
        </Link>
        <div className="flex items-center gap-2.5 rounded-2xl bg-sky-50/80 px-3.5 py-3 text-xs text-public-navy">
          <ShieldCheck className="h-4 w-4 shrink-0 text-[#105fbe]" aria-hidden="true" />
          <div className="min-w-0">
            <p className="font-bold">Full Access Admin</p>
            <p className="truncate text-[11px] text-slate-500">Seluruh aksi tercatat otomatis</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f4f8ff] text-public-navy">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-slate-200 bg-white lg:block print:hidden">
        {renderSidebarContent("admin-desktop-pill")}
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-10 w-72 max-w-[85vw] bg-white shadow-2xl">
            {renderSidebarContent(undefined)}
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-h-screen min-w-0 flex-col lg:pl-64 print:pl-0">
        <header className="sticky top-0 z-20 flex h-[72px] items-center justify-between gap-4 border-b border-slate-200 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8 print:hidden">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka navigasi admin"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-public-navy hover:border-[#105fbe] hover:text-[#105fbe] lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <p className="truncate text-[11px] font-bold uppercase tracking-[.12em] text-[#105fbe]">
                Area Admin BakatKita
              </p>
              <h1 className="truncate text-base font-extrabold text-public-navy sm:text-lg">{pageTitle}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="hidden rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-600 transition hover:border-[#105fbe] hover:text-[#105fbe] sm:inline-flex"
            >
              Lihat Website
            </Link>
            <NotificationBell isAuthenticated={Boolean(adminUser)} />
            <ProfileAvatarDropdown
              name={adminUser?.name}
              email={adminUser?.email}
              role={adminUser?.role || "ADMIN"}
              avatarUrl={adminUser?.avatarUrl}
              redirectAfterLogout="/login"
            />
          </div>
        </header>

        <main className="min-w-0 flex-1 p-4 sm:p-5 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
