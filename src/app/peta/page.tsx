import type { Metadata } from "next";
import Link from "next/link";
import { PetaClientLoader } from "@/components/PetaClientLoader";
import {
  formatAngka,
  formatPersen,
  getMeta,
  getRingkasan,
} from "@/lib/data";

export const metadata: Metadata = {
  title: "Peta Sebaran SLB",
  description:
    "Peta interaktif sebaran Sekolah Luar Biasa (SLB) berkoordinat valid di seluruh Indonesia menggunakan OpenStreetMap dan OpenFreeMap.",
  openGraph: {
    title: "Peta Sebaran SLB | Aksesara",
    description:
      "Jelajahi klaster titik lokasi Sekolah Luar Biasa (SLB) berkoordinat valid di Indonesia dengan pencarian wilayah dan alternatif daftar teks.",
    type: "website",
    locale: "id_ID",
  },
};

export default function PetaPage() {
  const ringkasan = getRingkasan();
  const meta = getMeta();

  return (
    <div className="site-container space-y-10 pt-24 pb-4 sm:pt-28 lg:space-y-14">
      <header className="glass p-5 sm:p-6 lg:p-9">
        <div className="max-w-3xl">
          <h1 className="text-3xl text-cream sm:text-4xl lg:text-5xl">
            Peta Sebaran SLB
          </h1>
          <p className="mt-3 max-w-[60ch] text-base text-cream-muted">
            Ada{" "}
            <strong className="text-cream">
              {formatAngka(ringkasan.sekolah_dengan_koordinat)}
            </strong>{" "}
            dari {formatAngka(ringkasan.total_sekolah)} SLB (
            {formatPersen(ringkasan.persen_koordinat)}) yang punya koordinat di
            data. Cari wilayah di bawah atau pilih{" "}
            <strong className="text-cream">Tampilkan sebagai daftar</strong>{" "}
            untuk membaca dalam bentuk teks.
          </p>
          <p className="mt-3 text-xs text-cream-muted">
            Sumber: {meta.sumber}, {meta.waktu_pengambilan}.
          </p>
        </div>
      </header>

      <PetaClientLoader
        totalSekolah={ringkasan.total_sekolah}
        sekolahDenganKoordinat={ringkasan.sekolah_dengan_koordinat}
        sekolahTanpaKoordinat={ringkasan.sekolah_tanpa_koordinat}
      />

      {/* Fallback tanpa JavaScript agar konten tetap informatif */}
      <noscript>
        <div className="glass p-6 text-sm text-cream">
          <p>
            Peta interaktif memerlukan JavaScript. Anda tetap dapat menelusuri{" "}
            {formatAngka(ringkasan.total_sekolah)} SLB dan data kesenjangan
            wilayah di{" "}
            <Link href="/daerah" className="underline">
              Daerah Belum Terjangkau
            </Link>{" "}
            atau{" "}
            <Link href="/tentang" className="underline">
              Tentang Data
            </Link>
            .
          </p>
        </div>
      </noscript>
    </div>
  );
}
