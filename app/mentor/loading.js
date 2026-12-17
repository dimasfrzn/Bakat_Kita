export default function MentorLoading() {
  return (
    <div
      className="space-y-6 p-4 sm:p-6"
      aria-busy="true"
      aria-label="Memuat portal mentor"
      role="status"
    >
      <div className="space-y-2">
        <div className="h-7 w-56 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-4 w-72 max-w-full animate-pulse rounded bg-slate-100" />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-28 animate-pulse rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="h-4 w-28 rounded bg-slate-200" />
            <div className="mt-4 h-7 w-16 rounded bg-slate-100" />
          </div>
        ))}
      </div>

      <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
        {[1, 2, 3, 4].map((row) => (
          <div
            key={row}
            className="h-16 animate-pulse rounded-xl bg-slate-100/80"
          />
        ))}
      </div>
    </div>
  );
}
