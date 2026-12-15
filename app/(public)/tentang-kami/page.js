import PublicSiteLayout from "@/components/landing-page/public-site-layout";
import AboutUsView from "@/components/landing-page/about-us-view";

export const metadata = {
  title: "Tentang Kami | BakatKita",
  description:
    "Kenali visi, misi, dan ekosistem BakatKita yang menghubungkan pemetaan karier, pembelajaran terstruktur, Review CV AI, dan Mentoring 1-on-1.",
};

export default function TentangKamiPage() {
  return (
    <PublicSiteLayout>
      <AboutUsView />
    </PublicSiteLayout>
  );
}
