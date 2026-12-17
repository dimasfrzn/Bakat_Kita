export default function ReviewCvWorkspaceLoading() {
  return (
    <main
      className="mx-auto w-full max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8"
      aria-busy="true"
      aria-label="Memuat workspace Review CV AI"
      role="status"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="h-8 w-64 animate-pulse rounded-lg bg-slate-200" />
        <div className="h-10 w-44 animate-pulse rounded-xl bg-slate-200" />
      </div>
      <div className="grid gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
        <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-white" />
        <div className="h-[480px] animate-pulse rounded-2xl border border-slate-200 bg-white" />
      </div>
    </main>
  );
}
