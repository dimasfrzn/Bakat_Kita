import Link from "next/link";
import { formatProgramPrice } from "@/lib/programs/format-price";
import ProgramRating from "@/components/elearning/program-rating";
import ProgramImage from "@/components/elearning/program-image";

export default function ProgramCard({ program }) {
  const detailHref = `/program-belajar/${encodeURIComponent(program.slug)}`;

  return <Link
    href={detailHref}
    aria-label={`Lihat Program ${program.name}`}
    className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_8px_24px_rgba(16,43,85,.05)] transition hover:-translate-y-0.5 hover:border-sky-200 hover:shadow-[0_14px_32px_rgba(16,43,85,.09)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal"
  >
    <article className="flex h-full flex-col">
      <div className="relative aspect-[1.65] overflow-hidden bg-slate-50">
        {program.image && <ProgramImage src={program.image} alt={`Ilustrasi ${program.name}`} sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 25vw" />}
        {program.careerPath?.name && <span className="absolute bottom-3 left-3 rounded-full border border-sky-100 bg-white px-3 py-1.5 text-[11px] font-bold text-public-navy">{program.careerPath.name}</span>}
      </div>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="text-base font-bold leading-6 text-public-navy group-hover:text-public-royal">{program.name}</h3>
        {program.description && <p className="mt-2 line-clamp-3 min-h-[4.25rem] text-sm leading-5 text-slate-600">{program.description}</p>}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
          <ProgramRating averageRating={program.stats?.averageRating} reviewCount={program.stats?.reviewCount ?? 0} compact />
          <span>{program.stats?.reviewCount ?? 0} ulasan</span>
          <span>{program.stats?.participantCount ?? 0} peserta</span>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-slate-100 pt-4 mt-4">
          <span className="text-sm font-extrabold text-public-navy">{formatProgramPrice(program.priceIdr, program.currency)}</span>
          <span className="text-sm font-bold text-public-royal">Lihat Program</span>
        </div>
      </div>
    </article>
  </Link>;
}
