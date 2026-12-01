import type { Metadata } from "next";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ArrowCircleIcon } from "@/components/ArrowCircleIcon";
import { Reveal } from "@/components/Reveal";
import {
  formatAngka,
  formatPersen,
  getMeta,
  getRingkasan,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Beranda: Direktori SLB Indonesia",
  description:
    "Cari Sekolah Luar Biasa (SLB) di Indonesia menurut nama, NPSN, atau wilayah. Lihat juga kabupaten/kota dan kecamatan tanpa SLB tercatat.",
  openGraph: {
    title: "Aksesara: Direktori SLB Indonesia",
    description:
      "Cari SLB di Indonesia dan lihat wilayah tanpa SLB tercatat menurut Referensi Data Kemendikdasmen.",
    type: "website",
    locale: "id_ID",
  },
};

export default function BerandaPage() {
  const ringkasan = getRingkasan();
  const meta = getMeta();

  const persenKecamatanTanpaSlb =
    ringkasan.total_kecamatan > 0
      ? Math.round(
          (ringkasan.kecamatan_tanpa_slb / ringkasan.total_kecamatan) * 1000
        ) / 10
      : 0;

  return (
    <div className="site-container">
      {/* Hero penuh 100svh: blok teks di sepertiga bawah agar wajah di foto terlihat jelas di atasnya */}
      <section className="flex min-h-svh flex-col items-center justify-end pt-24 pb-[12svh] text-center">
        <div className="flex w-full max-w-4xl flex-col items-center">
          <h1
            style={{ "--enter-delay": "0ms" } as CSSProperties}
            className="hero-enter hero-text-shadow max-w-3xl text-balance text-[clamp(2.25rem,5vw,4.25rem)] leading-[1.08] text-cream"
          >
            Temukan Sekolah Luar Biasa di daerah Anda
          </h1>

          <p
            style={{ "--enter-delay": "70ms" } as CSSProperties}
            className="hero-enter hero-text-shadow mt-5 max-w-[54ch] text-base text-cream-muted sm:text-lg"
          >
            Ada {formatAngka(ringkasan.total_sekolah)} SLB tercatat di seluruh
            Indonesia. Cari yang ada di daerah Anda, atau lihat daerah yang
            belum tercatat punya satu pun.
          </p>

          {/* Kotak cari pill kaca lebar dengan tombol pill krem */}
          <form
            action="/cari"
            method="get"
            role="search"
            aria-label="Cari sekolah luar biasa"
            style={{ "--enter-delay": "140ms" } as CSSProperties}
            className="hero-enter mt-7 w-full max-w-2xl"
          >
            <label htmlFor="beranda-cari" className="sr-only">
              Nama sekolah, NPSN, atau kabupaten/kota
            </label>
            <div className="glass-pill flex flex-col gap-2 rounded-[28px] p-2 sm:flex-row sm:items-center sm:rounded-full">
              <input
                id="beranda-cari"
                name="q"
                type="search"
                placeholder="Nama sekolah, NPSN, atau kabupaten/kota"
                className="min-h-12 w-full flex-1 rounded-full bg-transparent px-4 py-2.5 text-base text-cream placeholder:text-cream/75 focus:outline-none sm:px-5"
              />
              <button
                type="submit"
                className="btn-primary-pill w-full shrink-0 justify-between text-sm sm:w-auto sm:justify-center sm:text-base"
              >
                <span>Cari SLB</span>
                <ArrowCircleIcon />
              </button>
            </div>
          </form>

          {/* Baris sumber data singkat */}
          <p
            style={{ "--enter-delay": "210ms" } as CSSProperties}
            className="hero-enter hero-text-shadow mt-5 text-sm text-cream-muted"
          >
            Sumber: {meta.sumber}, {meta.waktu_pengambilan}.
          </p>
        </div>
      </section>

      {/* Konten bawah hero: bergerak di atas background tetap */}
      <div className="space-y-12 pb-4 lg:space-y-20">
        {/* Seksi Daerah yang belum terjangkau: panel lebar + panel sempit */}
        <Reveal>
          <section
            aria-labelledby="judul-belum-terjangkau"
            className="grid gap-5 lg:grid-cols-12 lg:gap-6"
          >
            {/* Panel kaca lebar: narasi + angka besar */}
            <div className="glass flex flex-col justify-between p-5 sm:p-6 lg:col-span-7 lg:p-9">
              <div>
                <h2
                  id="judul-belum-terjangkau"
                  className="text-3xl text-cream sm:text-4xl"
                >
                  Daerah yang belum tercatat punya SLB
                </h2>
                <p className="mt-4 max-w-[58ch] text-base text-cream-muted">
                  Dari {formatAngka(ringkasan.total_kabkota)} kabupaten/kota di
                  Indonesia, ada{" "}
                  <strong className="text-cream">
                    {formatAngka(ringkasan.kabkota_tanpa_slb)} kabupaten/kota
                  </strong>{" "}
                  dan{" "}
                  <strong className="text-cream">
                    {formatAngka(ringkasan.kecamatan_tanpa_slb)} kecamatan
                  </strong>{" "}
                  ({formatPersen(persenKecamatanTanpaSlb)}) yang tidak tercatat
                  memiliki SLB di data Kemendikdasmen.
                </p>
                <p className="mt-3 text-sm text-cream-muted">
                  Data diambil {meta.waktu_pengambilan}. Sekolah reguler yang
                  menerima siswa berkebutuhan khusus belum masuk dalam hitungan
                  ini.
                </p>
              </div>

              <dl className="mt-8 grid grid-cols-1 gap-5 border-t border-glass-border pt-6 sm:grid-cols-3">
                <div className="border-l-2 border-warm pl-4">
                  <dt className="text-xs font-semibold tracking-wide text-cream-muted uppercase">
                    SLB Tercatat
                  </dt>
                  <dd className="stat-number mt-1.5 text-3xl text-cream sm:text-4xl">
                    {formatAngka(ringkasan.total_sekolah)}
                  </dd>
                  <dd className="mt-1 text-xs text-cream-muted">
                    {formatAngka(ringkasan.sekolah_negeri)} negeri,{" "}
                    {formatAngka(ringkasan.sekolah_swasta)} swasta
                  </dd>
                </div>

                <div className="border-l-2 border-warm pl-4">
                  <dt className="text-xs font-semibold tracking-wide text-cream-muted uppercase">
                    Kab/Kota Tanpa SLB Tercatat
                  </dt>
                  <dd className="stat-number mt-1.5 text-3xl text-cream sm:text-4xl">
                    {formatAngka(ringkasan.kabkota_tanpa_slb)}
                  </dd>
                  <dd className="mt-1 text-xs text-cream-muted">
                    dari {formatAngka(ringkasan.total_kabkota)} kab/kota
                  </dd>
                </div>

                <div className="border-l-2 border-warm pl-4">
                  <dt className="text-xs font-semibold tracking-wide text-cream-muted uppercase">
                    Kecamatan Tanpa SLB Tercatat
                  </dt>
                  <dd className="stat-number mt-1.5 text-3xl text-cream sm:text-4xl">
                    {formatAngka(ringkasan.kecamatan_tanpa_slb)}
                  </dd>
                  <dd className="mt-1 text-xs text-cream-muted">
                    dari {formatAngka(ringkasan.total_kecamatan)} kecamatan
                  </dd>
                </div>
              </dl>

              <div className="mt-8">
                <Link
                  href="/daerah"
                  className="btn-glass-pill text-sm"
                >
                  Lihat rincian per provinsi dan kecamatan
                </Link>
              </div>
            </div>

            {/* Panel kaca lebih sempit: daftar singkat provinsi */}
            <div className="glass flex flex-col justify-between p-5 sm:p-6 lg:col-span-5 lg:p-9">
              <div>
                <h3 className="font-sans text-base font-bold text-cream">
                  Provinsi dengan kab/kota tanpa SLB tercatat (
                  {formatAngka(
                    ringkasan.provinsi_dengan_kabkota_tanpa_slb.length
                  )}{" "}
                  provinsi)
                </h3>
                <p className="mt-1.5 text-xs text-cream-muted">
                  Diurutkan dari jumlah kabupaten/kota tanpa SLB tercatat
                  terbanyak.
                </p>

                <ul className="mt-5 divide-y divide-glass-border border-y border-glass-border">
                  {ringkasan.provinsi_dengan_kabkota_tanpa_slb
                    .slice(0, 6)
                    .map((prov) => (
                      <li
                        key={prov.kode}
                        className="flex flex-wrap items-baseline justify-between gap-2 py-3 text-sm"
                      >
                        <span className="font-medium text-cream">
                          {prov.provinsi}
                        </span>
                        <span className="text-cream-muted">
                          <strong className="text-cream">
                            {formatAngka(prov.kabkota_tanpa_slb)}
                          </strong>{" "}
                          / {formatAngka(prov.total_kabkota)} kab/kota
                        </span>
                      </li>
                    ))}
                </ul>
              </div>

              {ringkasan.provinsi_dengan_kabkota_tanpa_slb.length > 6 && (
                <div className="mt-5">
                  <Link href="/daerah" className="btn-glass-pill w-full text-sm">
                    <span>
                      Lihat semua{" "}
                      {formatAngka(
                        ringkasan.provinsi_dengan_kabkota_tanpa_slb.length
                      )}{" "}
                      provinsi
                    </span>
                  </Link>
                </div>
              )}
            </div>
          </section>
        </Reveal>

        {/* Tiga jalur masuk: tata letak bervariasi (1 panel lebar + 2 panel lebih sempit) */}
        <Reveal>
          <section aria-labelledby="judul-jalur-masuk">
            <div className="mb-6 text-left">
              <h2
                id="judul-jalur-masuk"
                className="text-3xl text-cream sm:text-4xl"
              >
                Yang bisa dilakukan di sini
              </h2>
            </div>

            <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
              {/* Panel utama lebih lebar */}
              <article className="glass flex flex-col justify-between p-5 sm:p-6 lg:col-span-7 lg:p-9">
                <div>
                  <p className="text-sm text-cream-muted">
                    {formatAngka(ringkasan.total_sekolah)} SLB tercatat
                  </p>
                  <h3 className="mt-2 text-2xl text-cream sm:text-3xl">
                    Cari Sekolah Luar Biasa
                  </h3>
                  <p className="mt-3 max-w-[52ch] text-base text-cream-muted">
                    Saring SLB menurut nama, NPSN, provinsi, kabupaten/kota,
                    kecamatan, jenjang (TKLB, SDLB, SMPLB, SMLB), dan status
                    negeri atau swasta.
                  </p>
                </div>

                <div className="mt-8">
                  <Link href="/cari" className="btn-glass-pill text-sm">
                    Buka direktori SLB
                  </Link>
                </div>
              </article>

              {/* Dua panel lebih sempit bertumpuk di sisi kanan */}
              <div className="flex flex-col gap-5 lg:col-span-5 lg:gap-6">
                <article className="glass flex flex-1 flex-col justify-between p-5 sm:p-6 lg:p-8">
                  <div>
                    <h3 className="text-2xl text-cream">Papan Bicara</h3>
                    <p className="mt-2 text-sm text-cream-muted">
                      Kumpulan kalimat singkat bahasa Indonesia yang langsung
                      diucapkan peramban, plus kotak ketik bebas.
                    </p>
                  </div>
                  <div className="mt-5">
                    <Link
                      href="/alat"
                      className="inline-flex min-h-11 items-center text-sm font-semibold text-cream underline decoration-glass-border-strong underline-offset-4 transition-colors hover:decoration-warm"
                    >
                      Buka papan bicara
                    </Link>
                  </div>
                </article>

                <article className="glass flex flex-1 flex-col justify-between p-5 sm:p-6 lg:p-8">
                  <div>
                    <h3 className="text-2xl text-cream">Tentang Data</h3>
                    <p className="mt-2 text-sm text-cream-muted">
                      Asal data Kemendikdasmen, beda jumlah sekolah dan jumlah
                      program jenjang, serta batas kelengkapan koordinat.
                    </p>
                  </div>
                  <div className="mt-5">
                    <Link
                      href="/tentang"
                      className="inline-flex min-h-11 items-center text-sm font-semibold text-cream underline decoration-glass-border-strong underline-offset-4 transition-colors hover:decoration-warm"
                    >
                      Baca catatan data
                    </Link>
                  </div>
                </article>
              </div>
            </div>
          </section>
        </Reveal>

        {/* Catatan batas data */}
        <Reveal>
          <section aria-labelledby="judul-catatan-data" className="glass p-5 sm:p-6 lg:p-9">
            <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
              <div className="lg:col-span-4">
                <h2
                  id="judul-catatan-data"
                  className="text-2xl text-cream sm:text-3xl"
                >
                  Batas data yang perlu diketahui
                </h2>
                <p className="mt-2 text-sm text-cream-muted">
                  Angka di halaman ini dihitung otomatis dari {meta.sumber} (
                  {meta.waktu_pengambilan}).
                </p>
              </div>

              <ul className="list-disc space-y-3 pl-5 text-sm text-cream-muted lg:col-span-8">
                <li>
                  <strong className="text-cream">Hanya wilayah Indonesia:</strong>{" "}
                  Data Luar Negeri tidak dihitung agar fokus pada{" "}
                  {formatAngka(ringkasan.total_provinsi)} provinsi di Indonesia.
                </li>
                <li>
                  <strong className="text-cream">NPSN unik, bukan program:</strong>{" "}
                  Jumlah sekolah ({formatAngka(ringkasan.total_sekolah)})
                  dihitung dari NPSN unik. Satu SLB bisa membuka beberapa
                  jenjang sekaligus sehingga total program mencapai{" "}
                  {formatAngka(ringkasan.total_program)}.
                </li>
                <li>
                  <strong className="text-cream">
                    Belum mencakup sekolah inklusi reguler:
                  </strong>{" "}
                  Data ini hanya memuat SLB tercatat, bukan sekolah reguler yang
                  menerima siswa berkebutuhan khusus.
                </li>
                <li>
                  <strong className="text-cream">Koordinat belum lengkap:</strong>{" "}
                  Hanya {formatAngka(ringkasan.sekolah_dengan_koordinat)} dari{" "}
                  {formatAngka(ringkasan.total_sekolah)} sekolah (
                  {formatPersen(ringkasan.persen_koordinat)}) yang punya
                  koordinat valid untuk peta. Sebanyak{" "}
                  {formatAngka(ringkasan.sekolah_tanpa_koordinat)} sekolah
                  lainnya tetap ada di daftar pencarian.
                </li>
              </ul>
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
