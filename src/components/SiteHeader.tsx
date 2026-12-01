"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowCircleIcon } from "@/components/ArrowCircleIcon";
import { LOGO_VARIAN } from "@/lib/site";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/daerah", label: "Daerah" },
  { href: "/peta", label: "Peta" },
  { href: "/alat", label: "Alat Bantu" },
  { href: "/lapor", label: "Lapor" },
  { href: "/tentang", label: "Tentang Data" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);
  const sentinelRef = useRef<HTMLDivElement>(null);

  const closeMenu = useCallback((returnFocus = false) => {
    setMenuOpen(false);
    if (returnFocus) {
      requestAnimationFrame(() => {
        menuBtnRef.current?.focus();
      });
    }
  }, []);

  // Pantau posisi scroll via elemen sentinel (24px dari atas) menggunakan IntersectionObserver
  useEffect(() => {
    const headerEl = headerRef.current;
    const sentinelEl = sentinelRef.current;
    if (!headerEl || !sentinelEl) return;

    const syncNow = () => {
      const rect = sentinelEl.getBoundingClientRect();
      headerEl.setAttribute("data-scrolled", rect.bottom <= 0 ? "true" : "false");
    };
    syncNow();

    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        const isScrolled =
          !entry.isIntersecting && entry.boundingClientRect.bottom <= 0;
        headerEl.setAttribute("data-scrolled", isScrolled ? "true" : "false");
      },
      { threshold: 0 }
    );

    observer.observe(sentinelEl);
    return () => observer.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen, closeMenu]);

  return (
    <>
      {/* Sentinel 24px di puncak halaman untuk memicu perubahan bentuk navbar tanpa listener scroll */}
      <div
        ref={sentinelRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-6 w-px"
      />

      <header
        ref={headerRef}
        data-scrolled="false"
        className="site-header"
      >
        <div className="site-header-bar">
          <div className="mx-auto flex w-full max-w-[1200px] items-center justify-between gap-3 px-4 py-2 sm:px-5">
            {/* Kiri: logo mengikuti konstanta LOGO_VARIAN ('plakat' atau 'terang') */}
            <Link
              href="/"
              className={
                LOGO_VARIAN === "terang"
                  ? "inline-flex h-12 shrink-0 items-center justify-center transition-opacity hover:opacity-90"
                  : "inline-flex h-12 shrink-0 items-center justify-center rounded-full bg-[#F4EDE0] px-[14px] py-[6px] transition-opacity hover:opacity-95"
              }
              aria-label="Aksesara, pendidikan inklusif untuk semua: kembali ke beranda"
            >
              <Image
                src={
                  LOGO_VARIAN === "terang"
                    ? "/logo/aksesara-lockup-light.svg"
                    : "/logo/aksesara-lockup-hd.svg"
                }
                alt="Aksesara, pendidikan inklusif untuk semua"
                width={2232}
                height={680}
                unoptimized
                className={
                  LOGO_VARIAN === "terang"
                    ? "h-10 w-auto object-contain"
                    : "h-full w-auto object-contain"
                }
              />
            </Link>

            {/* Tengah: navigasi utama desktop */}
            <nav aria-label="Navigasi utama" className="hidden lg:block">
              <ul className="flex items-center gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive =
                    item.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(item.href);
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        aria-current={isActive ? "page" : undefined}
                        className={`inline-flex min-h-11 items-center rounded-xl px-3.5 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? "font-semibold text-cream underline decoration-warm decoration-2 underline-offset-8"
                            : "text-cream-muted hover:text-cream hover:underline hover:decoration-warm hover:underline-offset-8"
                        }`}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {/* Kanan: tombol CTA pill krem di desktop + tombol menu di HP */}
            <div className="flex items-center gap-2">
              <Link
                href="/cari"
                aria-current={pathname.startsWith("/cari") ? "page" : undefined}
                className="btn-primary-pill hidden text-sm lg:inline-flex"
              >
                <span>Cari SLB</span>
                <ArrowCircleIcon />
              </Link>

              <button
                ref={menuBtnRef}
                type="button"
                className="btn-glass-pill text-sm lg:hidden"
                aria-expanded={menuOpen}
                aria-controls="navigasi-utama-mobile"
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <span>{menuOpen ? "Tutup" : "Menu"}</span>
                <span aria-hidden="true" className="text-xs">
                  {menuOpen ? "✕" : "☰"}
                </span>
              </button>
            </div>
          </div>
        </div>

        {/* Panel kaca penuh untuk navigasi HP */}
        {menuOpen && (
          <nav
            id="navigasi-utama-mobile"
            aria-label="Navigasi utama"
            className="site-header-mobile-menu glass pointer-events-auto mx-auto mt-3 max-w-[1200px] p-4 lg:hidden"
          >
            <ul className="flex flex-col gap-1.5">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={isActive ? "page" : undefined}
                      onClick={() => closeMenu(false)}
                      className={`flex min-h-11 items-center justify-between rounded-xl px-4 py-2.5 text-base transition-colors ${
                        isActive
                          ? "border-l-2 border-warm bg-cream/10 font-semibold text-cream"
                          : "text-cream hover:bg-cream/10"
                      }`}
                    >
                      <span>{item.label}</span>
                      {isActive && (
                        <span className="text-xs text-cream-muted" aria-hidden="true">
                          Aktif
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className="mt-4 border-t border-glass-border pt-4">
              <Link
                href="/cari"
                aria-current={pathname.startsWith("/cari") ? "page" : undefined}
                onClick={() => closeMenu(false)}
                className="btn-primary-pill w-full justify-between text-base"
              >
                <span>Cari Sekolah (SLB)</span>
                <ArrowCircleIcon />
              </Link>
            </div>
          </nav>
        )}
      </header>
    </>
  );
}
