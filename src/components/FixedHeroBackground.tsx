import Image from "next/image";

export function FixedHeroBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-1 overflow-hidden bg-bg-base"
    >
      <Image
        src="/images/hero.jpg"
        alt="Dua siswi berkebutuhan khusus belajar dan menggambar bersama di meja ruang kelas yang hangat"
        fill
        preload
        sizes="100vw"
        quality={82}
        className="hero-photo-grade object-cover object-[52%_22%] md:object-[50%_28%]"
      />
      <div className="hero-scrim absolute inset-0" />
    </div>
  );
}
