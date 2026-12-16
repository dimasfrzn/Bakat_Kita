import { Suspense } from "react";
import { connection } from "next/server";
import PublicSiteLayout from "@/components/landing-page/public-site-layout";
import MentoringCatalogView from "@/components/mentoring/mentoring-catalog-view";
import { getSession } from "@/lib/auth/session";
import {
  listMentoringCategories,
  listVerifiedMentoringMentors,
} from "@/lib/mentoring/mentoring-config-service";

export const metadata = {
  title: "Mentoring 1-on-1 | BakatKita",
  description: "Konsultasi dan bimbingan privat bersama mentor praktisi BakatKita.",
};

async function MentoringCatalogContent() {
  await connection();
  const [session, categories, mentors] = await Promise.all([
    getSession(),
    listMentoringCategories({ activeOnly: true }),
    listVerifiedMentoringMentors(),
  ]);

  return (
    <MentoringCatalogView
      initialCategories={categories}
      mentorCount={mentors.length}
      isAuthenticated={Boolean(session)}
    />
  );
}

export default function MentoringCatalogPage() {
  return (
    <PublicSiteLayout>
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#f4f9ff] py-16 text-center text-sm text-slate-600">
            Memuat halaman Mentoring...
          </div>
        }
      >
        <MentoringCatalogContent />
      </Suspense>
    </PublicSiteLayout>
  );
}
