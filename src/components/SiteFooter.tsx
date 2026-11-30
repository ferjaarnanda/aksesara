import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-border bg-surface">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <Link
              href="/"
              className="inline-flex min-h-11 items-center rounded-sm"
              aria-label="Aksesara, pendidikan inklusif untuk semua — beranda"
            >
              <img
                src="/logo/aksesara-lockup-hd-alt.svg"
                alt="Aksesara, pendidikan inklusif untuk semua"
                width={2232}
                height={680}
                className="h-11 w-auto"
              />
            </Link>
            <p className="mt-4 max-w-md text-sm text-ink-muted">
              Aksesara membantu orang tua dan guru menemukan Sekolah Luar Biasa
              (SLB) di seluruh Indonesia, memetakan wilayah yang belum tercatat
              memiliki SLB, dan menyediakan alat bantu aksesibilitas.
            </p>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-sans text-sm font-bold tracking-wide text-ink uppercase">
              Halaman
            </h2>
            <ul className="mt-3 space-y-1 text-sm">
              <li>
                <Link
                  href="/cari"
                  className="inline-flex min-h-11 items-center text-ink underline-offset-4 hover:text-accent hover:underline"
                >
                  Cari Sekolah (SLB)
                </Link>
              </li>
              <li>
                <Link
                  href="/peta"
                  className="inline-flex min-h-11 items-center text-ink underline-offset-4 hover:text-accent hover:underline"
                >
                  Peta Sebaran SLB
                </Link>
              </li>
              <li>
                <Link
                  href="/daerah"
                  className="inline-flex min-h-11 items-center text-ink underline-offset-4 hover:text-accent hover:underline"
                >
                  Daerah Belum Terjangkau
                </Link>
              </li>
              <li>
                <Link
                  href="/alat"
                  className="inline-flex min-h-11 items-center text-ink underline-offset-4 hover:text-accent hover:underline"
                >
                  Alat Bantu (Papan Bicara)
                </Link>
              </li>
              <li>
                <Link
                  href="/tentang"
                  className="inline-flex min-h-11 items-center text-ink underline-offset-4 hover:text-accent hover:underline"
                >
                  Tentang Data &amp; Metode
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h2 className="font-sans text-sm font-bold tracking-wide text-ink uppercase">
              Sumber Data
            </h2>
            <p className="mt-3 text-sm text-ink-muted">
              Referensi Data Kemendikdasmen, diambil November 2026. Data sekolah
              inklusi reguler belum tercakup dalam himpunan data ini.
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-border-soft pt-6 text-xs text-ink-muted">
          <p>
            Aksesara &mdash; Disusun untuk mendukung SDG 4 (Pendidikan
            Berkualitas dan Inklusif).
          </p>
        </div>
      </div>
    </footer>
  );
}
