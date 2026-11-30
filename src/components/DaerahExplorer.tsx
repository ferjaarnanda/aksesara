"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { KabkotaItem } from "@/lib/data";

interface DaerahExplorerProps {
  kabkotaList: KabkotaItem[];
}

const idNumber = new Intl.NumberFormat("id-ID");

export function DaerahExplorer({ kabkotaList }: DaerahExplorerProps) {
  const provinsiOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const k of kabkotaList) {
      if (!map.has(k.kode_provinsi)) {
        map.set(k.kode_provinsi, k.provinsi);
      }
    }
    return [...map.entries()]
      .map(([kode, nama]) => ({ kode, nama }))
      .sort((a, b) => a.nama.localeCompare(b.nama, "id"));
  }, [kabkotaList]);

  const [selectedProv, setSelectedProv] = useState<string>(
    provinsiOptions[0]?.kode ?? ""
  );

  const kabkotaInProv = useMemo(() => {
    return kabkotaList
      .filter((k) => k.kode_provinsi === selectedProv)
      .sort((a, b) => a.nama.localeCompare(b.nama, "id"));
  }, [kabkotaList, selectedProv]);

  const [selectedKabKode, setSelectedKabKode] = useState<string>(
    kabkotaInProv[0]?.kode ?? ""
  );

  const activeKab = useMemo(() => {
    return (
      kabkotaInProv.find((k) => k.kode === selectedKabKode) ??
      kabkotaInProv[0] ??
      null
    );
  }, [kabkotaInProv, selectedKabKode]);

  const handleProvChange = (nextProv: string) => {
    setSelectedProv(nextProv);
    const firstKab = kabkotaList
      .filter((k) => k.kode_provinsi === nextProv)
      .sort((a, b) => a.nama.localeCompare(b.nama, "id"))[0];
    setSelectedKabKode(firstKab?.kode ?? "");
  };

  return (
    <div className="border border-border bg-surface p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="pilih-provinsi-daerah"
            className="block text-sm font-semibold text-ink"
          >
            Pilih Provinsi
          </label>
          <select
            id="pilih-provinsi-daerah"
            value={selectedProv}
            onChange={(e) => handleProvChange(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-sm border border-ink bg-bg px-3 py-2 text-sm text-ink"
          >
            {provinsiOptions.map((prov) => (
              <option key={prov.kode} value={prov.kode}>
                {prov.nama}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="pilih-kabkota-daerah"
            className="block text-sm font-semibold text-ink"
          >
            Pilih Kabupaten / Kota
          </label>
          <select
            id="pilih-kabkota-daerah"
            value={activeKab?.kode ?? ""}
            onChange={(e) => setSelectedKabKode(e.target.value)}
            className="mt-1.5 min-h-11 w-full rounded-sm border border-ink bg-bg px-3 py-2 text-sm text-ink"
          >
            {kabkotaInProv.map((kab) => (
              <option key={kab.kode} value={kab.kode}>
                {kab.nama} ({idNumber.format(kab.kecamatan_tanpa_slb)}/
                {idNumber.format(kab.jumlah_kecamatan)} kec. tanpa SLB tercatat)
              </option>
            ))}
          </select>
        </div>
      </div>

      {activeKab && (
        <div
          className="mt-6 border-t border-border-soft pt-5"
          aria-live="polite"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h3 className="text-xl text-ink">{activeKab.nama}</h3>
              <p className="text-sm text-ink-muted">{activeKab.provinsi}</p>
            </div>

            {activeKab.jumlah_sekolah > 0 && (
              <Link
                href={`/cari?q=${encodeURIComponent(activeKab.nama)}`}
                className="inline-flex min-h-11 items-center rounded-sm border border-accent px-4 py-2 text-sm font-semibold text-accent hover:bg-surface-muted"
              >
                Lihat {idNumber.format(activeKab.jumlah_sekolah)} SLB di wilayah
                ini
              </Link>
            )}
          </div>

          <dl className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="border-l-2 border-accent pl-3">
              <dt className="text-xs font-semibold text-ink-muted uppercase">
                SLB Tercatat
              </dt>
              <dd className="mt-1 font-serif text-2xl text-ink">
                {idNumber.format(activeKab.jumlah_sekolah)}
              </dd>
            </div>

            <div className="border-l-2 border-secondary pl-3">
              <dt className="text-xs font-semibold text-ink-muted uppercase">
                Total Kecamatan
              </dt>
              <dd className="mt-1 font-serif text-2xl text-ink">
                {idNumber.format(activeKab.jumlah_kecamatan)}
              </dd>
            </div>

            <div className="border-l-2 border-ink pl-3">
              <dt className="text-xs font-semibold text-ink-muted uppercase">
                Kecamatan Tanpa SLB Tercatat
              </dt>
              <dd className="mt-1 font-serif text-2xl text-ink">
                {idNumber.format(activeKab.kecamatan_tanpa_slb)}
              </dd>
            </div>
          </dl>

          <div className="mt-6">
            {activeKab.daftar_kecamatan_tanpa_slb.length === 0 ? (
              <p className="border-l-4 border-secondary bg-bg p-4 text-sm text-ink">
                Seluruh kecamatan di {activeKab.nama} memiliki minimal satu SLB
                yang tercatat di data Kemendikdasmen.
              </p>
            ) : (
              <>
                <h4 className="font-sans text-sm font-bold text-ink">
                  Daftar kecamatan yang tidak ada SLB yang tercatat di data
                  Kemendikdasmen (
                  {idNumber.format(activeKab.daftar_kecamatan_tanpa_slb.length)}{" "}
                  kecamatan)
                </h4>
                <ul className="mt-3 grid grid-cols-1 gap-x-6 gap-y-1.5 text-sm text-ink sm:grid-cols-2 lg:grid-cols-3">
                  {activeKab.daftar_kecamatan_tanpa_slb.map((kecNama) => (
                    <li
                      key={kecNama}
                      className="border-b border-border-soft py-1.5"
                    >
                      {kecNama}
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
