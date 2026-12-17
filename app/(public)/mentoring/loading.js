export default function MentoringLoading() {
  return (
    <main
      className="mx-auto w-full max-w-7xl space-y-8 px-4 py-12 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Memuat halaman mentoring"
      role="status"
    >
      <div className="h-52 animate-pulse rounded-3xl bg-slate-100" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3, 4, 5, 6].map((item) => (
          <div
            key={item}
            className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-white p-6"
          >
            <div className="h-6 w-2/3 rounded bg-slate-200" />
            <div className="mt-3 h-4 w-full rounded bg-slate-100" />
            <div className="mt-2 h-4 w-4/5 rounded bg-slate-100" />
            <div className="mt-8 h-10 w-full rounded-xl bg-slate-100" />
          </div>
        ))}
      </div>
    </main>
  );
}
