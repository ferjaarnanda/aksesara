import type { Metadata } from "next";
import { PapanBicaraClient } from "@/components/PapanBicaraClient";

export const metadata: Metadata = {
  title: "Alat Bantu — Papan Bicara",
  description:
    "Papan bicara berbahasa Indonesia (id-ID) berbasis Web Speech API dengan tombol kategori kalimat besar, kotak teks bebas, dan pengaturan kecepatan bicara.",
  openGraph: {
    title: "Alat Bantu — Papan Bicara | Aksesara",
    description:
      "Alat bantu komunikasi alternatif berbasis suara bahasa Indonesia dengan teks besar, kontras tinggi, dan pengaturan kecepatan.",
    type: "website",
    locale: "id_ID",
  },
};

export default function AlatPage() {
  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-8 px-3 pt-8 pb-4 sm:px-6 sm:pt-12">
      <header className="glass p-6 sm:p-9">
        <div className="max-w-3xl">
          <span className="inline-flex items-center rounded-full bg-badge px-3.5 py-1 text-xs font-semibold tracking-widest text-cream uppercase">
            Alat Bantu Komunikasi
          </span>
          <h1 className="mt-4 text-3xl text-cream sm:text-4xl lg:text-5xl">
            Papan Bicara Bahasa Indonesia
          </h1>
          <p className="mt-3 max-w-[60ch] text-base text-cream-muted">
            Pilih kategori kalimat di bawah atau ketik teks sendiri untuk
            diucapkan langsung oleh perangkat menggunakan fitur pembaca suara
            peramban (Web Speech API, bahasa Indonesia).
          </p>
        </div>
      </header>

      <PapanBicaraClient />

      <noscript>
        <div className="glass p-6 text-sm text-cream">
          Fitur pengucapan suara (Web Speech API) pada Papan Bicara membutuhkan
          JavaScript aktif di peramban Anda.
        </div>
      </noscript>
    </div>
  );
}
