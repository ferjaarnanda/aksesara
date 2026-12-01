import type { Metadata } from "next";
import { Suspense } from "react";
import { LaporFormClient } from "@/components/LaporFormClient";
import { getKabkota } from "@/lib/data";

export const metadata: Metadata = {
  title: "Laporkan Sekolah atau Koreksi Data",
  description:
    "Laporkan Sekolah Luar Biasa (SLB) atau sekolah inklusi yang belum tercatat di data Kemendikdasmen, atau kirim koreksi data sekolah yang keliru.",
  openGraph: {
    title: "Laporkan Sekolah atau Koreksi Data | Aksesara",
    description:
      "Formulir laporan warga untuk mencatat SLB atau sekolah inklusi yang belum terdaftar serta mengoreksi data sekolah yang keliru di Aksesara.",
    type: "website",
    locale: "id_ID",
  },
};

export default function LaporPage() {
  const kabkota = getKabkota();
  const provinsiList = [...new Set(kabkota.map((k) => k.provinsi))].sort(
    (a, b) => a.localeCompare(b, "id")
  );

  return (
    <div className="site-container space-y-10 pt-24 pb-4 sm:pt-28 lg:space-y-14">
      <header className="glass p-5 sm:p-6 lg:p-9">
        <div className="max-w-3xl">
          <h1 className="text-3xl text-cream sm:text-4xl lg:text-5xl">
            Laporkan sekolah atau koreksi data
          </h1>
          <p className="mt-4 max-w-[60ch] text-base text-cream-muted">
            Data Kemendikdasmen belum memuat sekolah inklusi reguler, dan alamat
            atau titik lokasi sekolah bisa berubah di lapangan. Kirim laporan di
            sini bila ada SLB atau sekolah inklusi yang belum tercatat, atau
            bila ada data yang keliru.
          </p>
        </div>
      </header>

      <Suspense
        fallback={
          <div className="glass p-6 text-sm text-cream-muted">
            Menyiapkan formulir laporan sekolah...
          </div>
        }
      >
        <LaporFormClient provinsiList={provinsiList} />
      </Suspense>

      <noscript>
        <div className="glass p-6 text-sm text-cream">
          Pengiriman formulir laporan membutuhkan JavaScript aktif di peramban
          Anda agar validasi dan pengiriman data dapat berjalan.
        </div>
      </noscript>
    </div>
  );
}
