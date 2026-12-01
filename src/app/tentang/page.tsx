import type { Metadata } from "next";
import Link from "next/link";
import { ArrowCircleIcon } from "@/components/ArrowCircleIcon";
import { Reveal } from "@/components/Reveal";
import {
  formatAngka,
  formatPersen,
  getMeta,
  getRingkasan,
} from "@/lib/data";
import { REPO_LABEL, REPO_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Tentang Data & Metode",
  description:
    "Sumber data, metode penghitungan NPSN unik, batas data Kemendikdasmen, kelengkapan koordinat, dasar proyek SDG 4, dan kredit aset Aksesara.",
  openGraph: {
    title: "Tentang Data & Metode | Aksesara",
    description:
      "Penjelasan metode penghitungan NPSN unik vs total program, cakupan koordinat, batasan data Kemendikdasmen, dan kredit aset Aksesara.",
    type: "website",
    locale: "id_ID",
  },
};

export default function TentangPage() {
  const ringkasan = getRingkasan();
  const meta = getMeta();

  return (
    <div className="site-container space-y-12 pt-24 pb-4 sm:pt-28 lg:space-y-20">
      {/* Header halaman dalam panel kaca */}
      <header className="glass p-5 sm:p-6 lg:p-9">
        <div className="max-w-3xl">
          <span className="inline-flex items-center rounded-full bg-badge px-3.5 py-1 text-xs font-semibold tracking-widest text-cream uppercase">
            Transparansi &amp; Metodologi
          </span>
          <h1 className="mt-4 text-3xl text-cream sm:text-4xl lg:text-5xl">
            Tentang data dan metode
          </h1>
          <p className="mt-4 max-w-[60ch] text-base text-cream-muted">
            Seluruh angka pada Aksesara dihitung langsung dari data resmi saat
            proses build, tanpa data rekaan. Halaman ini menjelaskan sumber,
            cara hitung, batasan data, dan kredit aset yang digunakan.
          </p>
        </div>
      </header>

      {/* Sumber data + 3 angka kunci dalam 1 panel ringkas (asimetris) */}
      <section
        aria-labelledby="sumber-data"
        className="grid gap-5 lg:grid-cols-12 lg:gap-6"
      >
        <div className="glass p-5 sm:p-6 lg:col-span-7 lg:p-9">
          <h2 id="sumber-data" className="text-2xl text-cream sm:text-3xl">
            Sumber dan waktu pengambilan data
          </h2>
          <p className="mt-4 max-w-[58ch] text-base text-cream-muted">
            Data sekolah, alamat, jenjang, nomor telepon, dan koordinat lokasi
            diambil dari <strong className="text-cream">{meta.sumber}</strong>{" "}
            pada <strong className="text-cream">{meta.waktu_pengambilan}</strong>
            . Seluruh data diproses menjadi berkas statis pada waktu build.
          </p>
          <p className="mt-4 max-w-[58ch] text-base text-cream-muted">
            Dalam rekap wilayah Kemendikdasmen, angka{" "}
            <code className="rounded-md bg-bg-base/75 px-2 py-0.5 text-sm text-cream">
              total_program
            </code>{" "}
            ({formatAngka(ringkasan.total_program)}) adalah jumlah program atau
            layanan jenjang (TKLB + SDLB + SMPLB + SMLB). Karena satu SLB dapat
            menyelenggarakan beberapa jenjang sekaligus, Aksesara menghitung{" "}
            <strong className="text-cream">
              jumlah sekolah berdasarkan NPSN unik
            </strong>{" "}
            ({formatAngka(ringkasan.total_sekolah)} sekolah: terdiri dari{" "}
            {formatAngka(ringkasan.sekolah_negeri)} sekolah negeri dan{" "}
            {formatAngka(ringkasan.sekolah_swasta)} sekolah swasta di{" "}
            {formatAngka(ringkasan.total_provinsi)} provinsi).
          </p>
        </div>

        <dl className="glass flex flex-col justify-between divide-y divide-glass-border p-5 sm:p-6 lg:col-span-5 lg:p-9">
          <div className="pb-5">
            <dt className="text-xs font-semibold tracking-wider text-sand uppercase">
              SLB Tercatat (NPSN Unik)
            </dt>
            <dd className="stat-number mt-2 text-4xl text-cream">
              {formatAngka(ringkasan.total_sekolah)}
            </dd>
          </div>
          <div className="py-5">
            <dt className="text-xs font-semibold tracking-wider text-sand uppercase">
              Total Program Jenjang
            </dt>
            <dd className="stat-number mt-2 text-4xl text-cream">
              {formatAngka(ringkasan.total_program)}
            </dd>
          </div>
          <div className="pt-5">
            <dt className="text-xs font-semibold tracking-wider text-sand uppercase">
              Koordinat Layak Peta
            </dt>
            <dd className="stat-number mt-2 text-4xl text-cream">
              {formatPersen(ringkasan.persen_koordinat)}
            </dd>
          </div>
        </dl>
      </section>

      {/* Batas data dan kelengkapan koordinat */}
      <Reveal>
        <section aria-labelledby="batas-data" className="glass p-5 sm:p-6 lg:p-9">
          <h2 id="batas-data" className="text-2xl text-cream sm:text-3xl">
            Batas data dan kelengkapan koordinat
          </h2>
          <ul className="mt-5 list-disc space-y-3.5 pl-5 text-base text-cream-muted">
            <li>
              <strong className="text-cream">
                Sekolah inklusi reguler tidak termasuk:
              </strong>{" "}
              Himpunan data ini hanya mencakup Sekolah Luar Biasa (SLB) yang
              tercatat di Kemendikdasmen. Wilayah tanpa SLB tercatat belum tentu
              tanpa layanan pendidikan inklusif sama sekali, karena sebagian
              sekolah reguler menerima anak berkebutuhan khusus.
            </li>
            <li>
              <strong className="text-cream">Wilayah Luar Negeri:</strong> Entri
              wilayah &ldquo;Luar Negeri&rdquo; dikeluarkan dari seluruh
              statistik, daftar, dan tampilan agar fokus pada wilayah Indonesia
              ({formatAngka(ringkasan.total_provinsi)} provinsi,{" "}
              {formatAngka(ringkasan.total_kabkota)} kabupaten/kota,{" "}
              {formatAngka(ringkasan.total_kecamatan)} kecamatan).
            </li>
            <li>
              <strong className="text-cream">Koordinat tidak lengkap:</strong>{" "}
              Lokasi titik peta berasal dari data Kemendikdasmen dan hanya
              ditampilkan bila memenuhi syarat valid (tidak kosong, bukan 0, dan
              berada di dalam rentang lintang -11,5 hingga 6,5 serta bujur 94,5
              hingga 141,5). Sebanyak{" "}
              {formatAngka(ringkasan.sekolah_dengan_koordinat)} dari{" "}
              {formatAngka(ringkasan.total_sekolah)} sekolah (
              {formatPersen(ringkasan.persen_koordinat)}) memenuhi kriteria ini.
              Sebanyak {formatAngka(ringkasan.sekolah_tanpa_koordinat)} sekolah
              lainnya tetap tampil di daftar pencarian dan hitungan statistik
              dengan keterangan &ldquo;Lokasi belum tersedia di data&rdquo;.
            </li>
            <li>
              <strong className="text-cream">Privasi nomor telepon:</strong>{" "}
              Hanya nomor telepon tetap sekolah yang ditampilkan. Nomor seluler
              (diawali 08 atau +628) sengaja tidak ditampilkan demi melindungi
              privasi kontak pribadi.
            </li>
            <li>
              <strong className="text-cream">Tanpa peta choropleth:</strong>{" "}
              Belum tersedia berkas batas poligon wilayah (GeoJSON) resmi pada
              tahap ini, sehingga Aksesara tidak membuat peta choropleth maupun
              mengarang batas wilayah.
            </li>
          </ul>
        </section>
      </Reveal>

      {/* Dasar proyek & Kredit (asimetris 5 + 7) */}
      <Reveal>
        <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
          <section
            aria-labelledby="dasar-proyek"
            className="glass flex flex-col justify-between p-5 sm:p-6 lg:col-span-5 lg:p-9"
          >
            <div>
              <span className="inline-flex items-center rounded-full bg-badge px-3 py-1 text-xs font-semibold text-cream uppercase">
                SDG 4
              </span>
              <h2 id="dasar-proyek" className="mt-4 text-2xl text-cream sm:text-3xl">
                Dasar proyek
              </h2>
              <p className="mt-3 text-base text-cream-muted">
                Aksesara dikembangkan dalam rangka mendukung{" "}
                <strong className="text-cream">
                  Tujuan Pembangunan Berkelanjutan 4 (SDG 4: Pendidikan
                  Berkualitas)
                </strong>
                , dengan fokus pada minimnya akses informasi dan ketersediaan
                pendidikan inklusif bagi anak berkebutuhan khusus (ABK) di
                Indonesia.
              </p>
            </div>
          </section>

          <section
            aria-labelledby="kredit-aset"
            className="glass flex flex-col justify-between p-5 sm:p-6 lg:col-span-7 lg:p-9"
          >
            <div>
              <h2 id="kredit-aset" className="text-2xl text-cream sm:text-3xl">
                Kredit dan kode sumber
              </h2>
              <ul className="mt-4 list-disc space-y-2.5 pl-5 text-base text-cream-muted">
                <li>
                  <strong className="text-cream">
                    Data sekolah &amp; wilayah:
                  </strong>{" "}
                  {meta.sumber} ({meta.waktu_pengambilan}).
                </li>
                <li>
                  <strong className="text-cream">Peta dasar:</strong>{" "}
                  OpenStreetMap contributors melalui tile vektor OpenFreeMap dan
                  MapLibre GL JS.
                </li>
                <li>
                  <strong className="text-cream">Tipografi:</strong> Young Serif
                  (judul), Atkinson Hyperlegible Next (teks isi), dan Lexend
                  (mode ramah disleksia) melalui Google Fonts.
                </li>
                <li>
                  <strong className="text-cream">Repositori kode sumber:</strong>{" "}
                  <a
                    href={REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-11 items-center font-semibold text-cream underline underline-offset-4 hover:text-sand"
                  >
                    {REPO_LABEL}
                  </a>
                </li>
              </ul>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/cari" className="btn-primary-pill text-sm">
                <span>Mulai cari SLB</span>
                <ArrowCircleIcon />
              </Link>
              <Link href="/daerah" className="btn-glass-pill text-sm">
                <span>Lihat daerah belum terjangkau</span>
              </Link>
            </div>
          </section>
        </div>
      </Reveal>
    </div>
  );
}
