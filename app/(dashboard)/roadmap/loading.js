export default function RoadmapLoading() {
  return <main className="min-h-full bg-slate-50/70" aria-busy="true" aria-label="Memuat Learning Roadmap">
    <div className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8">
      <div className="mb-4 h-5 w-48 animate-pulse rounded bg-slate-200" />
      <section className="grid min-h-44 gap-6 rounded-2xl border border-blue-100 bg-blue-50 p-6 sm:p-8 lg:grid-cols-[minmax(0,1fr)_minmax(280px,.58fr)]" role="status">
        <div className="space-y-3"><div className="h-3 w-36 animate-pulse rounded bg-blue-200" /><div className="h-9 max-w-xl animate-pulse rounded bg-blue-100" /><div className="h-5 max-w-2xl animate-pulse rounded bg-blue-100" /></div>
        <div className="space-y-2 lg:border-l lg:border-blue-200 lg:pl-8"><div className="h-4 w-24 animate-pulse rounded bg-blue-200" /><div className="h-12 animate-pulse rounded-xl bg-white" /></div>
      </section>
      <div className="mt-4 grid grid-cols-2 gap-3 xl:grid-cols-4">{[1, 2, 3, 4].map((item) => <div key={item} className="h-[86px] animate-pulse rounded-2xl border border-slate-200 bg-white" />)}</div>
      <div className="mt-6 grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]"><div className="space-y-3">{[1, 2, 3].map((item) => <div key={item} className="h-20 animate-pulse rounded-2xl border border-slate-200 bg-white" />)}</div><div className="space-y-4"><div className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-white" /><div className="h-36 animate-pulse rounded-2xl border border-slate-200 bg-white" /></div></div>
    </div>
  </main>;
}
