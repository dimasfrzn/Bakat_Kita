import Image from "next/image";
import Link from "next/link";
import { BookOpen, PlayCircle, Star, Users } from "lucide-react";

function ProgramTopicRow({ program, index }) {
  const programNumber = String(index + 1).padStart(2, "0");
  const detailHref = `/program-belajar/${encodeURIComponent(program.slug)}`;
  const participantCount = Number(program.stats?.participantCount ?? 0);
  const averageRating = program.stats?.averageRating;
  const ratingLabel =
    averageRating === null || averageRating === undefined
      ? "Belum ada rating"
      : Number(averageRating).toLocaleString("id-ID", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        });
  const stages = Array.isArray(program.stages) ? program.stages : [];

  return (
    <section
      aria-labelledby={`program-group-${program.slug}`}
      className="space-y-4"
    >
      {/* Header Kelompok Program */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-1 h-10 w-1.5 shrink-0 rounded-full bg-[#105fbe]"
          />
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <h2
                id={`program-group-${program.slug}`}
                className="text-lg font-extrabold text-public-navy sm:text-xl"
              >
                {program.name}
              </h2>
              <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-0.5 text-xs font-bold text-[#105fbe]">
                Program {programNumber}
              </span>
            </div>
            {program.description && (
              <p className="mt-1 max-w-2xl text-xs leading-5 text-slate-600 sm:text-sm">
                {program.description}
              </p>
            )}
          </div>
        </div>

        <Link
          href={detailHref}
          className="inline-flex min-h-9 shrink-0 items-center justify-center self-start rounded-xl border border-[#105fbe] bg-white px-4 text-xs font-bold text-[#105fbe] transition hover:bg-[#105fbe] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal sm:self-center sm:text-sm"
        >
          Selengkapnya
        </Link>
      </div>

      {/* Deretan Kartu Materi Horizontal dengan Scrollbar Gradasi */}
      {stages.length > 0 ? (
        <div className="bk-gradient-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4">
          {stages.map((stage) => (
            <Link
              key={stage.id}
              href={detailHref}
              className="group flex w-[228px] shrink-0 snap-start flex-col overflow-hidden rounded-2xl border border-sky-200/75 bg-white p-3 shadow-[0_6px_18px_rgba(16,43,85,.04)] transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-[0_10px_24px_rgba(16,43,85,.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal sm:w-[244px]"
            >
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl bg-sky-50">
                <Image
                  src={
                    program.image ||
                    "/images/section-04-elearning/section4_course_html_css.png"
                  }
                  alt={`${stage.title} — ${program.name}`}
                  fill
                  sizes="250px"
                  className="object-cover transition duration-300 group-hover:scale-[1.03]"
                />
              </div>

              <div className="mt-3 flex flex-1 flex-col">
                <h3 className="line-clamp-2 min-h-[2.5rem] text-sm font-bold leading-5 text-public-navy group-hover:text-public-royal">
                  {stage.title}
                </h3>

                <div className="mt-2.5 space-y-1.5 border-t border-slate-100 pt-2.5 text-xs text-slate-600">
                  <div className="flex items-center gap-1.5">
                    <PlayCircle className="h-3.5 w-3.5 shrink-0 text-[#105fbe]" aria-hidden="true" />
                    <span>{stage.lessonCount} materi</span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                      <span>{participantCount.toLocaleString("id-ID")} peserta</span>
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-public-navy">
                      <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-500" aria-hidden="true" />
                      <span>{ratingLabel}</span>
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 text-sm text-slate-600">
          <BookOpen className="mr-2 inline h-4 w-4 text-public-royal" aria-hidden="true" />
          Topik materi untuk program ini sedang disiapkan.
        </div>
      )}
    </section>
  );
}

export default function CategoryProgramShelf({ programs = [] }) {
  if (!programs.length) {
    return (
      <section className="rounded-3xl border border-slate-200 bg-white p-8 text-center">
        <h2 className="text-lg font-bold text-public-navy">
          Belum ada program tersedia pada bidang ini
        </h2>
        <p className="mt-2 text-sm text-slate-600">
          Silakan pilih bidang pembelajaran lainnya dari halaman Program.
        </p>
        <Link
          href="/program#pilih-bidang"
          className="mt-4 inline-flex min-h-10 items-center justify-center rounded-xl bg-[#105fbe] px-4 text-sm font-bold text-white hover:bg-[#0b4f9c]"
        >
          Kembali ke Pilihan Bidang
        </Link>
      </section>
    );
  }

  return (
    <div className="space-y-10">
      {programs.map((program, index) => (
        <ProgramTopicRow key={program.id} program={program} index={index} />
      ))}
    </div>
  );
}
