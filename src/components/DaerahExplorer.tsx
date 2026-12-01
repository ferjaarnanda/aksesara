"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowCircleIcon } from "@/components/ArrowCircleIcon";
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
    <div className="glass p-5 sm:p-6 lg:p-9">
      <div className="grid gap-5 sm:grid-cols-2 lg:gap-6">
        <div>
          <label
            htmlFor="pilih-provinsi-daerah"
            className="block text-sm font-semibold text-cream"
          >
            Pilih Provinsi
          </label>
          <select
            id="pilih-provinsi-daerah"
            value={selectedProv}
            onChange={(e) => handleProvChange(e.target.value)}
            className="glass-input mt-2 w-full px-4 py-2.5 text-sm"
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
            className="block text-sm font-semibold text-cream"
          >
            Pilih Kabupaten / Kota
          </label>
          <select
            id="pilih-kabkota-daerah"
            value={activeKab?.kode ?? ""}
            onChange={(e) => setSelectedKabKode(e.target.value)}
            className="glass-input mt-2 w-full px-4 py-2.5 text-sm"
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
          className="mt-6 border-t border-glass-border pt-6"
          aria-live="polite"
        >
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-2xl text-cream">{activeKab.nama}</h3>
              <p className="text-sm text-cream-muted">{activeKab.provinsi}</p>
            </div>

            {activeKab.jumlah_sekolah > 0 && (
              <Link
                href={`/cari?q=${encodeURIComponent(activeKab.nama)}`}
                className="btn-primary-pill text-sm"
              >
                <span>
                  Lihat {idNumber.format(activeKab.jumlah_sekolah)} SLB di
                  wilayah ini
                </span>
                <ArrowCircleIcon />
              </Link>
            )}
          </div>

          <dl className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-3 lg:gap-6">
            <div className="glass-lite p-4">
              <dt className="text-xs font-semibold text-cream-muted uppercase">
                SLB Tercatat
              </dt>
              <dd className="stat-number mt-1.5 text-3xl text-cream">
                {idNumber.format(activeKab.jumlah_sekolah)}
              </dd>
            </div>

            <div className="glass-lite p-4">
              <dt className="text-xs font-semibold text-cream-muted uppercase">
                Total Kecamatan
              </dt>
              <dd className="stat-number mt-1.5 text-3xl text-cream">
                {idNumber.format(activeKab.jumlah_kecamatan)}
              </dd>
            </div>

            <div className="glass-lite p-4">
              <dt className="text-xs font-semibold text-cream-muted uppercase">
                Kecamatan Tanpa SLB Tercatat
              </dt>
              <dd className="stat-number mt-1.5 text-3xl text-cream">
                {idNumber.format(activeKab.kecamatan_tanpa_slb)}
              </dd>
            </div>
          </dl>

          <div className="mt-6">
            {activeKab.daftar_kecamatan_tanpa_slb.length === 0 ? (
              <p className="glass-lite border-l-4 border-sand p-4 text-sm text-cream">
                Seluruh kecamatan di {activeKab.nama} memiliki minimal satu SLB
                yang tercatat di data Kemendikdasmen.
              </p>
            ) : (
              <>
                <h4 className="font-sans text-sm font-bold text-cream">
                  Daftar kecamatan yang tidak ada SLB yang tercatat di data
                  Kemendikdasmen (
                  {idNumber.format(activeKab.daftar_kecamatan_tanpa_slb.length)}{" "}
                  kecamatan)
                </h4>
                <ul className="mt-3 grid grid-cols-1 gap-2.5 text-sm text-cream sm:grid-cols-2 lg:grid-cols-3">
                  {activeKab.daftar_kecamatan_tanpa_slb.map((kecNama) => (
                    <li
                      key={kecNama}
                      className="glass-lite rounded-2xl px-4 py-2.5"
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
