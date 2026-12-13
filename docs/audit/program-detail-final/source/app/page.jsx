import Image from "next/image";
import Link from "next/link";
import {
  BadgeCheck,
  BookOpenCheck,
  BriefcaseBusiness,
  CheckCircle2,
  Compass,
  GraduationCap,
  Layers3,
  Palette,
  Route,
  Sparkles,
  Target,
} from "lucide-react";
import ProgramCard from "@/components/elearning/program-card";
import PublicSiteLayout from "@/components/landing-page/public-site-layout";
import { courseCatalog, PROGRAM_CATEGORIES } from "@/lib/elearning/course-catalog";

const solutions = [
  { title: "Kenali potensi diri", description: "Career Discovery berbasis RIASEC tersedia sebagai cara opsional untuk mengeksplorasi minat.", icon: Compass, tone: "bg-sky-100 text-public-royal" },
  { title: "Kembangkan keterampilan", description: "Jelajahi program belajar dengan gambaran skill dan arah materi yang tercatat di katalog.", icon: Target, tone: "bg-cyan-100 text-public-turquoise" },
  { title: "Rencanakan langkah belajar", description: "Kenali bidang yang ingin dipelajari dan lihat struktur program sebelum mulai.", icon: Route, tone: "bg-amber-100 text-[#9a6a00]" },
  { title: "Persiapkan perjalanan karier", description: "Bangun pemahaman bertahap tentang kemampuan yang relevan dengan bidang pilihanmu.", icon: BriefcaseBusiness, tone: "bg-blue-100 text-public-navy" },
];

const categoryCopy = {
  code: "Bangun dasar pemrograman dan pengembangan aplikasi web.",
  design: "Kenali prinsip UI/UX, prototyping, dan konsistensi desain.",
  data: "Pelajari dasar spreadsheet, query data, dan visualisasi.",
};

const learningSteps = [
  { number: "01", title: "Daftar akun", text: "Pendaftaran mandiri belum aktif. Halaman pendaftaran saat ini menjelaskan status tersebut.", icon: CheckCircle2, badge: "Belum tersedia" },
  { number: "02", title: "Pilih program", text: "Jelajahi katalog dan buka detail program yang ingin kamu pelajari.", icon: Compass, badge: "Jelajahi katalog" },
  { number: "03", title: "Pelajari materi", text: "Materi program masih dalam tahap peninjauan dan belum dibuka sebagai silabus final.", icon: BookOpenCheck, badge: "Menunggu publikasi" },
  { number: "04", title: "Kerjakan quiz", text: "Setiap rancangan tahap memiliki quiz. Akses belajar mengikuti ketersediaan materi program.", icon: Target, badge: "Bagian dari rancangan" },
  { number: "05", title: "Selesaikan program", text: "Kebijakan sertifikat dijelaskan pada detail program; progres dan penerbitannya belum disimulasikan di situs publik.", icon: GraduationCap, badge: "Kebijakan informatif" },
];

const projectExamples = [
  { title: "Web Development", image: "/images/section-06-portfolio/section6_project_web_development.png", examples: "Contoh ide: halaman portofolio, aplikasi daftar tugas, atau antarmuka CRUD." },
  { title: "UI/UX Design", image: "/images/section-06-portfolio/section6_project_uiux_design.png", examples: "Contoh ide: alur aplikasi mobile, rancangan dashboard, atau prototipe Figma." },
  { title: "Data Analytics", image: "/images/section-06-portfolio/section6_project_data_analytics.png", examples: "Contoh ide: ringkasan penjualan, eksplorasi data pelanggan, atau dashboard analitik." },
];

const faqs = [
  { question: "Apa itu program E-learning BakatKita?", answer: "Katalog saat ini memuat 10 program dalam bidang Web Development, UI/UX Design, dan Data Analytics. Deskripsi dan skill ditampilkan sebagai informasi katalog prototipe." },
  { question: "Bagaimana struktur program belajar?", answer: "Sumber kurikulum mencatat rancangan 5 tahap, 5 materi, dan 1 quiz pada tiap tahap. Materi berstatus usulan belum ditampilkan sebagai silabus final." },
  { question: "Apakah saya bisa langsung belajar setelah membuka program?", answer: "Belum. Materi program belum dipublikasikan, dan situs publik tidak memberikan akses belajar otomatis." },
  { question: "Bagaimana progress pembelajaran dihitung?", answer: "Progress program tidak ditampilkan di katalog publik. Jangan menganggap pembelian simulasi sebagai enrollment atau penyelesaian materi." },
  { question: "Kapan sertifikat program diterbitkan?", answer: "Kebijakan informatif menetapkan sertifikat PDF setelah seluruh 5 tahap dan 25 materi diselesaikan, serta seluruh 5 quiz dikerjakan dan lulus. Situs ini belum menerbitkan sertifikat atau progress program." },
  { question: "Apakah saya bisa membuat akun sekarang?", answer: "Halaman register saat ini masih menjelaskan bahwa pendaftaran mandiri belum tersedia. Tombol Daftar mengarah ke halaman tersebut tanpa membuat akun." },
];

function SectionIntro({ eyebrow, title, description, align = "left" }) {
  return (
    <div className={`max-w-2xl ${align === "center" ? "mx-auto text-center" : ""}`}>
      <p className="text-xs font-extrabold uppercase tracking-[.16em] text-public-royal">{eyebrow}</p>
      <h2 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-public-navy sm:text-4xl">{title}</h2>
      {description && <p className="mt-4 text-base leading-7 text-slate-600">{description}</p>}
    </div>
  );
}

export default function Home() {
  const groupedCategories = PROGRAM_CATEGORIES.map((category) => ({
    ...category,
    count: courseCatalog.filter((program) => program.category === category.value).length,
    copy: categoryCopy[category.value],
  }));

  return (
    <PublicSiteLayout>
      <main id="top" className="public-page overflow-hidden">
        <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#e8f6ff] via-[#f7fcff] to-[#e5fbfb]">
          <div aria-hidden="true" className="pointer-events-none absolute -left-24 top-10 -z-10 h-72 w-72 rounded-full bg-public-sky/25 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -right-20 bottom-0 -z-10 h-96 w-96 rounded-full bg-public-turquoise/15 blur-3xl" />
          <div className="mx-auto grid max-w-7xl items-center gap-9 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-[1.05fr_.95fr] lg:gap-12 lg:px-8 lg:py-[4.5rem]">
            <div className="relative z-10 max-w-2xl">
              <span className="inline-flex items-center gap-2 rounded-full border border-sky-200 bg-white px-4 py-2 text-xs font-bold text-public-navy shadow-sm"><Sparkles className="h-4 w-4 text-public-gold" aria-hidden="true" />Belajar lebih terarah bersama BakatKita</span>
              <h1 className="mt-6 text-4xl font-extrabold leading-[1.08] tracking-[-.045em] text-public-navy sm:text-5xl lg:text-[3.65rem]">Kembangkan Skill,<span className="mt-2 block text-public-royal">Siapkan Masa Depanmu!</span></h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">BakatKita membantu kamu mengembangkan keterampilan melalui pembelajaran terstruktur sesuai kebutuhan industri. Temukan bidang belajar yang ingin kamu eksplorasi.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/program-belajar" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[#105fbe] px-6 text-sm font-bold text-white shadow-[0_10px_24px_rgba(16,95,190,.22)] transition hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal">Lihat Program</Link>
                <Link href="/register" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-sky-300 bg-white px-6 text-sm font-bold text-public-navy transition hover:border-public-royal hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal">Daftar Sekarang</Link>
              </div>
              <p className="mt-3 text-xs leading-5 text-slate-500">Pendaftaran mandiri belum aktif. Halaman Daftar menjelaskan statusnya.</p>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-slate-600"><span className="inline-flex items-center gap-2"><Layers3 className="h-4 w-4 text-public-turquoise" aria-hidden="true" />3 bidang pembelajaran</span><span className="inline-flex items-center gap-2"><BookOpenCheck className="h-4 w-4 text-public-royal" aria-hidden="true" />10 program di katalog</span></div>
            </div>
            <div className="relative mx-auto w-full max-w-[34rem]">
              <div aria-hidden="true" className="absolute inset-x-[12%] bottom-3 top-[12%] rounded-[2.5rem] bg-white/80 shadow-[0_24px_70px_rgba(16,43,85,.12)]" />
              <div className="relative overflow-hidden rounded-[2rem] border border-white bg-white p-2 shadow-[0_18px_60px_rgba(16,43,85,.10)] sm:p-4">
                <Image src="/images/section-01-hero/hero-main-illustration.jpg" alt="Ilustrasi pelajar menggunakan laptop untuk mengeksplorasi keterampilan digital" width={468} height={468} priority sizes="(max-width: 639px) 92vw, (max-width: 1023px) 70vw, 42vw" className="aspect-square w-full rounded-[1.5rem] object-contain" />
                <div className="absolute bottom-6 left-5 flex items-center gap-3 rounded-2xl border border-white bg-white/95 px-4 py-3 shadow-lg sm:bottom-9 sm:left-8"><span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-public-royal"><BookOpenCheck className="h-5 w-5" aria-hidden="true" /></span><span><strong className="block text-xs text-public-navy">Program terstruktur</strong><span className="mt-0.5 block text-[11px] text-slate-500">Jelajahi bidang pilihanmu</span></span></div>
                <span aria-hidden="true" className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-full bg-public-gold text-public-navy shadow-md"><Sparkles className="h-5 w-5" /></span>
              </div>
            </div>
          </div>
        </section>

        <section id="solusi" className="scroll-mt-24 bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionIntro eyebrow="Bertumbuh bersama" title="Solusi untuk pengembangan kariermu" description="Mulai dari mengenali minat, memahami bidang yang ingin dipelajari, lalu menjelajahi materi yang tersedia di BakatKita." align="center" />
            <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:mt-12 lg:grid-cols-4">
              {solutions.map(({ title, description, icon: Icon, tone }) => <article key={title} className="rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_28px_rgba(16,43,85,.045)] transition hover:-translate-y-1 hover:shadow-[0_16px_34px_rgba(16,43,85,.09)] sm:p-6"><span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${tone}`}><Icon className="h-6 w-6" aria-hidden="true" /></span><h3 className="mt-5 text-lg font-bold text-public-navy">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{description}</p></article>)}
            </div>
          </div>
        </section>

        <section id="bidang" className="scroll-mt-24 bg-[#f3faff] py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionIntro eyebrow="Pilih arah belajar" title="Temukan bidang yang sesuai dengan minatmu" description="Katalog BakatKita mengelompokkan program ke tiga bidang pembelajaran." />
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {groupedCategories.map((category) => {
                const Icon = category.value === "code" ? Layers3 : category.value === "design" ? Palette : Target;
                return <Link key={category.slug} href={`/program-belajar?category=${category.slug}`} className="group rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_8px_24px_rgba(16,43,85,.045)] transition hover:-translate-y-1 hover:border-sky-200 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal sm:p-7"><div className="flex items-start justify-between gap-4"><span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-public-royal"><Icon className="h-6 w-6" aria-hidden="true" /></span><span className="rounded-full bg-[#fff7d9] px-3 py-1.5 text-xs font-bold text-[#765300]">{category.count} program</span></div><h3 className="mt-5 text-xl font-bold text-public-navy">{category.label}</h3><p className="mt-2 min-h-12 text-sm leading-6 text-slate-600">{category.copy}</p><span className="mt-5 inline-flex items-center text-sm font-bold text-public-royal">Jelajahi bidang</span></Link>;
              })}
            </div>
          </div>
        </section>

        <section id="program" className="scroll-mt-24 bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><SectionIntro eyebrow="Katalog e-learning" title="Program untuk mengembangkan skill" description="Lihat gambaran awal setiap program. Rincian materi berstatus usulan dan belum ditampilkan sebagai silabus final." /><Link href="/program-belajar" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-xl border border-sky-200 px-4 text-sm font-bold text-public-royal transition hover:bg-sky-50">Lihat semua program</Link></div>
            <div className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{courseCatalog.map((program) => <ProgramCard key={program.slug} program={program} />)}</div>
            <p className="mt-6 text-center text-xs leading-5 text-slate-500">Deskripsi dan target pada katalog merupakan gambaran prototipe dan perlu ditinjau sebelum publikasi sebagai informasi resmi.</p>
          </div>
        </section>

        <section id="perjalanan" className="scroll-mt-24 bg-gradient-to-br from-[#eaf7ff] to-[#effcfb] py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionIntro eyebrow="Perjalanan belajar" title="Langkah demi langkah, dengan informasi yang jelas" description="Berikut gambaran alur program. Kami tandai bagian yang belum tersedia supaya status fitur tidak tertukar dengan rencana." align="center" />
            <ol className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {learningSteps.map(({ number, title, text, icon: Icon, badge }) => <li key={number} className="relative rounded-3xl border border-white bg-white/90 p-5 shadow-[0_8px_24px_rgba(16,43,85,.055)]"><div className="flex items-center justify-between"><span className="text-xs font-extrabold tracking-[.16em] text-public-royal">LANGKAH {number}</span><Icon className="h-5 w-5 text-public-turquoise" aria-hidden="true" /></div><h3 className="mt-5 text-lg font-bold text-public-navy">{title}</h3><p className="mt-2 min-h-[6rem] text-sm leading-6 text-slate-600">{text}</p><span className="mt-4 inline-flex rounded-full bg-sky-50 px-3 py-1.5 text-[11px] font-bold text-public-navy">{badge}</span></li>)}
            </ol>
            <div className="mt-6 flex gap-3 rounded-2xl border border-sky-200 bg-white p-4 text-sm leading-6 text-slate-700 sm:p-5"><BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-public-royal" aria-hidden="true" /><p>Kebijakan sertifikat program: PDF dapat diunduh setelah 5 tahap dan 25 materi diselesaikan serta semua 5 quiz dikerjakan dan lulus. Halaman publik ini tidak membuat sertifikat atau progress.</p></div>
          </div>
        </section>

        <section id="portofolio" className="scroll-mt-24 bg-white py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionIntro eyebrow="Belajar sambil membuat" title="Contoh proyek untuk latihan mandiri" description="Berikut inspirasi proyek yang relevan dengan bidang program. Contoh ini bukan karya peserta, dan fitur pengumpulan atau publikasi proyek belum tersedia." />
            <div className="mt-8 grid gap-5 md:grid-cols-3">{projectExamples.map((project) => <article key={project.title} className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_8px_28px_rgba(16,43,85,.05)]"><div className="relative aspect-[1.45] bg-sky-50"><Image src={project.image} alt={`Ilustrasi contoh pembelajaran ${project.title}`} fill sizes="(max-width: 767px) 100vw, 33vw" className="object-cover" /></div><div className="p-5 sm:p-6"><span className="text-xs font-bold uppercase tracking-[.12em] text-public-royal">Contoh proyek pembelajaran</span><h3 className="mt-2 text-xl font-bold text-public-navy">{project.title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{project.examples}</p></div></article>)}</div>
          </div>
        </section>

        <section id="testimoni" className="scroll-mt-24 bg-[#f3faff] py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <SectionIntro eyebrow="Cerita peserta" title="Testimoni akan hadir setelah terverifikasi" description="Kami belum memiliki testimoni peserta yang terverifikasi untuk ditampilkan. Nama, foto, rating, dan cerita tidak akan dibuat sebagai pengganti." align="center" />
            <div className="mx-auto mt-8 flex max-w-3xl flex-col items-center rounded-3xl border border-dashed border-sky-300 bg-white px-6 py-9 text-center sm:px-10"><span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-public-royal"><Sparkles className="h-7 w-7" aria-hidden="true" /></span><h3 className="mt-4 text-lg font-bold text-public-navy">Ruang untuk pengalaman belajar nyata</h3><p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">Konten akan ditambahkan setelah ada persetujuan peserta dan proses verifikasi.</p></div>
          </div>
        </section>

        <section id="faq" className="scroll-mt-24 bg-white py-14 sm:py-20">
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-[.75fr_1.25fr] lg:px-8">
            <div><SectionIntro eyebrow="FAQ" title="Pertanyaan yang sering diajukan" description="Informasi tentang katalog, kurikulum, akun, progress, dan sertifikat." /><Link href="/program-belajar" className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white transition hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal">Jelajahi program</Link></div>
            <div className="space-y-3">{faqs.map((faq) => <details key={faq.question} className="group rounded-2xl border border-slate-200 bg-white p-4 open:border-sky-200 open:bg-sky-50/40 sm:p-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-left text-sm font-bold text-public-navy marker:hidden [&::-webkit-details-marker]:hidden"><span>{faq.question}</span><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-50 text-public-royal transition group-open:rotate-45"><span className="text-xl leading-none">+</span></span></summary><p className="max-w-3xl pt-3 pr-9 text-sm leading-6 text-slate-600">{faq.answer}</p></details>)}</div>
          </div>
        </section>

        <section id="cta" className="scroll-mt-24 bg-gradient-to-r from-[#105fbe] to-[#0b4f9c] py-12 text-white sm:py-16">
          <div className="mx-auto flex max-w-7xl flex-col gap-7 px-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
            <div className="max-w-2xl"><p className="text-xs font-extrabold uppercase tracking-[.16em] text-sky-100">Mulai dari eksplorasi</p><h2 className="mt-3 text-3xl font-extrabold leading-tight sm:text-4xl">Siap mengembangkan keterampilanmu?</h2><p className="mt-3 max-w-xl text-sm leading-6 text-blue-50 sm:text-base">Temukan program yang ingin kamu pelajari dan lihat informasi yang tersedia.</p></div>
            <div className="flex flex-col gap-3 sm:flex-row"><Link href="/program-belajar" className="inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-5 text-sm font-bold text-[#102B55] shadow-sm transition hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Jelajahi Program</Link><Link href="/register" className="inline-flex min-h-12 items-center justify-center rounded-xl border border-white bg-public-navy/20 px-5 text-sm font-bold text-white transition hover:bg-public-navy/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">Daftar Sekarang</Link></div>
          </div>
          <p className="mx-auto mt-4 max-w-7xl px-4 text-xs text-white sm:px-6 lg:px-8">Pendaftaran mandiri belum aktif; halaman Daftar memberi informasi status pendaftaran.</p>
        </section>
      </main>
    </PublicSiteLayout>
  );
}
