"use client";

import dynamic from "next/dynamic";

interface PetaClientLoaderProps {
  totalSekolah: number;
  sekolahDenganKoordinat: number;
  sekolahTanpaKoordinat: number;
}

const PetaMapClient = dynamic(() => import("@/components/PetaMapClient"), {
  ssr: false,
  loading: () => (
    <div className="glass p-6 sm:p-8">
      <div className="flex h-[clamp(420px,68svh,720px)] flex-col items-center justify-center rounded-[20px] border border-glass-border bg-bg-base/60 p-6 text-center">
        <p className="font-serif text-xl text-cream">
          Memuat peta sebaran SLB...
        </p>
        <p className="mt-2 text-sm text-cream-muted">
          Menyiapkan tile vektor OpenFreeMap dan klaster lokasi sekolah.
        </p>
      </div>
    </div>
  ),
});

export function PetaClientLoader(props: PetaClientLoaderProps) {
  return <PetaMapClient {...props} />;
}
