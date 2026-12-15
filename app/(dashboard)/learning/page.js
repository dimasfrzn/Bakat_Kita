import { cookies } from "next/headers";
import Link from "next/link";
import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import { getPublicProgramBySlug } from "@/lib/programs/catalog-service";
import { getFirstActiveEnrollmentProgram } from "@/lib/programs/progress-service";
import { assertActiveProgramAccess } from "@/lib/subscriptions/subscription-access-service";
import ProgramLessonWorkspace from "@/components/learning/program-lesson-workspace";

export const instant = false;

export default async function LearningPage({ searchParams }) {
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect("/learning", await searchParams));
  if (auth.user.role !== "USER") {
    return (
      <main className="bk-page">
        <div className="bk-container py-12">
          <section className="bk-surface p-8">
            <h1 className="text-2xl font-bold text-ink">Halaman peserta</h1>
            <p className="mt-3 text-body">Learning hanya tersedia untuk akun peserta.</p>
          </section>
        </div>
      </main>
    );
  }

  const params = await searchParams;
  const cookieStore = await cookies();
  const cookieProgram = cookieStore.get("bakat_active_program")?.value || "";
  const requestedProgramSlug =
    (typeof params?.programSlug === "string" && params.programSlug.trim()) ||
    (typeof params?.program === "string" && params.program.trim()) ||
    cookieProgram ||
    "";

  let targetSlug = requestedProgramSlug;
  if (!targetSlug) {
    const firstEnrolled = await getFirstActiveEnrollmentProgram(auth.user.userId);
    if (firstEnrolled) {
      targetSlug = firstEnrolled.programSlug;
    }
  }

  if (!targetSlug) {
    return (
      <main className="min-h-full bg-[#f4f9ff] py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <section className="rounded-3xl border border-sky-200/80 bg-white p-8 text-center shadow-[0_10px_30px_rgba(16,43,85,.06)]">
            <h1 className="text-2xl font-extrabold text-public-navy">
              Belum Ada Program Aktif
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Anda belum terdaftar pada program pembelajaran apa pun. Pilih bidang dan program yang
              sesuai minat Anda untuk mulai belajar di Learning Modul.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/program"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c]"
              >
                Jelajahi Program
              </Link>
              <Link
                href="/dashboard"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-public-navy transition hover:bg-slate-50"
              >
                Kembali ke Dashboard
              </Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  const program = await getPublicProgramBySlug(targetSlug);
  const resolvedProgramId =
    program?.program?.id ?? program?.details?.id ?? program?.id ?? null;
  const access = resolvedProgramId
    ? await assertActiveProgramAccess(auth.user.userId, resolvedProgramId)
    : { allowed: false };

  if (!program || !access.allowed) {
    return (
      <main className="min-h-full bg-[#f4f9ff] py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <section className="rounded-3xl border border-sky-200/80 bg-white p-8 text-center shadow-[0_10px_30px_rgba(16,43,85,.06)]">
            <h1 className="text-2xl font-extrabold text-public-navy">
              Akses Program Tidak Aktif
            </h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              Program ini memerlukan kepemilikan satuan atau paket berlangganan yang masih aktif untuk membuka materi dan quiz.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/program#paket-langganan"
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#105fbe] px-5 text-sm font-bold text-white shadow-sm transition hover:bg-[#0b4f9c]"
              >
                Berlangganan Sekarang
              </Link>
              <Link
                href="/program"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-public-navy transition hover:bg-slate-50"
              >
                Jelajahi Program
              </Link>
            </div>
          </section>
        </div>
      </main>
    );
  }

  return (
    <ProgramLessonWorkspace
      program={program}
      requestedStageId={typeof params?.stageId === "string" ? params.stageId : ""}
      requestedLessonId={typeof params?.lessonId === "string" ? params.lessonId : ""}
      requestedLessonOrder={typeof params?.lessonOrder === "string" ? params.lessonOrder : ""}
      requestedMode={typeof params?.mode === "string" ? params.mode : ""}
    />
  );
}
