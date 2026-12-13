
import { Geist_Mono, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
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
    icon: "/images/branding/bakatkita-favicon-512.png",
    apple: "/images/branding/bakatkita-favicon-512.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="id"
      className={`${jakarta.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
    
