import Link from "next/link";
import { CircleHelp } from "lucide-react";

export default function UnavailableFeaturePage({ eyebrow, title, description, icon: Icon, actionHref = "/roadmap", actionLabel = "Buka Learning Roadmap" }) {
  return <main className="bk-page">
    <div className="bk-container max-w-6xl py-6 sm:py-8">
      <header className="mb-7">
        <p className="bk-eyebrow">{eyebrow}</p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-ink sm:text-4xl">{title}</h1>
        <p className="mt-3 max-w-2xl leading-7 text-body">{description}</p>
      </header>
      <section className="bk-surface grid gap-6 p-5 sm:p-8 md:grid-cols-[auto_minmax(0,1fr)] md:items-center" aria-labelledby="feature-empty-title">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--bk-primary-light)] text-brand"><Icon className="h-7 w-7" aria-hidden="true" /></div>
        <div>
          <p className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-muted"><CircleHelp className="h-4 w-4" aria-hidden="true" />Belum tersedia</p>
          <h2 id="feature-empty-title" className="mt-3 text-xl font-bold text-ink">Belum ada data untuk ditampilkan</h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-body">Belum ada data yang tercatat untuk halaman ini. Informasi akan muncul setelah data dan fitur terkait tersedia.</p>
          <Link href={actionHref} className="bk-button-primary mt-5">{actionLabel}</Link>
        </div>
      </section>
    </div>
  </main>;
}
