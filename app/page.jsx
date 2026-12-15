import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import {
  Award,
  BadgeCheck,
  BookOpen,
  BookOpenCheck,
  BrainCircuit,
  ChartColumn,
  ClipboardCheck,
  Compass,
  FileSearch,
  GraduationCap,
  Lightbulb,
  MapPinned,
  Quote,
  ScanSearch,
  Star,
  Target,
  UserRoundCheck,
  Users,
} from "lucide-react";
import PublicSiteLayout from "@/components/landing-page/public-site-layout";
import { HeroVisual, HomeMotionProvider, Reveal } from "@/components/home/home-motion";
import HomeFaq from "@/components/home/home-faq";
import { listPublicLearningPaths } from "@/lib/programs/catalog-service";
import { listHomepageCareerPaths, listHomepageTestimonials } from "@/lib/home/homepage-service";

export const metadata = {
  title: "BakatKita — Platform Pengembangan Karier Terpadu",
  description:
    "Platform terpadu dari eksplorasi minat, peta karier, belajar terstruktur, sampai persiapan CV untuk melamar kerja.",
};

const PRIMARY_CTA =
  "home-cta-primary inline-flex min-h-12 items-center justify-center rounded-xl bg-[#105fbe] px-6 text-sm font-bold text-white shadow-[0_10px_24px_rgba(16,95,190,.24)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal";
const SECONDARY_CTA =
  "home-cta-secondary inline-flex min-h-12 items-center justify-center rounded-xl border border-sky-300 bg-white/80 px-6 text-sm font-bold text-public-navy hover:border-[#105fbe] hover:bg-sky-50 hover:text-[#105fbe] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal";

const TRUST_HIGHLIGHTS = [
  { label: "Tes Minat RIASEC", icon: ClipboardCheck },
  { label: "Career Path & Skill Target", icon: Target },
  { label: "Sertifikat Terverifikasi", icon: BadgeCheck },
  { label: "Review CV AI", icon: BrainCircuit },
];

const ECOSYSTEM_PILLARS = [
  {
    title: "Career Discovery",
    description: "Kenali minat dan kecocokan kariermu melalui tes berbasis RIASEC.",
    href: "/career-discovery",
    icon: Compass,
    tone: "from-sky-50 to-white",
    iconTone: "bg-sky-100 text-[#105fbe]",
    linkLabel: "Mulai tes minat",
  },
  {
    title: "Career Path",
    description: "Temukan peta profesi lengkap dengan Core Skills dan Support Skills yang dibutuhkan.",
    href: "/career-paths",
    icon: MapPinned,
    tone: "from-indigo-50 to-white",
    iconTone: "bg-indigo-100 text-[#4f46e5]",
    linkLabel: "Lihat peta karier",
  },
  {
    title: "Program Belajar & Sertifikat",
    description: "Belajar terstruktur dengan materi, quiz, My Learning, dan sertifikat PDF terverifikasi.",
    href: "/program",
    icon: GraduationCap,
    tone: "from-amber-50 to-white",
    iconTone: "bg-amber-100 text-[#9a6a00]",
    linkLabel: "Jelajahi program",
  },
  {
    title: "Review CV AI",
    description: "Analisis CV, skor profesional, kesesuaian ATS, dan rekomendasi perbaikan.",
    href: "/review-cv-ai",
    icon: FileSearch,
    tone: "from-cyan-50 to-white",
    iconTone: "bg-cyan-100 text-[#0e8f89]",
    linkLabel: "Pelajari layanan",
  },
];

const CV_BENEFITS = [
  { title: "Skor & Analisis Menyeluruh", description: "Nilai kualitas struktur, isi, dan kelengkapan CV-mu.", icon: ChartColumn },
  { title: "Cek Kesesuaian ATS", description: "Pastikan CV mudah dibaca sistem rekrutmen otomatis.", icon: ScanSearch },
  { title: "Evaluasi Target Posisi", description: "Ukur relevansi CV dengan posisi yang kamu incar.", icon: Target },
  { title: "Saran Perbaikan AI", description: "Dapatkan rekomendasi perbaikan yang jelas dan terarah.", icon: Lightbulb },
];

const JOURNEY_STEPS = [
  { title: "Temukan Minat", description: "Kenali tipe minat dan potensi dirimu lewat Career Discovery RIASEC.", icon: Compass },
  { title: "Tentukan Target", description: "Pilih Career Path dan pahami Skill Map yang perlu dikuasai.", icon: MapPinned },
  { title: "Belajar Terstruktur", description: "Ikuti Program Belajar bertahap lengkap dengan materi dan quiz.", icon: BookOpenCheck },
  { title: "Raih Sertifikat", description: "Dapatkan sertifikat PDF yang dapat diverifikasi secara publik.", icon: Award },
  { title: "Siapkan Karier", description: "Optimalkan CV dengan Review CV AI dan lengkapi Profil Peserta.", icon: UserRoundCheck },
];

const FAQ_ITEMS = [
  {
    id: "career-discovery",
    question: "Bagaimana cara kerja Career Discovery dan hubungannya dengan Career Path?",
    answer:
      "Career Discovery berisi tes minat berbasis RIASEC. Hasil tes memetakan tipe minatmu ke Career Path yang paling relevan, lengkap dengan Core Skills dan Support Skills yang perlu dikuasai, serta rekomendasi program belajar untuk mulai mengembangkannya.",
  },
  {
    id: "purchase-vs-subscription",
    question: "Apa perbedaan pembelian program satuan dan langganan?",
    answer:
      "Pembelian program satuan memberikan akses ke satu program yang kamu pilih. Langganan memberikan akses ke seluruh program aktif di katalog selama masa aktif paket. Selama langganan aktif, kamu tidak perlu membeli program satuan.",
  },
  {
    id: "certificate",
    question: "Apa syarat kelulusan dan bagaimana cara klaim sertifikat?",
    answer:
      "Selesaikan seluruh tahap dan materi program, lalu lulus seluruh quiz. Setelah itu kamu dapat mengklaim sertifikat dari My Learning dengan mengisi nama pada sertifikat serta memberikan rating dan ulasan program.",
  },
  {
    id: "certificate-verification",
    question: "Apakah sertifikat BakatKita dapat diverifikasi?",
    answer:
      "Ya. Setiap sertifikat PDF memiliki tautan verifikasi publik sehingga rekruter atau pihak lain dapat memastikan keaslian sertifikat yang kamu miliki.",
  },
  {
    id: "review-cv",
    question: "Bagaimana cara kerja Review CV AI dan paket berlangganannya?",
    answer:
      "Kamu mengunggah CV dan memilih target posisi, lalu AI menganalisis struktur, keterampilan, dan relevansinya untuk menghasilkan skor serta rekomendasi perbaikan. Tersedia paket Starter (2x review, 30 hari), Professional (5x review, 60 hari), dan Ultimate (unlimited, 90 hari) yang terpisah dari langganan Program Belajar.",
  },
  {
    id: "my-learning",
    question: "Di mana saya dapat memantau progres belajar?",
    answer:
      "Seluruh program yang kamu ikuti, progres tahap, materi, quiz, dan sertifikat dapat dipantau melalui My Learning setelah kamu masuk ke akun BakatKita.",
  },
];

function SectionHeading({ badge, title, description }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      {badge && (
        <span className="inline-flex rounded-full bg-sky-100 px-3.5 py-1 text-xs font-bold text-[#105fbe]">
          {badge}
        </span>
      )}
      <h2 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-public-navy sm:text-[2rem]">
        {title}
      </h2>
      {description && <p className="mt-3 text-sm leading-6 text-slate-600 sm:text-base sm:leading-7">{description}</p>}
    </div>
  );
}

function DataNotice({ children }) {
  return (
    <div className="mx-auto mt-8 max-w-2xl rounded-2xl border border-dashed border-sky-200 bg-white px-6 py-6 text-center text-sm leading-6 text-slate-600">
      {children}
    </div>
  );
}

function CardGridSkeleton({ count = 3, height = "h-72" }) {
  return (
    <div className="mt-9 grid gap-5 md:grid-cols-3">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className={`${height} animate-pulse rounded-3xl border border-slate-200 bg-white`} />
      ))}
    </div>
  );
}

function getInitials(label) {
  const words = String(label || "")
    .replace(/[^\p{L}\s]/gu, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return "PB";
  return words
    .slice(0, 2)
    .map((word) => Array.from(word)[0].toUpperCase())
    .join("");
}

/* ---------- SECTION 03: Career Path (data: career_paths + path_skills) ---------- */
async function CareerPathPreview() {
  await connection();
  let careerPaths = [];
  let loadError = false;
  try {
    careerPaths = await listHomepageCareerPaths();
  } catch (error) {
    loadError = true;
    console.error("[home.career-paths] failed", error?.code || error?.name || "Error");
  }

  if (loadError) return <DataNotice>Career Path belum dapat dimuat. Silakan coba beberapa saat lagi.</DataNotice>;
  if (!careerPaths.length) return <DataNotice>Career Path aktif belum tersedia.</DataNotice>;

  return (
    <div className="mt-9 grid gap-5 md:grid-cols-3">
      {careerPaths.map((path, index) => (
        <Reveal key={path.id} delay={index * 0.08} className="h-full">
          <Link
            href={`/career-paths?path=${encodeURIComponent(path.slug)}`}
            className="home-card-lift group flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-[0_8px_24px_rgba(16,43,85,.05)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
          >
            <div className="flex items-center gap-4">
              {path.image && (
                <div className="relative h-20 w-24 shrink-0 overflow-hidden rounded-2xl bg-sky-50">
                  <Image
                    src={path.image}
                    alt={`Ilustrasi Career Path ${path.name}`}
                    fill
                    sizes="96px"
                    className="object-cover object-[50%_25%]"
                  />
                </div>
              )}
              <div className="min-w-0">
                <h3 className="text-lg font-extrabold leading-snug text-public-navy group-hover:text-[#105fbe]">
                  {path.name}
                </h3>
                <p className="mt-1 line-clamp-3 text-xs leading-5 text-slate-600">{path.description}</p>
              </div>
            </div>

            <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[.12em] text-[#105fbe]">Core Skills</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {path.coreSkills.length ? (
                    path.coreSkills.map((skill) => (
                      <li key={skill} className="rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-public-navy">
                        {skill}
                      </li>
                    ))
                  ) : (
                    <li className="text-xs text-slate-500">Belum ada data skill.</li>
                  )}
                </ul>
              </div>
              <div>
                <p className="text-[11px] font-extrabold uppercase tracking-[.12em] text-[#4f46e5]">Support Skills</p>
                <ul className="mt-2 flex flex-wrap gap-1.5">
                  {path.supportSkills.length ? (
                    path.supportSkills.map((skill) => (
                      <li key={skill} className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold text-[#3730a3]">
                        {skill}
                      </li>
                    ))
                  ) : (
                    <li className="text-xs text-slate-500">Belum ada data skill.</li>
                  )}
                </ul>
              </div>
            </div>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}

/* ---------- SECTION 04: Bidang & Program Belajar (data: listPublicLearningPaths) ---------- */
async function LearningPathsGrid() {
  await connection();
  let paths = [];
  let loadError = false;
  try {
    paths = await listPublicLearningPaths();
  } catch (error) {
    loadError = true;
    console.error("[home.learning-paths] failed", error?.code || error?.name || "Error");
  }

  if (loadError) return <DataNotice>Bidang pembelajaran belum dapat dimuat. Silakan coba beberapa saat lagi.</DataNotice>;
  if (!paths.length) return <DataNotice>Bidang pembelajaran belum tersedia.</DataNotice>;

  return (
    <div className="mt-9 grid gap-5 md:grid-cols-3">
      {paths.map((path, index) => {
        const hasRating = path.stats.averageRating !== null && path.stats.averageRating !== undefined;
        const ratingLabel = hasRating
          ? `${Number(path.stats.averageRating).toLocaleString("id-ID", {
            minimumFractionDigits: 1,
            maximumFractionDigits: 1,
          })} (${path.stats.reviewCount.toLocaleString("id-ID")} ulasan)`
          : "Belum ada rating";

        return (
          <Reveal key={path.slug} delay={index * 0.08} className="h-full">
            <Link
              href={`/program-belajar?category=${encodeURIComponent(path.categoryParam)}`}
              className="home-card-lift group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_8px_24px_rgba(16,43,85,.05)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
            >
              <div className="relative aspect-[16/9] w-full overflow-hidden bg-sky-50">
                <Image
                  src={path.avatar}
                  alt={`Ilustrasi bidang ${path.name}`}
                  fill
                  sizes="(max-width: 767px) 100vw, 33vw"
                  className="object-cover transition duration-500 group-hover:scale-[1.03]"
                />
              </div>
              <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-lg font-extrabold text-public-navy group-hover:text-[#105fbe]">{path.name}</h3>
                  <span className="shrink-0 rounded-full bg-[#fff7d9] px-3 py-1 text-[11px] font-bold text-[#765300]">
                    {path.stats.programCount.toLocaleString("id-ID")} Program
                  </span>
                </div>
                <ul className="mt-3 space-y-2 text-xs font-medium text-slate-600 sm:text-sm">
                  <li className="flex items-center gap-2">
                    <Users className="h-4 w-4 shrink-0 text-[#0ea5a4]" aria-hidden="true" />
                    {path.stats.participantCount.toLocaleString("id-ID")} Peserta
                  </li>
                  <li className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 shrink-0 text-[#0ea5a4]" aria-hidden="true" />
                    {path.stats.moduleCount.toLocaleString("id-ID")} Topik · {path.stats.materialCount.toLocaleString("id-ID")} Materi
                  </li>
                  <li className="flex items-center gap-2">
                    <Star className="h-4 w-4 shrink-0 fill-amber-400 text-amber-400" aria-hidden="true" />
                    {ratingLabel}
                  </li>
                </ul>
              </div>
            </Link>
          </Reveal>
        );
      })}
    </div>
  );
}

/* ---------- SECTION 07: Testimoni (data: ulasan klaim sertifikat) ---------- */
async function TestimonialsGrid() {
  await connection();
  let testimonials = [];
  let loadError = false;
  try {
    testimonials = await listHomepageTestimonials(3);
  } catch (error) {
    loadError = true;
    console.error("[home.testimonials] failed", error?.code || error?.name || "Error");
  }

  if (loadError) return <DataNotice>Testimoni peserta belum dapat dimuat. Silakan coba beberapa saat lagi.</DataNotice>;
  if (!testimonials.length) {
    return (
      <DataNotice>
        Belum ada testimoni dari peserta yang telah menyelesaikan program dan mengklaim sertifikat. Testimoni akan tampil
        otomatis setelah ulasan pertama dikirim.
      </DataNotice>
    );
  }

  const gridClass =
    testimonials.length === 1
      ? "mx-auto max-w-xl"
      : testimonials.length === 2
        ? "mx-auto max-w-4xl md:grid-cols-2"
        : "md:grid-cols-3";

  return (
    <div className={`mt-9 grid gap-5 ${gridClass}`}>
      {testimonials.map((item, index) => (
        <Reveal key={item.id} delay={index * 0.08} className="h-full">
          <figure className="home-card-lift flex h-full flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_8px_24px_rgba(16,43,85,.05)]">
            <div className="flex items-center justify-between gap-3">
              <div className="flex gap-0.5" role="img" aria-label={`Rating ${item.rating} dari 5`}>
                {Array.from({ length: 5 }, (_, starIndex) => (
                  <Star
                    key={starIndex}
                    aria-hidden="true"
                    className={`h-4 w-4 ${starIndex < item.rating ? "fill-amber-400 text-amber-400" : "fill-slate-200 text-slate-200"}`}
                  />
                ))}
              </div>
              <Quote className="h-6 w-6 text-sky-200" aria-hidden="true" />
            </div>
            <blockquote className="mt-4 flex-1 text-sm leading-6 text-slate-700 [overflow-wrap:anywhere]">
              “{item.comment}”
            </blockquote>
            <figcaption className="mt-5 flex items-center gap-3 border-t border-slate-100 pt-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#55b9f5] to-[#105fbe] text-sm font-extrabold text-white">
                {getInitials(item.reviewerLabel)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-extrabold text-public-navy">{item.reviewerLabel}</span>
                <span className="block truncate text-xs text-slate-500">{item.programTitle}</span>
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold text-emerald-700">
                <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
                Lulus &amp; Bersertifikat
              </span>
            </figcaption>
          </figure>
        </Reveal>
      ))}
    </div>
  );
}

export default function Home() {
  return (
    <PublicSiteLayout>
      <HomeMotionProvider>
        <main id="top" className="public-page overflow-hidden">
          {/* SECTION 01 — HERO */}
          <section className="relative isolate overflow-hidden bg-gradient-to-br from-[#e6f3ff] via-[#f5faff] to-[#e9f1ff]">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
              <div className="home-bg-glow absolute -left-32 -top-24 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(85,185,245,.32),transparent_68%)]" />
              <div className="home-bg-glow absolute -right-24 bottom-[-6rem] h-[30rem] w-[30rem] rounded-full bg-[radial-gradient(circle,rgba(22,117,232,.20),transparent_70%)] [animation-delay:-6s]" />
              <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white/70 to-transparent" />
            </div>

            <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 pt-12 sm:px-6 sm:pt-14 lg:grid-cols-[1fr_1.15fr] lg:items-end lg:gap-10 lg:px-8 lg:pt-6">
              <div className="relative z-10 max-w-xl lg:self-center lg:py-16">
                <h1 className="text-[2.15rem] font-extrabold leading-[1.1] tracking-[-.035em] text-public-navy sm:text-5xl lg:text-[3.3rem]">
                  Temukan Potensi, Kembangkan Skill, dan{" "}
                  <span className="bg-gradient-to-r from-[#105fbe] to-[#55b9f5] bg-clip-text text-transparent">
                    Raih Karier Impian
                  </span>
                </h1>
                <p className="mt-5 text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                  Platform terpadu dari eksplorasi minat, peta karier, belajar terstruktur, sampai persiapan CV untuk
                  melamar kerja.
                </p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Link href="/career-discovery" className={PRIMARY_CTA}>
                    Mulai Career Discovery
                  </Link>
                  <Link href="/program" className={SECONDARY_CTA}>
                    Jelajahi Program
                  </Link>
                </div>
                <ul className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2.5 text-xs font-semibold text-slate-600">
                  {TRUST_HIGHLIGHTS.map(({ label, icon: Icon }) => (
                    <li key={label} className="inline-flex items-center gap-1.5">
                      <Icon className="h-4 w-4 shrink-0 text-[#105fbe]" aria-hidden="true" />
                      <span>{label}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <HeroVisual />
            </div>
          </section>

          {/* SECTION 02 — EKOSISTEM / SOLUSI */}
          <section id="solusi" className="scroll-mt-24 bg-white py-14 sm:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Reveal>
                <SectionHeading
                  badge="Ekosistem BakatKita"
                  title="Satu Platform untuk Perjalanan Kariermu"
                  description="Fitur yang saling terhubung untuk membantumu mengenali potensi, menentukan arah, mengembangkan kompetensi, dan siap melangkah ke dunia kerja."
                />
              </Reveal>
              <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {ECOSYSTEM_PILLARS.map(({ title, description, href, icon: Icon, tone, iconTone, linkLabel }, index) => (
                  <Reveal key={title} delay={index * 0.07} className="h-full">
                    <Link
                      href={href}
                      className={`home-card-lift group flex h-full flex-col rounded-3xl border border-slate-200 bg-gradient-to-b ${tone} p-5 shadow-[0_8px_24px_rgba(16,43,85,.045)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal sm:p-6`}
                    >
                      <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconTone}`}>
                        <Icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <h3 className="mt-5 text-lg font-extrabold leading-snug text-public-navy">{title}</h3>
                      <p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{description}</p>
                      <span className="mt-4 text-sm font-bold text-[#105fbe] underline-offset-4 group-hover:underline">
                        {linkLabel}
                      </span>
                    </Link>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 03 — PREVIEW CAREER PATH */}
          <section id="career-path" className="scroll-mt-24 bg-gradient-to-b from-[#f3f8ff] to-white py-14 sm:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Reveal>
                <SectionHeading
                  badge="Career Path"
                  title="Jelajahi Career Path Sesuai Minatmu"
                  description="Pahami profesi yang ingin kamu tuju beserta skill inti dan skill pendukung yang perlu dikuasai."
                />
              </Reveal>
              <Suspense fallback={<CardGridSkeleton height="h-64" />}>
                <CareerPathPreview />
              </Suspense>
              <div className="mt-8 flex justify-center">
                <Link href="/career-paths" className={PRIMARY_CTA}>
                  Eksplorasi Career Path
                </Link>
              </div>
            </div>
          </section>

          {/* SECTION 04 — BIDANG & PROGRAM BELAJAR */}
          <section id="bidang" className="scroll-mt-24 bg-white py-14 sm:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Reveal>
                <SectionHeading
                  badge="Pilihan Arah Belajar"
                  title="Pilih Bidang & Program Belajar"
                  description="Tingkatkan kompetensi di bidang yang kamu minati dengan program belajar yang terstruktur dan relevan."
                />
              </Reveal>
              <Suspense fallback={<CardGridSkeleton height="h-80" />}>
                <LearningPathsGrid />
              </Suspense>
              <div className="mt-8 flex justify-center">
                <Link href="/program-belajar" className={SECONDARY_CTA}>
                  Lihat Semua Program
                </Link>
              </div>
            </div>
          </section>

          {/* SECTION 05 — HIGHLIGHT REVIEW CV AI */}
          <section id="review-cv" className="relative isolate scroll-mt-24 overflow-hidden bg-gradient-to-br from-[#eaf4ff] via-[#f4f8ff] to-[#efedff] py-14 sm:py-16">
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
              <div className="home-bg-glow absolute -left-20 top-10 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(85,185,245,.28),transparent_70%)]" />
              <div className="home-bg-glow absolute -right-16 bottom-0 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(117,101,255,.18),transparent_70%)] [animation-delay:-8s]" />
            </div>
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Reveal>
                <SectionHeading
                  badge="Review CV AI"
                  title="Siapkan CV Profesional dengan Bantuan AI"
                  description="Tingkatkan kualitas CV-mu agar lebih menarik di mata rekruter dengan evaluasi berbasis AI yang cepat dan terarah."
                />
              </Reveal>
              <div className="mt-8 grid items-center gap-8 lg:grid-cols-[1fr_1fr] lg:gap-10">
                <Reveal className="relative mx-auto w-full max-w-[34rem]">
                  <Image
                    src="/images/Review_CV_AI/Banner.png"
                    alt="Avatar BakatKita memegang CV yang telah dianalisis AI"
                    width={1536}
                    height={1024}
                    sizes="(max-width: 1023px) 90vw, 42vw"
                    className="home-float-soft h-auto w-full object-contain"
                  />
                </Reveal>
                <Reveal delay={0.1}>
                  <ul className="grid gap-3.5 sm:grid-cols-2">
                    {CV_BENEFITS.map(({ title, description, icon: Icon }) => (
                      <li
                        key={title}
                        className="home-card-lift rounded-2xl border border-white bg-white/85 p-4 shadow-[0_8px_22px_rgba(16,43,85,.06)] backdrop-blur-sm"
                      >
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-[#105fbe]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <h3 className="mt-3 text-sm font-extrabold text-public-navy">{title}</h3>
                        <p className="mt-1 text-xs leading-5 text-slate-600">{description}</p>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex justify-center lg:justify-start">
                    <Link href="/review-cv-ai" className={PRIMARY_CTA}>
                      Pelajari Review CV AI
                    </Link>
                  </div>
                </Reveal>
              </div>
            </div>
          </section>

          {/* SECTION 06 — ALUR PERJALANAN */}
          <section id="perjalanan" className="scroll-mt-24 bg-white py-14 sm:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Reveal>
                <SectionHeading
                  badge="Alur Perjalanan"
                  title="Perjalanan Menuju Karier Impianmu"
                  description="Lima langkah terarah dari mengenali potensi hingga siap melamar kerja."
                />
              </Reveal>
              <div className="relative mt-10">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute left-[10%] right-[10%] top-6 hidden h-0.5 bg-gradient-to-r from-sky-200 via-[#55b9f5] to-indigo-200 lg:block"
                />
                <ol className="relative grid gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-5">
                  {JOURNEY_STEPS.map(({ title, description, icon: Icon }, index) => (
                    <Reveal
                      key={title}
                      as="li"
                      delay={index * 0.08}
                      className={`relative flex flex-col items-center text-center ${index === JOURNEY_STEPS.length - 1 ? "sm:col-span-2 sm:mx-auto sm:w-1/2 lg:col-span-1 lg:w-auto" : ""}`}
                    >
                      <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-[#55b9f5] to-[#105fbe] text-lg font-extrabold text-white shadow-[0_8px_20px_rgba(16,95,190,.28)] ring-4 ring-white">
                        {index + 1}
                      </span>
                      <div className="home-card-lift mt-4 flex w-full flex-1 flex-col items-center rounded-3xl border border-slate-200 bg-gradient-to-b from-[#f5faff] to-white p-5 shadow-[0_8px_22px_rgba(16,43,85,.045)]">
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-100 text-[#105fbe]">
                          <Icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <h3 className="mt-3 text-base font-extrabold text-public-navy">{title}</h3>
                        <p className="mt-1.5 text-xs leading-5 text-slate-600 sm:text-[13px]">{description}</p>
                      </div>
                    </Reveal>
                  ))}
                </ol>
              </div>
            </div>
          </section>

          {/* SECTION 07 — TESTIMONI PESERTA */}
          <section id="testimoni" className="scroll-mt-24 bg-gradient-to-b from-[#f3f8ff] to-white py-14 sm:py-16">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Reveal>
                <SectionHeading
                  badge="Testimoni"
                  title="Apa Kata Peserta BakatKita?"
                  description="Cerita nyata dari peserta yang telah menyelesaikan program dan mengklaim sertifikat terverifikasi."
                />
              </Reveal>
              <Suspense fallback={<CardGridSkeleton height="h-56" />}>
                <TestimonialsGrid />
              </Suspense>
            </div>
          </section>

          {/* SECTION 08 — FAQ */}
          <section id="faq" className="scroll-mt-24 bg-white py-14 sm:py-16">
            <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
              <Reveal>
                <SectionHeading
                  badge="FAQ"
                  title="Pertanyaan yang Sering Diajukan"
                  description="Informasi seputar Career Discovery, Career Path, program belajar, sertifikat, dan Review CV AI."
                />
              </Reveal>
              <HomeFaq items={FAQ_ITEMS} />
            </div>
          </section>

          {/* SECTION 09 — CLOSING CTA */}
          <section id="cta" className="bg-white pb-16 sm:pb-20">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <Reveal>
                <div className="relative isolate overflow-hidden rounded-[2rem] bg-gradient-to-r from-[#0b4f9c] via-[#105fbe] to-[#1675e8] px-6 py-10 text-center text-white shadow-[0_20px_50px_rgba(16,95,190,.28)] sm:px-12 sm:py-14">
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
                    <div className="home-bg-glow absolute -left-16 -top-20 h-72 w-72 rounded-full bg-[radial-gradient(circle,rgba(85,185,245,.45),transparent_70%)]" />
                    <div className="home-bg-glow absolute -bottom-24 -right-10 h-80 w-80 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,.18),transparent_70%)] [animation-delay:-9s]" />
                  </div>
                  <h2 className="mx-auto max-w-3xl text-2xl font-extrabold leading-tight sm:text-4xl">
                    Mulai Bangun Masa Depan Kariermu Bersama BakatKita
                  </h2>
                  <p className="mx-auto mt-4 max-w-2xl text-sm leading-6 text-blue-50 sm:text-base">
                    Kenali potensimu, tentukan jalur karier, tingkatkan skill, dan siapkan CV terbaikmu dalam satu platform.
                  </p>
                  <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
                    <Link
                      href="/career-discovery"
                      className="home-cta-primary inline-flex min-h-12 items-center justify-center rounded-xl bg-white px-6 text-sm font-bold text-[#0b4f9c] shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      Mulai Career Discovery
                    </Link>
                    <Link
                      href="/program"
                      className="home-cta-secondary inline-flex min-h-12 items-center justify-center rounded-xl border border-white/80 bg-white/10 px-6 text-sm font-bold text-white hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                    >
                      Jelajahi Program
                    </Link>
                  </div>
                </div>
              </Reveal>
            </div>
          </section>
        </main>
      </HomeMotionProvider>
    </PublicSiteLayout>
  );
}
