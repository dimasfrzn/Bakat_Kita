
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  style: ["normal", "italic"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "BakatKita",
  description:
    "Kenali potensimu, kembangkan skillmu, dan raih kariermu bersama BakatKita.",
  icons: {
    icon: [{ url: "/images/branding/favicon.png?v=2", type: "image/png", sizes: "512x512" }],
    shortcut: [{ url: "/images/branding/favicon.png?v=2", type: "image/png" }],
    apple: [{ url: "/images/branding/favicon.png?v=2", type: "image/png", sizes: "512x512" }],
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      data-scroll-behavior="smooth"
      className={`${jakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
    
