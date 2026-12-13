"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";

const navigation = [
  { href: "/#top", label: "Beranda" },
  { href: "/program-belajar", label: "Program" },
  { href: "/#solusi", label: "Tentang Kami" },
];

export default function LandingHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="public-header sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">
      <div className="mx-auto flex min-h-[76px] max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" aria-label="BakatKita, halaman utama" onClick={closeMenu} className="shrink-0 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-public-royal">
          <Image src="/images/branding/bakatkita-logo-transparent.png" alt="BakatKita — Platform Belajar dan Pengembangan Karier" width={250} height={67} priority className="h-12 w-auto object-contain sm:h-[54px]" />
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
          className={`${menuOpen ? "flex" : "hidden"} absolute inset-x-0 top-full flex-col gap-1 border-b border-slate-200 bg-white p-4 shadow-xl lg:static lg:flex lg:flex-row lg:items-center lg:gap-8 lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
        >
          {navigation.map((item) => {
            const active = item.href === "/#top"
              ? pathname === "/"
              : item.href === "/program-belajar"
                ? pathname.startsWith(item.href)
                : false;
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={closeMenu}
                aria-current={active ? "page" : undefined}
                className={`rounded-xl px-3 py-3 text-sm font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal lg:px-0 lg:py-2 ${active ? "bg-sky-50 text-public-royal lg:bg-transparent" : "text-slate-600 hover:bg-sky-50 hover:text-public-navy lg:hover:bg-transparent"}`}
              >
                {item.label}
              </Link>
            );
          })}
          <div className="mt-2 flex flex-col gap-2 border-t border-slate-100 pt-4 lg:hidden">
            <Link href="/login" onClick={closeMenu} className="rounded-xl px-4 py-3 text-center text-sm font-bold text-public-navy hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal">Masuk</Link>
            <Link href="/register" onClick={closeMenu} className="rounded-xl bg-[#105fbe] px-4 py-3 text-center text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal">Daftar</Link>
          </div>
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          <Link href="/login" className="rounded-xl px-4 py-3 text-sm font-bold text-public-navy transition hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal">Masuk</Link>
          <Link href="/register" className="rounded-xl bg-[#105fbe] px-5 py-3 text-sm font-bold text-white shadow-[0_8px_20px_rgba(16,95,190,.2)] transition hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal">Daftar</Link>
        </div>
      </div>
    </header>
  );
}
