import type { Metadata } from "next";
import {
  Atkinson_Hyperlegible_Next,
  Lexend,
  Young_Serif,
} from "next/font/google";
import { AccessibilityPanel } from "@/components/AccessibilityPanel";
import { FixedHeroBackground } from "@/components/FixedHeroBackground";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import "./globals.css";

const youngSerif = Young_Serif({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-young-serif",
  display: "swap",
});

const atkinson = Atkinson_Hyperlegible_Next({
  subsets: ["latin"],
  variable: "--font-atkinson",
  display: "swap",
});

const lexend = Lexend({
  subsets: ["latin"],
  variable: "--font-lexend",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Aksesara: Data dan Direktori SLB Indonesia",
    template: "%s | Aksesara",
  },
  description:
    "Cari Sekolah Luar Biasa (SLB) di Indonesia menurut nama, NPSN, atau wilayah. Lihat daerah tanpa SLB tercatat dan gunakan papan bicara bahasa Indonesia.",
  openGraph: {
    siteName: "Aksesara",
    type: "website",
    locale: "id_ID",
    title: "Aksesara: Data dan Direktori SLB Indonesia",
    description:
      "Cari SLB di seluruh Indonesia, lihat wilayah tanpa SLB tercatat di data Kemendikdasmen, dan gunakan papan bicara langsung di peramban.",
  },
};

const A11Y_INIT_SCRIPT = `(function(){try{var raw=localStorage.getItem("aksesara_a11y");if(!raw)return;var p=JSON.parse(raw);var r=document.documentElement;if(p.text==="large"||p.text==="xlarge"||p.text==="normal")r.setAttribute("data-a11y-text",p.text);if(p.contrast==="high"||p.contrast==="default")r.setAttribute("data-a11y-contrast",p.contrast);if(p.font==="dyslexia"||p.font==="default")r.setAttribute("data-a11y-font",p.font);if(p.spacing==="relaxed"||p.spacing==="default")r.setAttribute("data-a11y-spacing",p.spacing);if(p.motion==="reduce"||p.motion==="default")r.setAttribute("data-a11y-motion",p.motion);}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      suppressHydrationWarning
      className={`${youngSerif.variable} ${atkinson.variable} ${lexend.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: A11Y_INIT_SCRIPT }} />
      </head>
      <body className="relative flex min-h-svh flex-col text-cream">
        <FixedHeroBackground />
        <a href="#konten-utama" className="skip-link">
          Langsung ke konten utama
        </a>
        <SiteHeader />
        <main
          id="konten-utama"
          tabIndex={-1}
          className="relative z-10 flex-1 outline-none"
        >
          {children}
        </main>
        <SiteFooter />
        <AccessibilityPanel />
      </body>
    </html>
  );
}
