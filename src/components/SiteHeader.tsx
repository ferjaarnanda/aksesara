"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV_ITEMS = [
  { href: "/", label: "Beranda" },
  { href: "/cari", label: "Cari SLB" },
  { href: "/peta", label: "Peta" },
  { href: "/daerah", label: "Daerah Belum Terjangkau" },
  { href: "/alat", label: "Alat Bantu" },
  { href: "/tentang", label: "Tentang Data" },
] as const;

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="border-b border-border bg-bg">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-sm py-1"
          aria-label="Aksesara, pendidikan inklusif untuk semua — kembali ke beranda"
        >
          {/* Logo final dari pemilik, dipakai apa adanya tanpa diubah */}
          <img
            src="/logo/aksesara-lockup-hd-alt.svg"
            alt="Aksesara, pendidikan inklusif untuk semua"
            width={2232}
            height={680}
            className="h-11 w-auto sm:h-13"
          />
        </Link>

        {/* Tombol menu untuk layar kecil */}
        <button
          type="button"
          className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-sm border border-ink px-3 py-2 text-sm font-semibold text-ink hover:bg-surface-muted lg:hidden"
          aria-expanded={menuOpen}
          aria-controls="navigasi-utama-mobile"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? "Tutup Menu" : "Menu"}
        </button>

        {/* Navigasi desktop */}
        <nav aria-label="Navigasi utama" className="hidden lg:block">
          <ul className="flex flex-wrap items-center gap-1">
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
                    className={`inline-flex min-h-11 items-center rounded-sm px-3 py-2 text-sm font-medium transition-colors ${
                      isActive
                        ? "border-b-2 border-accent font-semibold text-accent"
                        : "text-ink hover:bg-surface-muted hover:text-accent"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Navigasi mobile */}
      {menuOpen && (
        <nav
          id="navigasi-utama-mobile"
          aria-label="Navigasi utama"
          className="border-t border-border-soft bg-surface px-4 py-3 lg:hidden"
        >
          <ul className="flex flex-col gap-1">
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
                    onClick={() => setMenuOpen(false)}
                    className={`flex min-h-11 items-center rounded-sm px-3 py-2 text-base ${
                      isActive
                        ? "border-l-4 border-accent bg-surface-muted font-semibold text-accent"
                        : "text-ink hover:bg-surface-muted"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
