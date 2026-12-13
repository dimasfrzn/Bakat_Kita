import Link from "next/link";
import { BookOpen } from "lucide-react";

export default function ProgramHeader() {
  return <header className="border-b border-[var(--bk-border)] bg-white">
    <div className="bk-container flex min-h-16 items-center justify-between gap-4 py-3">
      <Link href="/" className="inline-flex items-center gap-2.5" aria-label="BakatKita, beranda">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand text-white"><BookOpen className="h-5 w-5" aria-hidden="true" /></span>
        <span className="text-lg font-bold tracking-tight text-ink">BakatKita</span>
      </Link>
      <nav aria-label="Navigasi program" className="flex items-center gap-2 sm:gap-5">
        <Link href="/program-belajar" className="hidden text-sm font-semibold text-body hover:text-brand sm:inline">Katalog program</Link>
        <Link href="/login" className="inline-flex min-h-10 items-center rounded-lg bg-brand px-3 text-sm font-bold text-white hover:bg-brand-hover sm:px-4">Masuk</Link>
      </nav>
    </div>
  </header>;
}
