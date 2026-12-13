import Link from "next/link";

export default function ProgramNotFound() {
  return (
    <main className="public-page min-h-[60vh] px-4 py-12 sm:px-6 lg:px-8">
      <section className="mx-auto flex min-h-72 max-w-3xl flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-6 text-center">
        <h1 className="text-2xl font-bold text-public-navy">Program tidak ditemukan</h1>
        <p className="mt-2 max-w-lg text-sm leading-6 text-slate-600">Program ini tidak tersedia atau tidak memenuhi syarat untuk ditampilkan.</p>
        <Link href="/program-belajar" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white hover:bg-[#0b4f9c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-public-royal">Kembali ke katalog</Link>
      </section>
    </main>
  );
}
