import Image from "next/image";
import Link from "next/link";

const categoryLinks = [
  ["Web Development", "web-developer-frontend"],
  ["UI/UX Design", "ui-ux-designer"],
  ["Data Analytics", "data-analyst"],
];

const footerLinkClass = "rounded-sm text-[#334155] transition-colors hover:text-[#102B55] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102B55]";

export default function PublicFooter() {
  return (
    <footer className="public-footer bg-[#F8FAFC] text-[#334155]">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 sm:py-14 lg:grid-cols-[1.3fr_1fr_1fr_1fr] lg:px-8">
        <div>
          <Link href="/" aria-label="BakatKita, halaman utama" className="inline-flex rounded-lg bg-white px-3 py-1.5">
            <Image src="/images/branding/bakatkita-logo-transparent.png" alt="BakatKita — Platform Belajar dan Pengembangan Karier" width={220} height={59} className="h-12 w-auto object-contain" />
          </Link>
          <p className="mt-5 max-w-sm text-sm leading-7 text-[#475569]">Platform belajar untuk mengembangkan keterampilan dan mengeksplorasi bidang karier melalui program yang terstruktur.</p>
        </div>
        <div>
          <h2 className="text-sm font-bold text-[#102B55]">Jelajahi</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li><Link className={footerLinkClass} href="/#top">Beranda</Link></li>
            <li><Link className={footerLinkClass} href="/program-belajar">Semua Program</Link></li>
            <li><Link className={footerLinkClass} href="/#solusi">Tentang BakatKita</Link></li>
            <li><Link className={footerLinkClass} href="/login">Masuk akun</Link></li>
          </ul>
        </div>
        <div>
          <h2 className="text-sm font-bold text-[#102B55]">Bidang pembelajaran</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {categoryLinks.map(([label, category]) => <li key={category}><Link className={footerLinkClass} href={`/program-belajar?category=${category}`}>{label}</Link></li>)}
          </ul>
          <p className="mt-5 max-w-xs text-xs leading-5 text-[#64748B]">Informasi kontak resmi belum tersedia.</p>
        </div>
        <div>
          <h2 className="text-sm font-bold text-[#102B55]">Bantuan</h2>
          <ul className="mt-4 space-y-3 text-sm">
            <li><Link className={footerLinkClass} href="/#faq">FAQ</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-[#CBD5E1]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-[#475569] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>© 2026 BakatKita. Hak cipta dilindungi.</span>
          <span className="text-[#64748B]">Belajar hari ini, melangkah lebih siap.</span>
        </div>
      </div>
    </footer>
  );
}
