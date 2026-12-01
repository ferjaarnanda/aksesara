import type { Metadata } from "next";
import Link from "next/link";
import { ArrowCircleIcon } from "@/components/ArrowCircleIcon";

export const metadata: Metadata = {
  title: "Halaman Tidak Ditemukan",
  description:
    "Halaman yang Anda cari tidak tersedia di Aksesara. Silakan lanjutkan pencarian Sekolah Luar Biasa (SLB) melalui direktori Cari SLB.",
};

export default function NotFound() {
  return (
    <div className="site-container flex min-h-[75svh] items-center justify-center pt-24 pb-12 sm:pt-28">
      <section
        aria-labelledby="judul-404"
        className="glass w-full max-w-2xl p-6 sm:p-8 lg:p-10"
      >
        <p className="text-xs font-semibold tracking-widest text-sand uppercase">
          Galat 404
        </p>
        <h1
          id="judul-404"
          className="mt-3 text-3xl text-cream sm:text-4xl lg:text-5xl"
        >
          Halaman tidak ditemukan
        </h1>
        <p className="mt-4 max-w-[52ch] text-base text-cream-muted">
          Alamat yang Anda buka tidak ada atau sudah pindah. Kembali ke beranda
          atau langsung buka daftar SLB.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link href="/cari" className="btn-primary-pill text-sm sm:text-base">
            <span>Cari SLB</span>
            <ArrowCircleIcon />
          </Link>
          <Link href="/" className="btn-glass-pill text-sm sm:text-base">
            Kembali ke Beranda
          </Link>
        </div>
      </section>
    </div>
  );
}
