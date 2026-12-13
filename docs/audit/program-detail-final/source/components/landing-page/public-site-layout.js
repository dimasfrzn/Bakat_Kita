import LandingHeader from "@/components/landing-page/landing-header";
import PublicFooter from "@/components/landing-page/public-footer";

export default function PublicSiteLayout({ children }) {
  return (
    <div className="public-site">
      <LandingHeader />
      {children}
      <PublicFooter />
    </div>
  );
}
