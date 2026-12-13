import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/require-user";
import { buildLoginRedirect } from "@/lib/auth/login-redirect";
import CurriculumLessonView from "@/components/learning/curriculum-lesson-view";
import LearningView from "@/components/learning/learning-view";

export const instant = false;

export default async function LearningPage({ searchParams }) {
  const auth = await requireUser();
  if (!auth.user) redirect(buildLoginRedirect("/learning", await searchParams));
  if (auth.user.role !== "USER") return <main className="bk-page"><div className="bk-container py-12"><section className="bk-surface p-8"><h1 className="text-2xl font-bold text-ink">Halaman peserta</h1><p className="mt-3 text-body">Learning hanya tersedia untuk akun peserta.</p></section></div></main>;

  const params = await searchParams;
  const hasCurriculumContext = ["programSlug", "stageId", "lessonId", "lessonOrder"].some((key) => typeof params?.[key] === "string");
  if (hasCurriculumContext) {
    return <CurriculumLessonView
      userId={auth.user.userId}
      programSlug={params?.programSlug || ""}
      stageId={params?.stageId || ""}
      lessonId={params?.lessonId || ""}
      lessonOrder={params?.lessonOrder || ""}
    />;
  }
  return <LearningView />;
}
