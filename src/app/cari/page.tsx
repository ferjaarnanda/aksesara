import type { Metadata } from "next";
import { Suspense } from "react";
import { CariSekolahClient } from "@/components/CariSekolahClient";
import {
  formatAngka,
  getKabkota,
  getMeta,
  getRingkasan,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Cari Sekolah (SLB)",
  description:
    "Cari dan saring Sekolah Luar Biasa (SLB) di seluruh Indonesia berdasarkan nama, NPSN, kabupaten/kota, provinsi, jenjang, dan status.",
};

export default function CariPage() {
  const ringkasan = getRingkasan();
  const kabkota = getKabkota();
  const meta = getMeta();

  const provinsiList = [...new Set(kabkota.map((k) => k.provinsi))].sort(
    (a, b) => a.localeCompare(b, "id")
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <header className="max-w-3xl border-b border-border pb-6">
        <p className="text-xs font-bold tracking-widest text-accent uppercase">
          Direktori Sekolah
        </p>
        <h1 className="mt-2 text-3xl text-ink sm:text-4xl">
          Cari Sekolah Luar Biasa (SLB)
        </h1>
        <p className="mt-3 text-base text-ink-muted">
          Telusuri {formatAngka(ringkasan.total_sekolah)} SLB tercatat di{" "}
          {formatAngka(ringkasan.total_provinsi)} provinsi berdasarkan nama
          sekolah, NPSN, wilayah, jenjang, maupun status.
        </p>
        <p className="mt-2 text-xs text-ink-muted">
          Sumber: {meta.sumber}, diambil {meta.waktu_pengambilan}. Tautan rute
          Google Maps hanya tersedia bagi sekolah dengan koordinat valid di
          data.
        </p>
      </header>

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="border border-border bg-surface p-6 text-sm text-ink-muted">
              Menyiapkan formulir pencarian SLB...
            </div>
          }
        >
          <CariSekolahClient
            provinsiList={provinsiList}
            totalNasional={ringkasan.total_sekolah}
          />
        </Suspense>
      </div>
    </div>
  );
}
