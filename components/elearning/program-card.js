import Link from "next/link";
import { BookOpen, Star, Users } from "lucide-react";
import { formatProgramPrice } from "@/lib/programs/format-price";
import ProgramImage from "@/components/elearning/program-image";

export default function ProgramCard({ program, layout = "grid" }) {
  const detailHref = `/program-belajar/${encodeURIComponent(program.slug)}`;
  const participantCount = Number(program.stats?.participantCount ?? 0);
  const moduleCount = Number(program.stats?.moduleCount ?? 0);
  const materialCount = Number(program.stats?.materialCount ?? 0);
  const averageRating = program.stats?.averageRating;
  const ratingLabel =
    averageRating === null || averageRating === undefined
      ? "Belum ada rating"
      : Number(averageRating).toLocaleString("id-ID", {
          minimumFractionDigits: 1,
          maximumFractionDigits: 1,
        });
  const isList = layout === "list";

  return (
    <Link
      href={detailHref}
      aria-label={`Lihat Program ${program.name}`}
      className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_24px_rgba(16,43,85,.05)] transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-[0_14px_32px_rgba(16,43,85,.09)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
    >
      <article className={`flex h-full ${isList ? "flex-col sm:flex-row" : "flex-col"}`}>
        <div
          className={`relative overflow-hidden bg-slate-50 ${
            isList ? "aspect-[1.65] sm:aspect-auto sm:w-64 sm:shrink-0" : "aspect-[1.65]"
          }`}
        >
          <ProgramImage
            src={program.image}
            alt={`Ilustrasi ${program.name}`}
            sizes={isList ? "(max-width: 640px) 100vw, 256px" : "(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw"}
          />
          {program.careerPath?.name && (
            <span className="absolute bottom-3 left-3 rounded-full border border-sky-100 bg-white/95 px-3 py-1 text-[11px] font-bold text-public-navy shadow-2xs">
              {program.careerPath.name}
            </span>
          )}
        </div>
        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <div
            aria-label={`Metadata ${program.name}`}
            className="mb-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs leading-4 text-slate-600"
          >
            <div className="flex min-w-0 items-center gap-1.5">
              <Users className="h-3.5 w-3.5 shrink-0 text-[#0ea5a4]" aria-hidden="true" />
              <span>{participantCount.toLocaleString("id-ID")} peserta</span>
            </div>
            <div className="flex min-w-0 items-center gap-1.5">
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-[#105fbe]" aria-hidden="true" />
              <span>
                {moduleCount.toLocaleString("id-ID")} Topik ·{" "}
                {materialCount.toLocaleString("id-ID")} Materi
              </span>
            </div>
            <div className="flex min-w-0 items-center gap-1.5">
              <Star className="h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-500" aria-hidden="true" />
              <span>{ratingLabel}</span>
            </div>
          </div>
          <h3 className="text-base font-bold leading-6 text-public-navy group-hover:text-public-royal">
            {program.name}
          </h3>
          {program.description && (
            <p
              className={`mt-2 text-sm leading-5 text-slate-600 ${
                isList ? "line-clamp-2" : "line-clamp-3 min-h-[4.25rem]"
              }`}
            >
              {program.description}
            </p>
          )}
          <div className="mt-4 flex items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:mt-auto">
            <span className="text-sm font-extrabold text-public-navy">
              {formatProgramPrice(program.priceIdr, program.currency)}
            </span>
            <span className="inline-flex items-center justify-center rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-xs font-bold text-[#005CE6] transition group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-[#00D2FF] group-hover:via-[#0A98FF] group-hover:to-[#005CE6] group-hover:text-white group-hover:shadow-[0_4px_14px_rgba(0,115,255,0.24)]">
              Lihat Program
            </span>
          </div>
        </div>
      </article>
    </Link>
  );
}
