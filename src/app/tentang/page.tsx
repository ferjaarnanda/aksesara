import type { Metadata } from "next";
import Link from "next/link";
import {
  formatAngka,
  formatPersen,
  getMeta,
  getRingkasan,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Tentang Data & Metode",
  description:
    "Sumber data, metode penghitungan NPSN unik, batas data Kemendikdasmen, kelengkapan koordinat, dasar proyek SDG 4, dan kredit aset Aksesara.",
};

export default function TentangPage() {
  const ringkasan = getRingkasan();
  const meta = getMeta();

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="border-b border-border pb-8">
        <p className="text-xs font-bold tracking-widest text-accent uppercase">
          Transparansi &amp; Metodologi
        </p>
        <h1 className="mt-2 text-3xl text-ink sm:text-4xl">
          Tentang data dan metode
        </h1>
        <p className="mt-4 text-base text-ink-muted">
          Seluruh angka pada Aksesara dihitung langsung dari data resmi saat
          proses build, tanpa data rekaan. Halaman ini menjelaskan sumber, cara
          hitung, batasan data, dan kredit aset yang digunakan.
        </p>
      </header>

      <div className="divide-y divide-border">
        {/* Sumber data */}
        <section aria-labelledby="sumber-data" className="py-8">
          <h2 id="sumber-data" className="text-2xl text-ink">
            Sumber dan waktu pengambilan data
          </h2>
          <p className="mt-3 text-base text-ink-muted">
            Data sekolah, alamat, jenjang, nomor telepon, dan koordinat lokasi
            diambil dari <strong className="text-ink">{meta.sumber}</strong>{" "}
            pada <strong className="text-ink">{meta.waktu_pengambilan}</strong>.
            Seluruh data diproses menjadi berkas statis pada waktu build.
          </p>
          <dl className="mt-5 grid grid-cols-1 gap-4 border border-border bg-surface p-5 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-semibold text-ink-muted uppercase">
                SLB Tercatat (NPSN Unik)
              </dt>
              <dd className="mt-1 font-serif text-2xl text-ink">
                {formatAngka(ringkasan.total_sekolah)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-ink-muted uppercase">
                Total Program Jenjang
              </dt>
              <dd className="mt-1 font-serif text-2xl text-ink">
                {formatAngka(ringkasan.total_program)}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-ink-muted uppercase">
                Koordinat Layak Peta
              </dt>
              <dd className="mt-1 font-serif text-2xl text-ink">
                {formatPersen(ringkasan.persen_koordinat)}
              </dd>
            </div>
          </dl>
        </section>

        {/* Cara hitung */}
        <section aria-labelledby="cara-hitung" className="py-8">
          <h2 id="cara-hitung" className="text-2xl text-ink">
            Cara hitung: NPSN unik vs total program
          </h2>
          <p className="mt-3 text-base text-ink-muted">
            Dalam rekap wilayah Kemendikdasmen, angka{" "}
            <code className="rounded-sm bg-surface-muted px-1.5 py-0.5 text-sm text-ink">
              total_program
            </code>{" "}
            ({formatAngka(ringkasan.total_program)}) adalah jumlah program atau
            layanan jenjang (TKLB + SDLB + SMPLB + SMLB). Satu SLB dapat
            menyelenggarakan hingga empat jenjang sekaligus.
          </p>
          <p className="mt-3 text-base text-ink-muted">
            Karena itu, Aksesara menghitung{" "}
            <strong className="text-ink">
              jumlah sekolah berdasarkan NPSN unik
            </strong>{" "}
            ({formatAngka(ringkasan.total_sekolah)} sekolah: terdiri dari{" "}
            {formatAngka(ringkasan.sekolah_negeri)} sekolah negeri dan{" "}
            {formatAngka(ringkasan.sekolah_swasta)} sekolah swasta di{" "}
            {formatAngka(ringkasan.total_provinsi)} provinsi).
          </p>
        </section>

        {/* Batas data & koordinat */}
        <section aria-labelledby="batas-data" className="py-8">
          <h2 id="batas-data" className="text-2xl text-ink">
            Batas data dan kelengkapan koordinat
          </h2>
          <ul className="mt-3 list-disc space-y-3 pl-5 text-base text-ink-muted">
            <li>
              <strong className="text-ink">
                Sekolah inklusi reguler tidak termasuk:
              </strong>{" "}
              Himpunan data ini hanya mencakup Sekolah Luar Biasa (SLB) yang
              tercatat di Kemendikdasmen. Wilayah tanpa SLB tercatat belum tentu
              tanpa layanan pendidikan inklusif sama sekali, karena sebagian
              sekolah reguler menerima anak berkebutuhan khusus.
            </li>
            <li>
              <strong className="text-ink">Wilayah Luar Negeri:</strong> Entri
              wilayah &ldquo;Luar Negeri&rdquo; dikeluarkan dari seluruh
              statistik, daftar, dan tampilan agar fokus pada wilayah Indonesia
              ({formatAngka(ringkasan.total_provinsi)} provinsi,{" "}
              {formatAngka(ringkasan.total_kabkota)} kabupaten/kota,{" "}
              {formatAngka(ringkasan.total_kecamatan)} kecamatan).
            </li>
            <li>
              <strong className="text-ink">Koordinat tidak lengkap:</strong>{" "}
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
              <strong className="text-ink">Tanpa peta choropleth:</strong>{" "}
              Belum tersedia berkas batas poligon wilayah (GeoJSON) resmi pada
              tahap ini, sehingga Aksesara tidak membuat peta choropleth maupun
              mengarang batas wilayah.
            </li>
          </ul>
        </section>

        {/* Dasar proyek */}
        <section aria-labelledby="dasar-proyek" className="py-8">
          <h2 id="dasar-proyek" className="text-2xl text-ink">
            Dasar proyek
          </h2>
          <p className="mt-3 text-base text-ink-muted">
            Aksesara dikembangkan dalam rangka mendukung{" "}
            <strong className="text-ink">
              Tujuan Pembangunan Berkelanjutan 4 (SDG 4: Pendidikan Berkualitas)
            </strong>
            , dengan fokus pada minimnya akses informasi dan ketersediaan
            pendidikan inklusif bagi anak berkebutuhan khusus (ABK) di
            Indonesia.
          </p>
        </section>

        {/* Kredit dan tautan repo */}
        <section aria-labelledby="kredit-aset" className="py-8">
          <h2 id="kredit-aset" className="text-2xl text-ink">
            Kredit dan kode sumber
          </h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base text-ink-muted">
            <li>
              <strong className="text-ink">Data sekolah &amp; wilayah:</strong>{" "}
              {meta.sumber} ({meta.waktu_pengambilan}).
            </li>
            <li>
              <strong className="text-ink">Peta dasar:</strong> OpenStreetMap
              contributors melalui tile vektor OpenFreeMap dan MapLibre GL JS.
            </li>
            <li>
              <strong className="text-ink">Tipografi:</strong> Young Serif
              (judul), Atkinson Hyperlegible Next (teks isi), dan Lexend (mode
              ramah disleksia) melalui Google Fonts.
            </li>
            <li>
              <strong className="text-ink">Ilustrasi beranda:</strong> Ilustrasi
              dibuat dengan AI.
            </li>
            <li>
              <strong className="text-ink">Repositori kode sumber:</strong>{" "}
              <a
                href="https://github.com/ferjaarnanda/aksesara"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-accent underline underline-offset-4 hover:text-accent-hover"
              >
                github.com/ferjaarnanda/aksesara
              </a>
            </li>
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/cari"
              className="inline-flex min-h-11 items-center rounded-sm border border-accent bg-accent px-5 py-2.5 text-sm font-semibold text-accent-ink hover:bg-accent-hover"
            >
              Mulai cari SLB
            </Link>
            <Link
              href="/daerah"
              className="inline-flex min-h-11 items-center rounded-sm border border-ink bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted"
            >
              Lihat daerah belum terjangkau
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
