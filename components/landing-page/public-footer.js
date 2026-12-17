import Image from "next/image";
import Link from "next/link";
import { Heart } from "lucide-react";

const PRODUCT_LINKS = [
  ["Career Discovery", "/career-discovery"],
  ["Career Path", "/career-paths"],
  ["Skill Assessment", "/skill-assessment"],
  ["Skill Gap", "/skill-gaps"],
  ["Program Pembelajaran", "/program"],
  ["Review CV AI", "/review-cv-ai"],
  ["Mentoring 1-on-1", "/mentoring"],
];

const PAYMENT_LOGOS = [
  { name: "BCA", src: "/images/payment-methods/bca-logo.png" },
  { name: "BNI", src: "/images/payment-methods/bni-logo.png" },
  { name: "BRI", src: "/images/payment-methods/bri-logo.png" },
  { name: "Mandiri", src: "/images/payment-methods/mandiri-logo.png" },
  { name: "QRIS", src: "/images/payment-methods/qris-logo.png" },
  { name: "DANA", src: "/images/payment-methods/dana-logo.png" },
  { name: "GoPay", src: "/images/payment-methods/gopay-logo.jpg" },
  { name: "OVO", src: "/images/payment-methods/ovo-logo.png" },
  { name: "Visa", src: "/images/payment-methods/visa-logo.png" },
  { name: "Mastercard", src: "/images/payment-methods/mastercard-logo.png" },
];

const footerLinkClass =
  "rounded-sm text-[#334155] transition-colors hover:text-[#102B55] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102B55]";

function SocialLinks() {
  return (
    <div className="mt-4 flex items-center gap-2.5" aria-label="Media sosial BakatKita">
      <a
        href="https://www.youtube.com"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="YouTube BakatKita"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-red-600 shadow-xs transition hover:border-red-200 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102B55]"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.6 12 3.6 12 3.6s-7.5 0-9.4.5A3 3 0 0 0 .5 6.2 31.2 31.2 0 0 0 0 12a31.2 31.2 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.5 9.4.5 9.4.5s7.5 0 9.4-.5a3 3 0 0 0 2.1-2.1A31.2 31.2 0 0 0 24 12a31.2 31.2 0 0 0-.5-5.8ZM9.6 15.6V8.4l6.3 3.6-6.3 3.6Z" />
        </svg>
      </a>
      <a
        href="https://www.instagram.com"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Instagram BakatKita"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-pink-600 shadow-xs transition hover:border-pink-200 hover:bg-pink-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102B55]"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="2" aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
        </svg>
      </a>
      <a
        href="https://www.linkedin.com"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="LinkedIn BakatKita"
        className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-[#0A66C2] shadow-xs transition hover:border-sky-200 hover:bg-sky-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#102B55]"
      >
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
        </svg>
      </a>
    </div>
  );
}

export default function PublicFooter() {
  return (
    <footer className="public-footer border-t border-slate-200 bg-[#F8FAFC] text-[#334155]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Link
              href="/"
              aria-label="BakatKita, halaman utama"
              className="inline-flex items-center"
            >
              <Image
                src="/images/branding/BakatKita-logo.png"
                alt="BakatKita — Platform Belajar dan Pengembangan Karier"
                width={240}
                height={80}
                className="h-11 w-auto object-contain"
              />
            </Link>
            <p className="mt-4 text-sm font-bold text-[#102B55]">PT. BakatKita</p>
            <p className="mt-1 max-w-sm text-xs leading-6 text-[#475569]">
              Jl. Menteng Raya No.29 1, RT.1/RW.10, Kb. Sirih, Kec. Menteng, Kota Jakarta Pusat,
              Daerah Khusus Ibukota Jakarta 10340
            </p>
            <SocialLinks />
          </div>

          <div>
            <h2 className="text-sm font-bold text-[#102B55]">Jelajahi</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link className={footerLinkClass} href="/#top">
                  Beranda
                </Link>
              </li>
              <li>
                <Link className={footerLinkClass} href="/program">
                  Program
                </Link>
              </li>
              <li>
                <Link className={footerLinkClass} href="/tentang-kami">
                  Tentang Kami
                </Link>
              </li>
              <li>
                <Link className={footerLinkClass} href="/login">
                  Masuk Akun
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold text-[#102B55]">Produk</h2>
            <ul className="mt-4 space-y-3 text-sm">
              {PRODUCT_LINKS.map(([label, href]) => (
                <li key={href}>
                  <Link className={footerLinkClass} href={href}>
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-bold text-[#102B55]">Bantuan</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <Link className={footerLinkClass} href="/#faq">
                  FAQ
                </Link>
              </li>
              <li>
                <Link className={footerLinkClass} href="/tentang-kami">
                  Tentang BakatKita
                </Link>
              </li>
              <li>
                <Link className={footerLinkClass} href="/career-discovery">
                  Mulai Tes Minat
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-200 pt-6">
          <p className="text-xs font-semibold text-[#475569]">Metode Pembayaran</p>
          <div
            aria-label="Logo metode pembayaran yang didukung"
            className="mt-3 flex flex-wrap items-center gap-2.5"
          >
            {PAYMENT_LOGOS.map((logo) => (
              <div
                key={logo.name}
                className="flex h-9 w-14 items-center justify-center rounded-lg border border-slate-200 bg-white px-2 py-1.5 shadow-2xs"
              >
                <Image
                  src={logo.src}
                  alt={logo.name}
                  width={48}
                  height={24}
                  className="max-h-5 w-auto object-contain mix-blend-multiply"
                />
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-[#CBD5E1]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-4 text-xs text-[#475569] sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <span>Copyright © 2026 Universitas Mercu Buana · v2.1.1</span>
          <span className="inline-flex items-center gap-1.5 text-[#64748B]">
            <Heart className="h-3.5 w-3.5 text-pink-500" aria-hidden="true" />
            <span>Crafted By Team Talentra.</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
