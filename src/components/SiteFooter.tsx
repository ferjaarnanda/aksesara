import Image from "next/image";
import Link from "next/link";
import { LOGO_VARIAN, REPO_LABEL, REPO_URL } from "@/lib/site";

const FOOTER_COL_1 = [
  { href: "/cari", label: "Cari SLB" },
  { href: "/peta", label: "Peta Sebaran" },
  { href: "/daerah", label: "Daerah Tanpa SLB" },
] as const;

const FOOTER_COL_2 = [
  { href: "/alat", label: "Papan Bicara" },
  { href: "/lapor", label: "Lapor Data" },
  { href: "/tentang", label: "Tentang Data" },
] as const;

export function SiteFooter() {
  return (
    <footer className="glass-footer relative z-10 mt-14 w-full sm:mt-16">
      <div className="site-container pt-7 pb-20 sm:pt-8 sm:pb-16 lg:pb-10">
        <div className="grid gap-6 lg:grid-cols-12 lg:gap-8">
          {/* Kiri: plakat logo dan dua kalimat deskripsi */}
          <div className="lg:col-span-4">
            <Link
              href="/"
              className={
                LOGO_VARIAN === "terang"
                  ? "inline-flex h-12 items-center justify-center transition-opacity hover:opacity-90"
                  : "inline-flex h-12 items-center justify-center rounded-full bg-[#F4EDE0] px-[14px] py-[6px] transition-opacity hover:opacity-95"
              }
              aria-label="Aksesara: kembali ke beranda"
            >
              <Image
                src={
                  LOGO_VARIAN === "terang"
                    ? "/logo/aksesara-lockup-light.svg"
                    : "/logo/aksesara-lockup-hd.svg"
                }
                alt="Aksesara"
                width={2232}
                height={680}
                unoptimized
                className={
                  LOGO_VARIAN === "terang"
                    ? "h-10 w-auto object-contain"
                    : "h-full w-auto object-contain"
                }
              />
            </Link>
            <p className="mt-3 max-w-sm text-sm text-cream-muted">
              Direktori dan peta sebaran Sekolah Luar Biasa (SLB) di Indonesia
              berdasarkan data Kemendikdasmen. Tersedia pula papan bicara bahasa
              Indonesia yang langsung dipakai di peramban.
            </p>
          </div>

          {/* Tengah: dua kolom tautan halaman (3 dan 3) */}
          <div className="lg:col-span-4">
            <h2 className="font-sans text-xs font-bold tracking-widest text-sand uppercase">
              Halaman
            </h2>
            <div className="mt-2 grid grid-cols-2 gap-x-6 text-sm">
              <ul>
                {FOOTER_COL_1.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-11 items-center text-cream underline-offset-4 hover:underline hover:decoration-warm"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <ul>
                {FOOTER_COL_2.map((item) => (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className="inline-flex min-h-11 items-center text-cream underline-offset-4 hover:underline hover:decoration-warm"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Kanan: sumber data dan kredit */}
          <div className="lg:col-span-4 lg:pr-12">
            <h2 className="font-sans text-xs font-bold tracking-widest text-sand uppercase">
              Sumber Data &amp; Kredit
            </h2>
            <ul className="mt-2.5 space-y-1.5 text-xs text-cream-muted">
              <li>
                <strong className="text-cream">Data:</strong> Referensi Data
                Kemendikdasmen, November 2026 (belum mencakup sekolah inklusi
                reguler).
              </li>
              <li>
                <strong className="text-cream">Peta &amp; Font:</strong>{" "}
                OpenStreetMap / OpenFreeMap, Google Fonts (Young Serif, Atkinson
                Hyperlegible Next, Lexend).
              </li>
              <li>
                <strong className="text-cream">Kode sumber:</strong>{" "}
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center text-cream underline decoration-glass-border-strong underline-offset-4 hover:decoration-warm"
                >
                  {REPO_LABEL}
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </footer>
  );
}
