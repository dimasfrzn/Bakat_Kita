import Link from "next/link";
import Image from "next/image";
import { Compass } from "lucide-react";

export default function DevelopmentPage({ title, description, backHref = "/dashboard", backLabel = "Dashboard peserta", publicBrand = false }) {
  return (
    <main className="bk-page px-5 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--bk-border)] pb-5">
          <Link href="/" aria-label="BakatKita, halaman utama" className="inline-flex items-center gap-3 text-ink">
            {publicBrand ? <Image src="/images/branding/bakatkita-logo-transparent.png" alt="BakatKita — Platform Belajar dan Pengembangan Karier" width={250} height={67} className="h-12 w-auto object-contain" /> : <><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-lg font-bold text-white">B</span><span className="text-lg font-bold tracking-tight">BakatKita</span></>}
          </Link>
          <Link href={backHref} className="inline-flex items-center text-sm font-semibold text-brand hover:underline">
            {backLabel}
          </Link>
        </header>
        <section className="bk-surface mt-10 overflow-hidden p-6 sm:p-10">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--bk-primary-light)] text-brand">
            <Compass className="h-6 w-6" aria-hidden="true" />
          </div>
          <p className="bk-eyebrow mt-6">Dalam pengembangan</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-body">{description}</p>
          <p className="mt-8 rounded-xl border border-[var(--bk-border)] bg-[var(--bk-secondary)] p-4 text-sm leading-6 text-body">
            Fitur ini belum tersedia untuk digunakan. Tidak ada progres atau hasil yang disimpan dari halaman ini.
          </p>
        </section>
      </div>
    </main>
  );
}
