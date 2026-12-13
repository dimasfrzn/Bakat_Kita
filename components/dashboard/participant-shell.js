"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  CheckSquare,
  ClipboardList,
  Compass,
  GitBranch,
  LayoutDashboard,
  LogOut,
  Map,
  Menu,
  TrendingUp,
  Trophy,
  X,
} from "lucide-react";

const navigation = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/career-discovery", label: "Career Discovery", icon: Compass },
  { href: "/career-paths", label: "Career Path", icon: GitBranch },
  { href: "/skill-assessment", label: "Skill Assessment", icon: CheckSquare },
  { href: "/skill-gaps", label: "Skill Gap", icon: TrendingUp },
  { href: "/roadmap", label: "Learning Roadmap", icon: Map },
  { href: "/learning", label: "Learning Module", icon: BookOpen },
  { href: "/submissions", label: "Project", icon: ClipboardList },
  { href: "/achievements", label: "Achievements", icon: Trophy },
];

function initials(name) {
  return name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase() || "").join("") || "P";
}

function Navigation({ onNavigate }) {
  const pathname = usePathname();

  return <nav aria-label="Navigasi peserta" className="space-y-1">
    {navigation.map(({ href, label, icon: Icon }) => {
      const active = pathname === href || pathname.startsWith(`${href}/`);
      return <Link key={href} href={href} onClick={onNavigate} aria-current={active ? "page" : undefined} className={`flex min-h-11 items-center gap-3 rounded-lg px-3 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand ${active ? "bg-blue-50 font-semibold text-brand" : "font-medium text-body hover:bg-slate-50 hover:text-ink"}`}>
        <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
        <span>{label}</span>
      </Link>;
    })}
  </nav>;
}

export default function ParticipantShell({ participantName, children }) {
  const pathname = usePathname();
  const arrowFreeLearningPage = pathname === "/roadmap" || pathname === "/learning";
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutPending, setLogoutPending] = useState(false);
  const [logoutError, setLogoutError] = useState("");
  const current = navigation.find((item) => pathname === item.href || pathname.startsWith(`${item.href}/`));
  const breadcrumb = current?.label || "Dashboard";

  useEffect(() => {
    if (!menuOpen) return undefined;
    function onKeyDown(event) { if (event.key === "Escape") setMenuOpen(false); }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  async function logout() {
    setLogoutError("");
    setLogoutPending(true);
    try {
      const response = await fetch("/api/auth/demo-logout", { method: "POST", credentials: "same-origin" });
      const payload = await response.json().catch(() => null);
      if (!response.ok || !payload?.success) throw new Error(payload?.message || "Logout gagal. Coba lagi.");
      router.push("/login");
      router.refresh();
    } catch (error) {
      setLogoutError(error.message || "Logout gagal. Coba lagi.");
    } finally {
      setLogoutPending(false);
    }
  }

  return <div className="min-h-screen bg-[var(--background)] text-ink">
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-[260px] flex-col border-r border-[var(--bk-border)] bg-white px-4 py-6 min-[1280px]:flex">
      <Link href="/dashboard" className="mb-8 px-3" aria-label="BakatKita, dashboard">
        <span className="block text-xl font-bold tracking-tight text-brand">bakatkita</span>
        <span className="mt-1 block text-[10px] leading-4 text-muted">BELAJAR TERARAH, KARIER LEBIH JELAS</span>
      </Link>
      <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Menu peserta</p>
      <Navigation />
      <div className="mt-auto border-t border-[var(--bk-border)] pt-4">
        <div className="flex items-center gap-3 px-2">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-brand" aria-hidden="true">{initials(participantName)}</span>
          <div className="min-w-0"><p className="truncate text-sm font-semibold text-ink">{participantName}</p><p className="text-xs text-muted">Peserta</p></div>
        </div>
        <button type="button" onClick={logout} disabled={logoutPending} className="mt-3 flex min-h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-body transition hover:bg-rose-50 hover:text-rose-700 disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-brand">
          {!arrowFreeLearningPage && <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />}{logoutPending ? "Keluar…" : "Keluar"}
        </button>
      </div>
    </aside>

    <header className="sticky top-0 z-10 border-b border-[var(--bk-border)] bg-white/95 backdrop-blur min-[1280px]:ml-[260px]">
      <div className="flex h-[68px] items-center gap-3 px-4 sm:px-7">
        <button type="button" onClick={() => setMenuOpen(true)} aria-label="Buka navigasi" aria-expanded={menuOpen} className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--bk-border)] min-[1280px]:hidden"><Menu className="h-5 w-5" aria-hidden="true" /></button>
        <Link href="/dashboard" className="font-bold tracking-tight text-brand min-[1280px]:hidden">bakatkita</Link>
        <nav aria-label="Breadcrumb" className="hidden min-w-0 items-center gap-2 text-sm min-[1280px]:flex"><Link href="/dashboard" className="shrink-0 text-muted hover:text-brand">Platform</Link><span aria-hidden="true" className="text-slate-300">{pathname === "/dashboard" ? "" : arrowFreeLearningPage ? "/" : String.fromCharCode(8250)}</span><span className="truncate font-semibold text-ink">{breadcrumb}</span></nav>
        <div className="ml-auto flex items-center gap-2"><span className="hidden max-w-48 truncate text-sm font-medium text-body sm:block">{participantName}</span><span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-brand" aria-hidden="true">{initials(participantName)}</span></div>
      </div>
    </header>

    <div className="min-[1280px]:ml-[260px]">
      {logoutError && <p role="alert" className="mx-4 mt-4 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 sm:mx-7">{logoutError}</p>}
      {children}
    </div>

    {menuOpen && <>
      <button type="button" aria-label="Tutup navigasi" onClick={() => setMenuOpen(false)} className="fixed inset-0 z-30 bg-slate-950/35 min-[1280px]:hidden" />
      <aside role="dialog" aria-modal="true" aria-label="Menu peserta" className="fixed inset-y-0 left-0 z-40 flex w-[min(18rem,calc(100vw-2rem))] flex-col overflow-y-auto border-r border-[var(--bk-border)] bg-white p-4 shadow-xl min-[1280px]:hidden">
        <div className="mb-6 flex items-center justify-between border-b border-[var(--bk-border)] pb-4"><Link href="/dashboard" onClick={() => setMenuOpen(false)} className="px-2 text-xl font-bold text-brand">bakatkita</Link><button type="button" onClick={() => setMenuOpen(false)} aria-label="Tutup navigasi" className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--bk-border)]"><X className="h-5 w-5" aria-hidden="true" /></button></div>
        <p className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Menu peserta</p>
        <Navigation onNavigate={() => setMenuOpen(false)} />
        <div className="mt-auto border-t border-[var(--bk-border)] pt-4"><div className="mb-3 flex items-center gap-3 px-2"><span className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-50 text-sm font-bold text-brand">{initials(participantName)}</span><div><p className="text-sm font-semibold text-ink">{participantName}</p><p className="text-xs text-muted">Peserta</p></div></div><button type="button" onClick={() => { setMenuOpen(false); void logout(); }} disabled={logoutPending} className="flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium text-body hover:bg-rose-50 hover:text-rose-700">{!arrowFreeLearningPage && <LogOut className="h-[18px] w-[18px]" aria-hidden="true" />}Keluar</button></div>
      </aside>
    </>}
  </div>;
}
