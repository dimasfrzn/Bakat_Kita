import { LoaderCircle } from "lucide-react";

export default function SkillAssessmentLoading() {
  return (
    <main className="bk-page flex min-h-[60vh] items-center justify-center px-5 py-12">
      <div className="text-center" role="status">
        <LoaderCircle className="mx-auto h-8 w-8 animate-spin text-brand" aria-hidden="true" />
        <p className="mt-4 font-semibold text-ink">Memuat Career Path dan skill…</p>
        <p className="mt-1 text-sm text-body">Menyiapkan pratinjau Skill Assessment.</p>
      </div>
    </main>
  );
}
