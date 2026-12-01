import Image from "next/image";
import Link from "next/link";
import { LOGO_VARIAN, REPO_LABEL, REPO_URL } from "@/lib/site";

export function SiteFooter() {
  return (
    <footer className="glass-footer relative z-10 mt-16 w-full sm:mt-20">
      <div className="site-container pt-10 pb-24 sm:pt-12 sm:pb-16">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link
              href="/"
              className={
                LOGO_VARIAN === "terang"
                  ? "inline-flex h-12 items-center justify-center transition-opacity hover:opacity-90"
                  : "inline-flex h-12 items-center justify-center rounded-full bg-[#F4EDE0] px-[14px] py-[6px] transition-opacity hover:opacity-95"
              }
              aria-label="Aksesara, pendidikan inklusif untuk semua: kembali ke beranda"
            >
              <Image
                src={
                  LOGO_VARIAN === "terang"
                    ? "/logo/aksesara-lockup-light.svg"
                    : "/logo/aksesara-lockup-hd.svg"
                }
                alt="Aksesara, pendidikan inklusif untuk semua"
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
            <p className="mt-4 max-w-md text-sm text-cream-muted">
              Aksesara membantu orang tua dan guru menemukan Sekolah Luar Biasa
              (SLB) di seluruh Indonesia serta memetakan daerah yang belum
              tercatat memiliki SLB. Tersedia pula alat bantu aksesibilitas yang
              langsung dipakai di peramban.
            </p>
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-sans text-xs font-bold tracking-widest text-sand uppercase">
              Halaman
            </h2>
            <ul className="mt-3 space-y-0.5 text-sm">
              <li>
                <Link
                  href="/cari"
                  className="inline-flex min-h-11 items-center text-cream underline-offset-4 hover:text-sand hover:underline"
                >
                  Cari Sekolah (SLB)
                </Link>
              </li>
              <li>
                <Link
                  href="/peta"
                  className="inline-flex min-h-11 items-center text-cream underline-offset-4 hover:text-sand hover:underline"
                >
                  Peta Sebaran SLB
                </Link>
              </li>
              <li>
                <Link
                  href="/daerah"
                  className="inline-flex min-h-11 items-center text-cream underline-offset-4 hover:text-sand hover:underline"
                >
                  Daerah Belum Terjangkau
                </Link>
              </li>
              <li>
                <Link
                  href="/alat"
                  className="inline-flex min-h-11 items-center text-cream underline-offset-4 hover:text-sand hover:underline"
                >
                  Alat Bantu
                </Link>
              </li>
              <li>
                <Link
                  href="/lapor"
                  className="inline-flex min-h-11 items-center text-cream underline-offset-4 hover:text-sand hover:underline"
                >
                  Lapor Data Sekolah
                </Link>
              </li>
              <li>
                <Link
                  href="/tentang"
                  className="inline-flex min-h-11 items-center text-cream underline-offset-4 hover:text-sand hover:underline"
                >
                  Tentang Data
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h2 className="font-sans text-xs font-bold tracking-widest text-sand uppercase">
              Sumber Data &amp; Kredit
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-cream-muted">
              <li>
                <strong className="text-cream">Data:</strong> Referensi Data
                Kemendikdasmen, November 2026 (tidak mencakup sekolah inklusi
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
                  className="inline-flex min-h-11 items-center text-cream underline underline-offset-4 hover:text-sand"
                >
                  {REPO_LABEL}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-glass-border pt-5 text-xs text-cream-muted">
          <p>
            Aksesara: mendukung SDG 4 (Pendidikan Berkualitas dan Inklusif).
          </p>
        </div>
      </div>
    </footer>
  );
}
