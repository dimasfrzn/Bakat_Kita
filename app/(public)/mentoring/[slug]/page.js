import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import PublicSiteLayout from "@/components/landing-page/public-site-layout";
import MentoringCategoryDetailView from "@/components/mentoring/mentoring-category-detail-view";
import { getSession } from "@/lib/auth/session";
import { isPaymentSimulationEnabled } from "@/lib/payments/payment-security";
import { slugToCategoryCode } from "@/lib/mentoring/mentoring-category-meta";
import {
  getMentoringCategory,
  listVerifiedMentoringMentors,
} from "@/lib/mentoring/mentoring-config-service";

export const metadata = {
  title: "Detail Layanan Mentoring | BakatKita",
  description: "Pilih mentor terverifikasi dan jadwal sesi Mentoring 1-on-1 BakatKita.",
};

async function MentoringCategoryDetailContent({ params }) {
  await connection();
  const { slug } = await params;
  const categoryCode = slugToCategoryCode(slug);
  const category = await getMentoringCategory(categoryCode);
  if (!category || !category.isActive) {
    notFound();
  }

  const [session, mentors] = await Promise.all([
    getSession(),
    listVerifiedMentoringMentors({ categoryCode: category.code }),
  ]);

  return (
    <MentoringCategoryDetailView
      category={category}
      initialMentors={mentors}
      isAuthenticated={Boolean(session)}
      allowLocalSimulation={isPaymentSimulationEnabled()}
    />
  );
}

export default function MentoringCategoryDetailPage({ params }) {
  return (
    <PublicSiteLayout>
      <Suspense
        fallback={
          <div className="min-h-screen bg-[#f4f9ff] py-16 text-center text-sm text-slate-600">
            Memuat detail layanan Mentoring...
          </div>
        }
      >
        <MentoringCategoryDetailContent params={params} />
      </Suspense>
    </PublicSiteLayout>
  );
}
