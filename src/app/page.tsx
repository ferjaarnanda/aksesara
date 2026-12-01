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
  title: "Beranda: Direktori & Data Akses SLB Indonesia",
  description:
    "Cari Sekolah Luar Biasa (SLB) di seluruh Indonesia berdasarkan nama, NPSN, atau wilayah, serta lihat data kabupaten/kota dan kecamatan tanpa SLB tercatat.",
  openGraph: {
    title: "Aksesara: Direktori & Data Akses SLB Indonesia",
    description:
      "Cari SLB seluruh Indonesia dan telusuri wilayah tanpa SLB tercatat berdasarkan Referensi Data Kemendikdasmen.",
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
            className="hero-enter hero-text-shadow max-w-4xl text-balance text-[clamp(2.75rem,7.5vw,6rem)] leading-[1.05] text-cream"
          >
            Temukan Sekolah Luar Biasa
          </h1>

          <p
            style={{ "--enter-delay": "70ms" } as CSSProperties}
            className="hero-enter hero-text-shadow mt-5 max-w-[54ch] text-base text-cream-muted sm:text-lg"
          >
            Cari SLB berdasarkan nama atau wilayah, dan lihat daerah yang belum
            tercatat memiliki SLB di data Kemendikdasmen.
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
              Cari nama sekolah, NPSN, atau kabupaten/kota
            </label>
            <div className="glass-pill flex flex-col gap-2 rounded-[28px] p-2 sm:flex-row sm:items-center sm:rounded-full">
              <input
                id="beranda-cari"
                name="q"
                type="search"
                placeholder="Cari nama SLB, NPSN, atau kota..."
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

          {/* Satu baris kecil angka dari data + sumber & bulan */}
          <p
            style={{ "--enter-delay": "210ms" } as CSSProperties}
            className="hero-enter hero-text-shadow mt-5 text-sm text-cream-muted"
          >
            Mencakup{" "}
            <strong className="font-semibold text-cream">
              {formatAngka(ringkasan.total_sekolah)} SLB
            </strong>{" "}
            di{" "}
            <strong className="font-semibold text-cream">
              {formatAngka(ringkasan.total_provinsi)} provinsi
            </strong>{" "}
            &middot; {meta.sumber}, {meta.waktu_pengambilan}.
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
                <span className="inline-flex items-center rounded-full bg-badge px-3.5 py-1 text-xs font-semibold tracking-wider text-cream uppercase">
                  Kesenjangan Akses Tercatat
                </span>
                <h2
                  id="judul-belum-terjangkau"
                  className="mt-4 text-3xl text-cream sm:text-4xl"
                >
                  Daerah yang belum terjangkau
                </h2>
                <p className="mt-4 max-w-[58ch] text-base text-cream-muted">
                  Dari {formatAngka(ringkasan.total_kabkota)} kabupaten/kota di
                  Indonesia, masih terdapat{" "}
                  <strong className="text-cream">
                    {formatAngka(ringkasan.kabkota_tanpa_slb)} kabupaten/kota
                  </strong>{" "}
                  dan{" "}
                  <strong className="text-cream">
                    {formatAngka(ringkasan.kecamatan_tanpa_slb)} kecamatan
                  </strong>{" "}
                  ({formatPersen(persenKecamatanTanpaSlb)}) di mana tidak ada
                  SLB yang tercatat di data Kemendikdasmen.
                </p>
                <p className="mt-3 text-sm text-cream-muted">
                  Sumber: {meta.sumber}, diambil {meta.waktu_pengambilan}.
                  Sekolah inklusi reguler tidak termasuk dalam hitungan ini.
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
                <Link href="/daerah" className="btn-primary-pill text-sm">
                  <span>Lihat rincian per provinsi &amp; kecamatan</span>
                  <ArrowCircleIcon />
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
              <p className="text-xs font-bold tracking-[0.2em] text-sand uppercase">
                Jalur Masuk
              </p>
              <h2
                id="judul-jalur-masuk"
                className="mt-2 text-3xl text-cream sm:text-4xl"
              >
                Mulai gunakan Aksesara
              </h2>
            </div>

            <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
              {/* Panel utama lebih lebar */}
              <article className="glass flex flex-col justify-between p-5 sm:p-6 lg:col-span-7 lg:p-9">
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="stat-number text-xl text-sand">01</span>
                    <span className="rounded-full bg-badge px-3 py-1 text-xs font-semibold text-cream">
                      {formatAngka(ringkasan.total_sekolah)} SLB
                    </span>
                  </div>
                  <h3 className="mt-5 text-2xl text-cream sm:text-3xl">
                    Cari Sekolah Luar Biasa
                  </h3>
                  <p className="mt-3 max-w-[52ch] text-base text-cream-muted">
                    Saring {formatAngka(ringkasan.total_sekolah)} SLB di seluruh
                    Indonesia berdasarkan nama, NPSN, provinsi, jenjang (TKLB,
                    SDLB, SMPLB, SMLB), status negeri atau swasta, serta buka
                    rute menuju lokasi.
                  </p>
                </div>

                <div className="mt-8">
                  <Link href="/cari" className="btn-primary-pill text-sm">
                    <span>Buka direktori SLB</span>
                    <ArrowCircleIcon />
                  </Link>
                </div>
              </article>

              {/* Dua panel lebih sempit bertumpuk di sisi kanan */}
              <div className="flex flex-col gap-5 lg:col-span-5 lg:gap-6">
                <article className="glass flex flex-1 flex-col justify-between p-5 sm:p-6 lg:p-8">
                  <div>
                    <span className="stat-number text-lg text-sand">02</span>
                    <h3 className="mt-2 text-2xl text-cream">Alat Bantu</h3>
                    <p className="mt-2 text-sm text-cream-muted">
                      Papan bicara berbahasa Indonesia dengan teks besar dan
                      kontras tinggi, serta pengaturan mode aksesibel di setiap
                      halaman.
                    </p>
                  </div>
                  <div className="mt-5">
                    <Link href="/alat" className="btn-glass-pill text-sm">
                      <span>Buka alat bantu</span>
                      <span aria-hidden="true">&rarr;</span>
                    </Link>
                  </div>
                </article>

                <article className="glass flex flex-1 flex-col justify-between p-5 sm:p-6 lg:p-8">
                  <div>
                    <span className="stat-number text-lg text-sand">03</span>
                    <h3 className="mt-2 text-2xl text-cream">Tentang Data</h3>
                    <p className="mt-2 text-sm text-cream-muted">
                      Penjelasan sumber data Kemendikdasmen, perbedaan jumlah
                      sekolah (NPSN unik) vs total program jenjang, dan batasan
                      koordinat.
                    </p>
                  </div>
                  <div className="mt-5">
                    <Link href="/tentang" className="btn-glass-pill text-sm">
                      <span>Baca metode &amp; batas data</span>
                      <span aria-hidden="true">&rarr;</span>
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
                <span className="inline-flex items-center rounded-full bg-badge px-3.5 py-1 text-xs font-semibold tracking-wider text-cream uppercase">
                  Transparansi Data
                </span>
                <h2
                  id="judul-catatan-data"
                  className="mt-3 text-2xl text-cream sm:text-3xl"
                >
                  Catatan data dan batasannya
                </h2>
                <p className="mt-2 text-sm text-cream-muted">
                  Seluruh statistik dihitung otomatis saat build dari data resmi{" "}
                  {meta.sumber} ({meta.waktu_pengambilan}).
                </p>
              </div>

              <ul className="list-disc space-y-3 pl-5 text-sm text-cream-muted lg:col-span-8">
                <li>
                  <strong className="text-cream">Wilayah cakupan:</strong>{" "}
                  Wilayah Luar Negeri dikeluarkan dari seluruh statistik agar
                  fokus pada {formatAngka(ringkasan.total_provinsi)} provinsi di
                  Indonesia.
                </li>
                <li>
                  <strong className="text-cream">Cara hitung:</strong> Jumlah
                  sekolah ({formatAngka(ringkasan.total_sekolah)}) dihitung dari
                  NPSN unik, bukan jumlah program layanan jenjang (
                  {formatAngka(ringkasan.total_program)} program) karena satu
                  SLB dapat menyelenggarakan beberapa jenjang sekaligus.
                </li>
                <li>
                  <strong className="text-cream">Cakupan layanan:</strong> Data
                  ini hanya memuat SLB yang tercatat di Kemendikdasmen dan belum
                  mencakup sekolah reguler penyelenggara pendidikan inklusif.
                </li>
                <li>
                  <strong className="text-cream">Kelengkapan koordinat:</strong>{" "}
                  Sebanyak {formatAngka(ringkasan.sekolah_dengan_koordinat)}{" "}
                  dari {formatAngka(ringkasan.total_sekolah)} sekolah (
                  {formatPersen(ringkasan.persen_koordinat)}) memiliki koordinat
                  layak untuk peta;{" "}
                  {formatAngka(ringkasan.sekolah_tanpa_koordinat)} sekolah
                  lainnya tetap muncul di daftar dan statistik tanpa titik peta.
                </li>
              </ul>
            </div>
          </section>
        </Reveal>
      </div>
    </div>
  );
}
