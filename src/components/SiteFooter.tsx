import Image from "next/image";
import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-16 mb-24 w-full max-w-[1200px] px-3 sm:mb-10 sm:px-6">
      <div className="glass px-6 py-9 sm:px-10 sm:py-11">
        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-full bg-[#F4EDE0] px-4 py-2 transition-opacity hover:opacity-95"
              aria-label="Aksesara, pendidikan inklusif untuk semua — beranda"
            >
              <Image
                src="/logo/aksesara-lockup-hd.svg"
                alt="Aksesara, pendidikan inklusif untuk semua"
                width={2232}
                height={680}
                unoptimized
                className="h-9 w-auto"
              />
            </Link>
            <p className="mt-4 max-w-md text-sm text-cream-muted">
              Aksesara membantu orang tua dan guru menemukan Sekolah Luar Biasa
              (SLB) di seluruh Indonesia, memetakan wilayah yang belum tercatat
              memiliki SLB, dan menyediakan alat bantu aksesibilitas.
            </p>
            <p className="mt-4 inline-flex items-center rounded-full border border-glass-border-strong bg-bg-base/55 px-3.5 py-1.5 text-xs text-cream-muted">
              Ilustrasi latar dibuat dengan AI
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
                  Alat Bantu (Papan Bicara)
                </Link>
              </li>
              <li>
                <Link
                  href="/tentang"
                  className="inline-flex min-h-11 items-center text-cream underline-offset-4 hover:text-sand hover:underline"
                >
                  Tentang Data &amp; Metode
                </Link>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h2 className="font-sans text-xs font-bold tracking-widest text-sand uppercase">
              Sumber Data &amp; Kredit
            </h2>
            <ul className="mt-3 space-y-2.5 text-sm text-cream-muted">
              <li>
                <strong className="text-cream">Data:</strong> Referensi Data
                Kemendikdasmen, diambil November 2026. Sekolah inklusi reguler
                tidak termasuk dalam data ini.
              </li>
              <li>
                <strong className="text-cream">Peta &amp; Font:</strong>{" "}
                OpenStreetMap / OpenFreeMap, Google Fonts (Young Serif, Atkinson
                Hyperlegible Next, Lexend).
              </li>
              <li>
                <strong className="text-cream">Kode sumber:</strong>{" "}
                <a
                  href="https://github.com/ferjaarnanda/aksesara"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center text-cream underline underline-offset-4 hover:text-sand"
                >
                  github.com/ferjaarnanda/aksesara
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-glass-border pt-5 text-xs text-cream-muted">
          <p>
            Aksesara &mdash; Mendukung SDG 4 (Pendidikan Berkualitas dan
            Inklusif).
          </p>
          <p>Ilustrasi dibuat dengan AI.</p>
        </div>
      </div>
    </footer>
  );
}
