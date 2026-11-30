import type { Metadata } from "next";
import { DaerahExplorer } from "@/components/DaerahExplorer";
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
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="max-w-3xl border-b border-border pb-8">
        <p className="text-xs font-bold tracking-widest text-secondary uppercase">
          Pemetaan Wilayah
        </p>
        <h1 className="mt-2 text-3xl text-ink sm:text-4xl">
          Daerah belum terjangkau
        </h1>
        <p className="mt-4 text-base text-ink-muted">
          Halaman ini menyajikan daftar kabupaten/kota dan kecamatan di mana{" "}
          <strong className="text-ink">
            tidak ada SLB yang tercatat di data Kemendikdasmen
          </strong>
          . Data ini bukan berarti tidak ada layanan pendidikan sama sekali:
          sekolah inklusi reguler (SD, SMP, SMA/SMK reguler yang menerima
          peserta didik berkebutuhan khusus) tidak termasuk dalam data ini.
        </p>
        <p className="mt-3 text-xs text-ink-muted">
          Sumber: {meta.sumber}, diambil {meta.waktu_pengambilan}. Wilayah Luar
          Negeri dikeluarkan dari seluruh hitungan.
        </p>
      </header>

      {/* Ringkasan angka */}
      <section aria-label="Ringkasan statistik wilayah" className="py-8">
        <dl className="grid grid-cols-1 gap-6 border-b border-border pb-8 sm:grid-cols-3">
          <div className="border-l-2 border-accent pl-4">
            <dt className="text-xs font-semibold text-ink-muted uppercase">
              Kab/Kota Tanpa SLB Tercatat
            </dt>
            <dd className="mt-1 font-serif text-3xl text-ink sm:text-4xl">
              {formatAngka(ringkasan.kabkota_tanpa_slb)}
            </dd>
            <dd className="mt-1 text-xs text-ink-muted">
              dari {formatAngka(ringkasan.total_kabkota)} kab/kota (
              {formatPersen(persenKabTanpaSlb)}) di{" "}
              {formatAngka(provGroups.length)} provinsi
            </dd>
          </div>

          <div className="border-l-2 border-secondary pl-4">
            <dt className="text-xs font-semibold text-ink-muted uppercase">
              Kecamatan Tanpa SLB Tercatat
            </dt>
            <dd className="mt-1 font-serif text-3xl text-ink sm:text-4xl">
              {formatAngka(ringkasan.kecamatan_tanpa_slb)}
            </dd>
            <dd className="mt-1 text-xs text-ink-muted">
              dari {formatAngka(ringkasan.total_kecamatan)} kecamatan (
              {formatPersen(persenKecTanpaSlb)})
            </dd>
          </div>

          <div className="border-l-2 border-ink pl-4">
            <dt className="text-xs font-semibold text-ink-muted uppercase">
              Total SLB Tercatat Nasional
            </dt>
            <dd className="mt-1 font-serif text-3xl text-ink sm:text-4xl">
              {formatAngka(ringkasan.total_sekolah)}
            </dd>
            <dd className="mt-1 text-xs text-ink-muted">
              NPSN unik di {formatAngka(ringkasan.total_provinsi)} provinsi
            </dd>
          </div>
        </dl>
      </section>

      {/* Bagian 1: Tabel kab/kota tanpa SLB tercatat per provinsi */}
      <section aria-labelledby="judul-tabel-kabkota" className="pb-12">
        <h2 id="judul-tabel-kabkota" className="text-2xl text-ink">
          Kabupaten/kota tanpa SLB tercatat per provinsi
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-ink-muted">
          Di {formatAngka(kabkotaTanpaSlb.length)} kabupaten/kota berikut, tidak
          ada SLB yang tercatat di data Kemendikdasmen ({meta.waktu_pengambilan}
          ).
        </p>

        <div className="mt-6 overflow-x-auto border border-border bg-surface">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-border bg-surface-muted text-xs font-bold tracking-wide text-ink uppercase">
                <th scope="col" className="px-4 py-3">
                  Provinsi
                </th>
                <th scope="col" className="px-4 py-3">
                  Kabupaten / Kota
                </th>
                <th scope="col" className="px-4 py-3 text-right">
                  Jumlah Kecamatan
                </th>
                <th scope="col" className="px-4 py-3">
                  Keterangan Data
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-soft">
              {provGroups.flatMap(([provinsi, list]) =>
                list.map((kab, idx) => (
                  <tr key={kab.kode} className="hover:bg-bg">
                    <td className="px-4 py-3 font-medium text-ink align-top">
                      {idx === 0 ? (
                        <span>
                          {provinsi}{" "}
                          <span className="text-xs font-normal text-ink-muted">
                            ({formatAngka(list.length)})
                          </span>
                        </span>
                      ) : (
                        <span className="sr-only">{provinsi}</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-ink">{kab.nama}</td>
                    <td className="px-4 py-3 text-right tabular-nums text-ink">
                      {formatAngka(kab.jumlah_kecamatan)}
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-muted">
                      Tidak ada SLB yang tercatat di data Kemendikdasmen
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Bagian 2: Penjelajah kecamatan tanpa SLB tercatat per kab/kota */}
      <section
        aria-labelledby="judul-cek-kecamatan"
        className="border-t border-border pt-10"
      >
        <h2 id="judul-cek-kecamatan" className="text-2xl text-ink">
          Cek kecamatan tanpa SLB tercatat per kabupaten/kota
        </h2>
        <p className="mt-2 max-w-3xl text-sm text-ink-muted">
          Pilih provinsi dan kabupaten/kota untuk melihat kecamatan mana saja
          yang belum memiliki SLB tercatat di data Kemendikdasmen.
        </p>

        <div className="mt-6">
          <DaerahExplorer kabkotaList={kabkotaList} />
        </div>
      </section>
    </div>
  );
}
