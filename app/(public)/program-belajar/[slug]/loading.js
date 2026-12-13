import { LoaderCircle } from "lucide-react";

export default function ProgramBelajarDetailLoading() {
  return (
      <main className="public-page min-h-[60vh]" aria-busy="true">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <section className="flex min-h-80 items-center justify-center rounded-3xl border border-slate-200 bg-white p-8" role="status">
            <LoaderCircle className="h-5 w-5 animate-spin text-public-royal" aria-hidden="true" />
            <span className="ml-3 text-sm text-slate-600">Memuat detail program...</span>
          </section>
        </div>
      </main>
  );
}
