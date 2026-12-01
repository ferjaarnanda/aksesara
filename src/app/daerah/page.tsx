import type { Metadata } from "next";
import { DaerahExplorer } from "@/components/DaerahExplorer";
import { Reveal } from "@/components/Reveal";
import {
  formatAngka,
  formatPersen,
  getKabkota,
  getMeta,
  getRingkasan,
  type KabkotaItem,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Daerah Belum Terjangkau",
  description:
    "Daftar kabupaten/kota dan kecamatan di Indonesia di mana tidak ada SLB yang tercatat di data Kemendikdasmen.",
  openGraph: {
    title: "Daerah Belum Terjangkau | Aksesara",
    description:
      "Data kabupaten/kota dan kecamatan tanpa SLB tercatat di Referensi Data Kemendikdasmen, beserta penjelajah kecamatan per wilayah.",
    type: "website",
    locale: "id_ID",
  },
};

export default function DaerahPage() {
  const ringkasan = getRingkasan();
  const kabkotaList = getKabkota();
  const meta = getMeta();

  const kabkotaTanpaSlb = kabkotaList.filter((k) => k.jumlah_sekolah === 0);

  // Kelompokkan kab/kota tanpa SLB tercatat per provinsi
  const groupedByProv = new Map<string, KabkotaItem[]>();
  for (const kab of kabkotaTanpaSlb) {
    const arr = groupedByProv.get(kab.provinsi) ?? [];
    arr.push(kab);
    groupedByProv.set(kab.provinsi, arr);
  }

  const provGroups = [...groupedByProv.entries()].sort(
    (a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], "id")
  );

  const persenKabTanpaSlb =
    ringkasan.total_kabkota > 0
      ? Math.round(
          (ringkasan.kabkota_tanpa_slb / ringkasan.total_kabkota) * 1000
        ) / 10
      : 0;

  const persenKecTanpaSlb =
    ringkasan.total_kecamatan > 0
      ? Math.round(
          (ringkasan.kecamatan_tanpa_slb / ringkasan.total_kecamatan) * 1000
        ) / 10
      : 0;

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-10 px-3 pt-8 pb-4 sm:space-y-12 sm:px-6 sm:pt-12">
      {/* Header halaman dalam panel kaca */}
      <header className="glass p-6 sm:p-9">
        <div className="max-w-3xl">
          <span className="inline-flex items-center rounded-full bg-badge px-3.5 py-1 text-xs font-semibold tracking-widest text-cream uppercase">
            Pemetaan Wilayah
          </span>
          <h1 className="mt-4 text-3xl text-cream sm:text-4xl lg:text-5xl">
            Daerah belum terjangkau
          </h1>
          <p className="mt-4 max-w-[60ch] text-base text-cream-muted">
            Halaman ini menyajikan daftar kabupaten/kota dan kecamatan di mana{" "}
            <strong className="text-cream">
              tidak ada SLB yang tercatat di data Kemendikdasmen
            </strong>
            . Data ini bukan berarti tidak ada layanan pendidikan sama sekali:
            sekolah inklusi reguler (SD, SMP, SMA/SMK reguler yang menerima
            peserta didik berkebutuhan khusus) tidak termasuk dalam data ini.
          </p>
          <p className="mt-3 text-xs text-cream-muted">
            Sumber: {meta.sumber}, diambil {meta.waktu_pengambilan}. Wilayah
            Luar Negeri dikeluarkan dari seluruh hitungan.
          </p>
        </div>
      </header>

      {/* Ringkasan angka asimetris */}
      <section aria-label="Ringkasan statistik wilayah">
        <dl className="grid gap-5 lg:grid-cols-12">
          <div className="glass flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
            <dt className="text-xs font-semibold tracking-wider text-sand uppercase">
              Kab/Kota Tanpa SLB Tercatat
            </dt>
            <dd className="mt-3 font-serif text-5xl text-cream sm:text-6xl">
              {formatAngka(ringkasan.kabkota_tanpa_slb)}
            </dd>
            <dd className="mt-3 text-sm text-cream-muted">
              dari {formatAngka(ringkasan.total_kabkota)} kab/kota (
              {formatPersen(persenKabTanpaSlb)}) tersebar di{" "}
              {formatAngka(provGroups.length)} provinsi.
            </dd>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            <div className="glass flex flex-col justify-between p-6 sm:p-7">
              <dt className="text-xs font-semibold tracking-wider text-sand uppercase">
                Kecamatan Tanpa SLB Tercatat
              </dt>
              <dd className="mt-3 font-serif text-4xl text-cream sm:text-5xl">
                {formatAngka(ringkasan.kecamatan_tanpa_slb)}
              </dd>
              <dd className="mt-3 text-sm text-cream-muted">
                dari {formatAngka(ringkasan.total_kecamatan)} kecamatan (
                {formatPersen(persenKecTanpaSlb)}).
              </dd>
            </div>

            <div className="glass flex flex-col justify-between p-6 sm:p-7">
              <dt className="text-xs font-semibold tracking-wider text-sand uppercase">
                Total SLB Tercatat Nasional
              </dt>
              <dd className="mt-3 font-serif text-4xl text-cream sm:text-5xl">
                {formatAngka(ringkasan.total_sekolah)}
              </dd>
              <dd className="mt-3 text-sm text-cream-muted">
                NPSN unik di {formatAngka(ringkasan.total_provinsi)} provinsi.
              </dd>
            </div>
          </div>
        </dl>
      </section>

      {/* Bagian 1: Tabel kab/kota tanpa SLB tercatat per provinsi */}
      <Reveal>
        <section aria-labelledby="judul-tabel-kabkota">
          <div className="glass p-6 sm:p-8">
            <h2 id="judul-tabel-kabkota" className="text-2xl text-cream sm:text-3xl">
              Kabupaten/kota tanpa SLB tercatat per provinsi
            </h2>
            <p className="mt-2 max-w-3xl text-sm text-cream-muted">
              Di {formatAngka(kabkotaTanpaSlb.length)} kabupaten/kota berikut,
              tidak ada SLB yang tercatat di data Kemendikdasmen (
              {meta.waktu_pengambilan}).
            </p>

            <div className="glass-lite mt-6 overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-glass-border-strong bg-bg-base/55 text-xs font-bold tracking-wider text-sand uppercase">
                    <th scope="col" className="px-4 py-3.5">
                      Provinsi
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Kabupaten / Kota
                    </th>
                    <th scope="col" className="px-4 py-3.5 text-right">
                      Jumlah Kecamatan
                    </th>
                    <th scope="col" className="px-4 py-3.5">
                      Keterangan Data
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-glass-border">
                  {provGroups.flatMap(([provinsi, list]) =>
                    list.map((kab, idx) => (
                      <tr
                        key={kab.kode}
                        className="transition-colors hover:bg-cream/5"
                      >
                        <td className="px-4 py-3.5 align-top font-semibold text-cream">
                          {idx === 0 ? (
                            <span>
                              {provinsi}{" "}
                              <span className="text-xs font-normal text-cream-muted">
                                ({formatAngka(list.length)})
                              </span>
                            </span>
                          ) : (
                            <span className="sr-only">{provinsi}</span>
                          )}
                        </td>
                        <td className="px-4 py-3.5 text-cream">{kab.nama}</td>
                        <td className="px-4 py-3.5 text-right tabular-nums text-cream">
                          {formatAngka(kab.jumlah_kecamatan)}
                        </td>
                        <td className="px-4 py-3.5 text-xs text-cream-muted">
                          Tidak ada SLB yang tercatat di data Kemendikdasmen
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </Reveal>

      {/* Bagian 2: Penjelajah kecamatan tanpa SLB tercatat per kab/kota */}
      <Reveal>
        <section aria-labelledby="judul-cek-kecamatan">
          <div className="mb-5">
            <h2
              id="judul-cek-kecamatan"
              className="text-2xl text-cream sm:text-3xl"
            >
              Cek kecamatan tanpa SLB tercatat per kabupaten/kota
            </h2>
            <p className="mt-2 max-w-3xl text-sm text-cream-muted">
              Pilih provinsi dan kabupaten/kota untuk melihat kecamatan mana
              saja yang belum memiliki SLB tercatat di data Kemendikdasmen.
            </p>
          </div>

          <DaerahExplorer kabkotaList={kabkotaList} />
        </section>
      </Reveal>
    </div>
  );
}
