import PublicSiteLayout from "@/components/landing-page/public-site-layout";

export default function CareerDiscoveryLayout({ children }) {
  return <PublicSiteLayout showFooter={false}>{children}</PublicSiteLayout>;
}
