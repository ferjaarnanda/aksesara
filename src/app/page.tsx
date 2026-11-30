import Link from "next/link";
import {
  formatAngka,
  formatPersen,
  getMeta,
  getRingkasan,
} from "@/lib/data";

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
    <div>
      {/* Hero: teks bersisian dengan ilustrasi, tanpa overlay di atas wajah */}
      <section className="border-b border-border bg-bg">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:items-center lg:gap-12 lg:px-8">
          <div className="lg:col-span-6">
            <p className="text-xs font-bold tracking-widest text-accent uppercase">
              Direktori &amp; Data Akses SLB Indonesia
            </p>
            <h1 className="mt-3 text-3xl text-ink sm:text-4xl lg:text-5xl">
              Temukan Sekolah Luar Biasa di sekitar Anda.
            </h1>
            <p className="mt-4 text-base text-ink-muted sm:text-lg">
              Aksesara membantu orang tua dan guru mencari SLB berdasarkan nama
              atau wilayah, sekaligus menunjukkan daerah yang belum tercatat
              memiliki SLB di data resmi Kemendikdasmen.
            </p>

            {/* Kotak pencarian menuju /cari */}
            <form
              action="/cari"
              method="get"
              role="search"
              aria-label="Cari sekolah luar biasa"
              className="mt-7 flex flex-col gap-3 sm:flex-row"
            >
              <label htmlFor="beranda-cari" className="sr-only">
                Cari nama sekolah, NPSN, atau kabupaten/kota
              </label>
              <input
                id="beranda-cari"
                name="q"
                type="search"
                placeholder="Cari nama SLB, NPSN, atau kab/kota..."
                className="min-h-12 flex-1 rounded-sm border border-ink bg-surface px-4 py-3 text-base text-ink placeholder:text-ink-muted"
              />
              <button
                type="submit"
                className="min-h-12 rounded-sm border border-accent bg-accent px-6 py-3 text-base font-semibold text-accent-ink hover:bg-accent-hover"
              >
                Cari SLB
              </button>
            </form>

            <p className="mt-3 text-xs text-ink-muted">
              Mencakup {formatAngka(ringkasan.total_sekolah)} SLB di{" "}
              {formatAngka(ringkasan.total_provinsi)} provinsi ({meta.sumber},{" "}
              {meta.waktu_pengambilan}).
            </p>
          </div>

          <div className="lg:col-span-6">
            <figure className="overflow-hidden border border-border bg-surface">
              <img
                src="/images/hero.jpg"
                alt="Ilustrasi suasana belajar inklusif bersama anak berkebutuhan khusus dan pendamping di ruang kelas yang hangat"
                width={2752}
                height={1536}
                className="h-auto w-full object-cover"
              />
              <figcaption className="border-t border-border-soft px-4 py-2 text-xs text-ink-muted">
                Ilustrasi dibuat dengan AI.
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Daerah yang belum terjangkau: angka besar dari ringkasan.json */}
      <section
        aria-labelledby="judul-belum-terjangkau"
        className="border-b border-border bg-surface"
      >
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-bold tracking-widest text-secondary uppercase">
                Kesenjangan Akses Tercatat
              </p>
              <h2
                id="judul-belum-terjangkau"
                className="mt-2 text-2xl text-ink sm:text-3xl"
              >
                Daerah yang belum terjangkau
              </h2>
              <p className="mt-4 text-base text-ink-muted">
                Dari {formatAngka(ringkasan.total_kabkota)} kabupaten/kota di
                Indonesia, masih terdapat{" "}
                <strong className="text-ink">
                  {formatAngka(ringkasan.kabkota_tanpa_slb)} kabupaten/kota
                </strong>{" "}
                dan{" "}
                <strong className="text-ink">
                  {formatAngka(ringkasan.kecamatan_tanpa_slb)} kecamatan
                </strong>{" "}
                ({formatPersen(persenKecamatanTanpaSlb)}) di mana tidak ada SLB
                yang tercatat di data Kemendikdasmen.
              </p>
              <p className="mt-3 text-sm text-ink-muted">
                Sumber: {meta.sumber}, diambil {meta.waktu_pengambilan}. Sekolah
                inklusi reguler tidak termasuk dalam hitungan ini.
              </p>
              <div className="mt-6">
                <Link
                  href="/daerah"
                  className="inline-flex min-h-11 items-center rounded-sm border border-secondary bg-secondary px-5 py-2.5 text-sm font-semibold text-secondary-ink hover:bg-secondary-hover"
                >
                  Lihat rincian per provinsi &amp; kecamatan
                </Link>
              </div>
            </div>

            <div className="lg:col-span-7">
              {/* Baris angka kunci */}
              <dl className="grid grid-cols-1 gap-4 border-b border-border pb-6 sm:grid-cols-3">
                <div className="border-l-2 border-accent pl-4">
                  <dt className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                    SLB Tercatat
                  </dt>
                  <dd className="mt-1 font-serif text-3xl text-ink sm:text-4xl">
                    {formatAngka(ringkasan.total_sekolah)}
                  </dd>
                  <dd className="mt-1 text-xs text-ink-muted">
                    {formatAngka(ringkasan.sekolah_negeri)} negeri,{" "}
                    {formatAngka(ringkasan.sekolah_swasta)} swasta
                  </dd>
                </div>

                <div className="border-l-2 border-secondary pl-4">
                  <dt className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                    Kab/Kota Tanpa SLB Tercatat
                  </dt>
                  <dd className="mt-1 font-serif text-3xl text-ink sm:text-4xl">
                    {formatAngka(ringkasan.kabkota_tanpa_slb)}
                  </dd>
                  <dd className="mt-1 text-xs text-ink-muted">
                    dari {formatAngka(ringkasan.total_kabkota)} kab/kota
                  </dd>
                </div>

                <div className="border-l-2 border-ink pl-4">
                  <dt className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                    Kecamatan Tanpa SLB Tercatat
                  </dt>
                  <dd className="mt-1 font-serif text-3xl text-ink sm:text-4xl">
                    {formatAngka(ringkasan.kecamatan_tanpa_slb)}
                  </dd>
                  <dd className="mt-1 text-xs text-ink-muted">
                    dari {formatAngka(ringkasan.total_kecamatan)} kecamatan
                  </dd>
                </div>
              </dl>

              {/* Daftar singkat provinsi dengan kab/kota tanpa SLB tercatat */}
              <div className="mt-6">
                <h3 className="font-sans text-sm font-bold text-ink">
                  Provinsi dengan kabupaten/kota tanpa SLB tercatat (
                  {formatAngka(
                    ringkasan.provinsi_dengan_kabkota_tanpa_slb.length
                  )}{" "}
                  provinsi)
                </h3>
                <ul className="mt-3 divide-y divide-border-soft border-y border-border-soft">
                  {ringkasan.provinsi_dengan_kabkota_tanpa_slb
                    .slice(0, 6)
                    .map((prov) => (
                      <li
                        key={prov.kode}
                        className="flex flex-wrap items-baseline justify-between gap-2 py-2.5 text-sm"
                      >
                        <span className="font-medium text-ink">
                          {prov.provinsi}
                        </span>
                        <span className="text-ink-muted">
                          <strong className="text-ink">
                            {formatAngka(prov.kabkota_tanpa_slb)}
                          </strong>{" "}
                          dari {formatAngka(prov.total_kabkota)} kab/kota
                        </span>
                      </li>
                    ))}
                </ul>
                {ringkasan.provinsi_dengan_kabkota_tanpa_slb.length > 6 && (
                  <p className="mt-3 text-xs text-ink-muted">
                    Menampilkan 6 provinsi teratas.{" "}
                    <Link
                      href="/daerah"
                      className="font-semibold text-accent underline underline-offset-4 hover:text-accent-hover"
                    >
                      Lihat semua{" "}
                      {formatAngka(
                        ringkasan.provinsi_dengan_kabkota_tanpa_slb.length
                      )}{" "}
                      provinsi di halaman Daerah Belum Terjangkau
                    </Link>
                    .
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tiga jalur masuk: tata letak editorial bernomor */}
      <section aria-labelledby="judul-jalur-masuk" className="border-b border-border bg-bg">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <h2
              id="judul-jalur-masuk"
              className="text-2xl text-ink sm:text-3xl"
            >
              Mulai gunakan Aksesara
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Pilih fitur sesuai kebutuhan orang tua, guru, maupun peneliti
              pendidikan inklusif.
            </p>
          </div>

          <div className="mt-8 divide-y divide-border border-y border-border">
            <article className="grid gap-4 py-6 md:grid-cols-12 md:items-baseline">
              <p className="font-serif text-xl text-accent md:col-span-1">01</p>
              <div className="md:col-span-4">
                <h3 className="text-xl text-ink">Cari Sekolah</h3>
              </div>
              <div className="md:col-span-5">
                <p className="text-sm text-ink-muted">
                  Saring {formatAngka(ringkasan.total_sekolah)} SLB berdasarkan
                  provinsi, jenjang (TKLB, SDLB, SMPLB, SMLB), status negeri
                  atau swasta, serta buka rute menuju lokasi.
                </p>
              </div>
              <div className="md:col-span-2 md:text-right">
                <Link
                  href="/cari"
                  className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4 hover:text-accent-hover"
                >
                  Buka direktori
                </Link>
              </div>
            </article>

            <article className="grid gap-4 py-6 md:grid-cols-12 md:items-baseline">
              <p className="font-serif text-xl text-accent md:col-span-1">02</p>
              <div className="md:col-span-4">
                <h3 className="text-xl text-ink">Alat Bantu</h3>
              </div>
              <div className="md:col-span-5">
                <p className="text-sm text-ink-muted">
                  Papan bicara berbahasa Indonesia dengan teks besar dan
                  kontras tinggi, serta pengaturan mode aksesibel di setiap
                  halaman.
                </p>
              </div>
              <div className="md:col-span-2 md:text-right">
                <Link
                  href="/alat"
                  className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4 hover:text-accent-hover"
                >
                  Buka alat bantu
                </Link>
              </div>
            </article>

            <article className="grid gap-4 py-6 md:grid-cols-12 md:items-baseline">
              <p className="font-serif text-xl text-accent md:col-span-1">03</p>
              <div className="md:col-span-4">
                <h3 className="text-xl text-ink">Tentang Data</h3>
              </div>
              <div className="md:col-span-5">
                <p className="text-sm text-ink-muted">
                  Penjelasan sumber data Kemendikdasmen, perbedaan jumlah
                  sekolah (NPSN unik) dan jumlah program jenjang, serta batasan
                  kelengkapan koordinat.
                </p>
              </div>
              <div className="md:col-span-2 md:text-right">
                <Link
                  href="/tentang"
                  className="inline-flex min-h-11 items-center font-semibold text-accent underline underline-offset-4 hover:text-accent-hover"
                >
                  Baca metode
                </Link>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Catatan data & batasannya */}
      <section aria-labelledby="judul-catatan-data" className="bg-bg">
        <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="border-l-4 border-secondary bg-surface p-5 sm:p-6">
            <h2
              id="judul-catatan-data"
              className="font-sans text-base font-bold text-ink"
            >
              Catatan data dan batasannya
            </h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-ink-muted">
              <li>
                <strong className="text-ink">Sumber:</strong> {meta.sumber},
                diambil {meta.waktu_pengambilan}. Wilayah Luar Negeri
                dikeluarkan dari seluruh statistik.
              </li>
              <li>
                <strong className="text-ink">Cara hitung:</strong> Jumlah
                sekolah ({formatAngka(ringkasan.total_sekolah)}) dihitung dari
                NPSN unik, bukan jumlah program layanan jenjang (
                {formatAngka(ringkasan.total_program)} program) karena satu SLB
                dapat menyelenggarakan beberapa jenjang sekaligus.
              </li>
              <li>
                <strong className="text-ink">Cakupan layanan:</strong> Data ini
                hanya memuat SLB yang tercatat di Kemendikdasmen dan belum
                mencakup sekolah reguler penyelenggara pendidikan inklusif.
              </li>
              <li>
                <strong className="text-ink">Kelengkapan koordinat:</strong>{" "}
                Sebanyak {formatAngka(ringkasan.sekolah_dengan_koordinat)} dari{" "}
                {formatAngka(ringkasan.total_sekolah)} sekolah (
                {formatPersen(ringkasan.persen_koordinat)}) memiliki koordinat
                layak untuk peta;{" "}
                {formatAngka(ringkasan.sekolah_tanpa_koordinat)} sekolah lainnya
                tetap muncul di daftar dan statistik tanpa titik peta.
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
