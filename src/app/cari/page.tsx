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
    "Cari dan saring Sekolah Luar Biasa (SLB) di seluruh Indonesia berdasarkan nama, NPSN, kabupaten/kota, provinsi, jenjang (TKLB, SDLB, SMPLB, SMLB), dan status.",
  openGraph: {
    title: "Cari Sekolah (SLB) | Aksesara",
    description:
      "Direktori pencarian Sekolah Luar Biasa (SLB) seluruh Indonesia dengan filter provinsi, jenjang, status, dan tautan rute Google Maps.",
    type: "website",
    locale: "id_ID",
  },
};

export default function CariPage() {
  const ringkasan = getRingkasan();
  const kabkota = getKabkota();
  const meta = getMeta();

  const provinsiList = [
    ...new Set(
      kabkota.filter((k) => k.jumlah_sekolah > 0).map((k) => k.provinsi)
    ),
  ].sort((a, b) => a.localeCompare(b, "id"));

  return (
    <div className="site-container space-y-10 pt-24 pb-4 sm:pt-28 lg:space-y-14">
      <header className="glass p-5 sm:p-6 lg:p-9">
        <div className="max-w-3xl">
          <span className="inline-flex items-center rounded-full bg-badge px-3.5 py-1 text-xs font-semibold tracking-widest text-cream uppercase">
            Direktori Sekolah
          </span>
          <h1 className="mt-4 text-3xl text-cream sm:text-4xl lg:text-5xl">
            Cari Sekolah Luar Biasa (SLB)
          </h1>
          <p className="mt-3 max-w-[60ch] text-base text-cream-muted">
            Telusuri {formatAngka(ringkasan.total_sekolah)} SLB tercatat di{" "}
            {formatAngka(ringkasan.total_provinsi)} provinsi berdasarkan nama
            sekolah, NPSN, wilayah, jenjang, maupun status.
          </p>
          <p className="mt-3 text-xs text-cream-muted">
            Sumber: {meta.sumber}, diambil {meta.waktu_pengambilan}. Tautan rute
            Google Maps hanya tersedia bagi sekolah dengan koordinat valid di
            data.
          </p>
        </div>
      </header>

      <div>
        <Suspense
          fallback={
            <div className="glass-lite p-6 text-sm text-cream-muted">
              Menyiapkan formulir pencarian SLB...
            </div>
          }
        >
          <CariSekolahClient
            provinsiList={provinsiList}
            totalNasional={ringkasan.total_sekolah}
          />
        </Suspense>

        <noscript>
          <div className="glass mt-6 p-6 text-sm text-cream">
            Pencarian dan penyaringan langsung membutuhkan JavaScript di
            peramban Anda. Data ringkasan wilayah tetap dapat dibaca tanpa
            JavaScript di halaman Daerah Belum Terjangkau dan Tentang Data.
          </div>
        </noscript>
      </div>
    </div>
  );
}
