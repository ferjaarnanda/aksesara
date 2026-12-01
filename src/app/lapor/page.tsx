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
          <span className="inline-flex items-center rounded-full bg-badge px-3.5 py-1 text-xs font-semibold tracking-widest text-cream uppercase">
            Partisipasi Warga
          </span>
          <h1 className="mt-4 text-3xl text-cream sm:text-4xl lg:text-5xl">
            Laporkan sekolah atau koreksi data
          </h1>
          <p className="mt-4 max-w-[60ch] text-base text-cream-muted">
            Data Kemendikdasmen belum mencakup sekolah inklusi reguler dan
            sebagian alamat atau lokasi sekolah bisa berubah di lapangan. Anda
            dapat membantu melengkapi catatan dengan melaporkan SLB atau sekolah
            inklusi yang belum tercatat maupun data yang keliru.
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
