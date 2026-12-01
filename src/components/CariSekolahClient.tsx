"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import type { SekolahItem } from "@/lib/data";

const KEMENDIKDASMEN_BASE = "https://referensi.data.kemendikdasmen.go.id";

interface CariSekolahClientProps {
  provinsiList: string[];
  totalNasional: number;
}

const JENJANG_OPTIONS = [
  { value: "", label: "Semua jenjang" },
  { value: "TKLB", label: "TKLB" },
  { value: "SDLB", label: "SDLB" },
  { value: "SMPLB", label: "SMPLB" },
  { value: "SMLB", label: "SMLB" },
] as const;

const STATUS_OPTIONS = [
  { value: "", label: "Semua status" },
  { value: "NEGERI", label: "Negeri" },
  { value: "SWASTA", label: "Swasta" },
] as const;

const ALLOWED_JENJANG = new Set(["TKLB", "SDLB", "SMPLB", "SMLB"]);
const ALLOWED_STATUS = new Set(["NEGERI", "SWASTA"]);

const PAGE_SIZE = 24;
const idNumber = new Intl.NumberFormat("id-ID");

function syncFilterUrl(filters: {
  q: string;
  prov: string;
  kab: string;
  kec: string;
  jenjang: string;
  status: string;
}) {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams();
  const trimmedQ = filters.q.trim();
  if (trimmedQ) params.set("q", trimmedQ);
  if (filters.prov) params.set("prov", filters.prov);
  if (filters.prov && filters.kab) params.set("kab", filters.kab);
  if (filters.prov && filters.kab && filters.kec) {
    params.set("kec", filters.kec);
  }
  if (filters.jenjang) params.set("jenjang", filters.jenjang);
  if (filters.status) params.set("status", filters.status);

  const qs = params.toString();
  const nextUrl = qs
    ? `${window.location.pathname}?${qs}`
    : window.location.pathname;
  const currentUrl = `${window.location.pathname}${window.location.search}`;
  if (currentUrl !== nextUrl) {
    window.history.replaceState(window.history.state, "", nextUrl);
  }
}

export function CariSekolahClient({
  provinsiList,
  totalNasional,
}: CariSekolahClientProps) {
  const searchParams = useSearchParams();

  const [sekolah, setSekolah] = useState<SekolahItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
  const [provinsi, setProvinsi] = useState(
    () => searchParams.get("prov") ?? searchParams.get("provinsi") ?? ""
  );
  const [kabkota, setKabkota] = useState(() => {
    const p = searchParams.get("prov") ?? searchParams.get("provinsi") ?? "";
    return p ? (searchParams.get("kab") ?? "") : "";
  });
  const [kecamatan, setKecamatan] = useState(() => {
    const p = searchParams.get("prov") ?? searchParams.get("provinsi") ?? "";
    const k = p ? (searchParams.get("kab") ?? "") : "";
    return p && k ? (searchParams.get("kec") ?? "") : "";
  });
  const [jenjang, setJenjang] = useState<string>(() => {
    const raw = (searchParams.get("jenjang") ?? "").toUpperCase();
    return ALLOWED_JENJANG.has(raw) ? raw : "";
  });
  const [status, setStatus] = useState<string>(() => {
    const raw = (searchParams.get("status") ?? "").toUpperCase();
    return ALLOWED_STATUS.has(raw) ? raw : "";
  });
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    fetch("/data/sekolah.json")
      .then((res) => {
        if (!res.ok) throw new Error(`Gagal memuat data (${res.status})`);
        return res.json() as Promise<SekolahItem[]>;
      })
      .then((data) => {
        if (active) setSekolah(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Gagal memuat daftar sekolah."
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  // Sinkronkan seluruh filter aktif ke URL (?q=&prov=&kab=&kec=&jenjang=&status=)
  useEffect(() => {
    syncFilterUrl({
      q: query,
      prov: provinsi,
      kab: kabkota,
      kec: kecamatan,
      jenjang,
      status,
    });
  }, [query, provinsi, kabkota, kecamatan, jenjang, status]);

  // Opsi provinsi berjenjang langsung dari sekolah.json (hanya yang memiliki sekolah)
  const provinsiOptions = useMemo(() => {
    if (!sekolah) return provinsiList;
    const set = new Set<string>();
    for (const item of sekolah) {
      if (item.provinsi) set.add(item.provinsi);
    }
    return [...set].sort((a, b) => a.localeCompare(b, "id"));
  }, [sekolah, provinsiList]);

  // Opsi kabupaten/kota hanya dari provinsi terpilih dan memiliki sekolah
  const kabkotaOptions = useMemo(() => {
    if (!provinsi) return [];
    if (!sekolah) return kabkota ? [kabkota] : [];
    const set = new Set<string>();
    for (const item of sekolah) {
      if (item.provinsi === provinsi && item.kabkota) {
        set.add(item.kabkota);
      }
    }
    return [...set].sort((a, b) => a.localeCompare(b, "id"));
  }, [sekolah, provinsi, kabkota]);

  // Opsi kecamatan hanya dari provinsi + kab/kota terpilih dan memiliki sekolah
  const kecamatanOptions = useMemo(() => {
    if (!provinsi || !kabkota) return [];
    if (!sekolah) return kecamatan ? [kecamatan] : [];
    const set = new Set<string>();
    for (const item of sekolah) {
      if (
        item.provinsi === provinsi &&
        item.kabkota === kabkota &&
        item.kecamatan
      ) {
        set.add(item.kecamatan);
      }
    }
    return [...set].sort((a, b) => a.localeCompare(b, "id"));
  }, [sekolah, provinsi, kabkota, kecamatan]);

  const filtered = useMemo(() => {
    if (!sekolah) return [];
    const q = query.trim().toLowerCase();

    return sekolah.filter((item) => {
      if (provinsi && item.provinsi !== provinsi) return false;
      if (provinsi && kabkota && item.kabkota !== kabkota) return false;
      if (provinsi && kabkota && kecamatan && item.kecamatan !== kecamatan) {
        return false;
      }
      if (status && item.status !== status) return false;
      if (jenjang && !item.jenjang.includes(jenjang)) return false;

      if (q) {
        const haystack = `${item.nama} ${item.id} ${item.kabkota} ${item.kecamatan} ${item.provinsi} ${item.alamat} ${item.kelurahan}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [sekolah, query, provinsi, kabkota, kecamatan, jenjang, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const hasActiveFilter = Boolean(
    query.trim() || provinsi || kabkota || kecamatan || jenjang || status
  );

  const handleProvinsiChange = (nextProv: string) => {
    setProvinsi(nextProv);
    setKabkota("");
    setKecamatan("");
    setPage(1);
  };

  const handleKabkotaChange = (nextKab: string) => {
    setKabkota(nextKab);
    setKecamatan("");
    setPage(1);
  };

  const handleKecamatanChange = (nextKec: string) => {
    setKecamatan(nextKec);
    setPage(1);
  };

  const resetFilters = () => {
    setQuery("");
    setProvinsi("");
    setKabkota("");
    setKecamatan("");
    setJenjang("");
    setStatus("");
    setPage(1);
  };

  return (
    <div>
      {/* Panel kontrol pencarian & filter berjenjang */}
      <section
        aria-label="Filter pencarian sekolah"
        className="glass p-5 sm:p-6 lg:p-9"
      >
        <div>
          <label
            htmlFor="cari-kata-kunci"
            className="block text-sm font-semibold text-cream"
          >
            Nama sekolah, NPSN, alamat, kelurahan, atau kecamatan
          </label>
          <input
            id="cari-kata-kunci"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Contoh: SLBN 1, 20109970, Coblong, Bandung..."
            className="glass-input mt-2 w-full px-4 py-2.5 text-sm"
          />
        </div>

        {/* Filter wilayah bertingkat: Provinsi -> Kab/Kota -> Kecamatan */}
        <div className="mt-5 grid gap-4 md:grid-cols-3 lg:gap-5">
          <div>
            <label
              htmlFor="filter-provinsi"
              className="block text-sm font-semibold text-cream"
            >
              Provinsi
            </label>
            <select
              id="filter-provinsi"
              value={provinsi}
              onChange={(e) => handleProvinsiChange(e.target.value)}
              className="glass-input mt-2 w-full px-4 py-2.5 text-sm"
            >
              <option value="">Semua provinsi</option>
              {provinsiOptions.map((prov) => (
                <option key={prov} value={prov}>
                  {prov}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-kabkota"
              className="block text-sm font-semibold text-cream"
            >
              Kabupaten / Kota
            </label>
            <select
              id="filter-kabkota"
              value={kabkota}
              disabled={!provinsi}
              onChange={(e) => handleKabkotaChange(e.target.value)}
              className="glass-input mt-2 w-full px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-55"
            >
              <option value="">
                {provinsi
                  ? "Semua kabupaten/kota"
                  : "Pilih provinsi terlebih dahulu"}
              </option>
              {kabkotaOptions.map((kab) => (
                <option key={kab} value={kab}>
                  {kab}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="filter-kecamatan"
              className="block text-sm font-semibold text-cream"
            >
              Kecamatan
            </label>
            <select
              id="filter-kecamatan"
              value={kecamatan}
              disabled={!provinsi || !kabkota}
              onChange={(e) => handleKecamatanChange(e.target.value)}
              className="glass-input mt-2 w-full px-4 py-2.5 text-sm disabled:cursor-not-allowed disabled:opacity-55"
            >
              <option value="">
                {kabkota
                  ? "Semua kecamatan"
                  : "Pilih kabupaten/kota terlebih dahulu"}
              </option>
              {kecamatanOptions.map((kec) => (
                <option key={kec} value={kec}>
                  {kec}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Chip pill filter jenjang & status */}
        <div className="mt-5 grid gap-5 border-t border-glass-border pt-5 lg:grid-cols-12">
          <fieldset className="lg:col-span-7">
            <legend className="text-sm font-semibold text-cream">
              Filter jenjang
            </legend>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {JENJANG_OPTIONS.map((opt) => {
                const active = jenjang === opt.value;
                return (
                  <button
                    key={opt.value || "all-jenjang"}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setJenjang(opt.value);
                      setPage(1);
                    }}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "border-btn-bg bg-btn-bg text-btn-ink"
                        : "border-glass-border-subtle bg-bg-base/55 text-cream hover:border-glass-border-strong hover:bg-bg-base/75"
                    }`}
                  >
                    {active && <span aria-hidden="true">✓</span>}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <fieldset className="lg:col-span-5">
            <legend className="text-sm font-semibold text-cream">
              Filter status
            </legend>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {STATUS_OPTIONS.map((opt) => {
                const active = status === opt.value;
                return (
                  <button
                    key={opt.value || "all-status"}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setStatus(opt.value);
                      setPage(1);
                    }}
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "border-btn-bg bg-btn-bg text-btn-ink"
                        : "border-glass-border-subtle bg-bg-base/55 text-cream hover:border-glass-border-strong hover:bg-bg-base/75"
                    }`}
                  >
                    {active && <span aria-hidden="true">✓</span>}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-glass-border pt-4">
          <p className="text-sm text-cream-muted" aria-live="polite">
            {error ? (
              <span className="font-semibold text-cream">{error}</span>
            ) : sekolah === null ? (
              <span>
                Memuat data {idNumber.format(totalNasional)} SLB...
              </span>
            ) : (
              <span>
                Menampilkan{" "}
                <strong className="text-cream">
                  {idNumber.format(filtered.length)}
                </strong>{" "}
                dari {idNumber.format(sekolah.length)} SLB tercatat.
              </span>
            )}
          </p>

          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="btn-glass-pill text-xs"
            >
              Hapus semua filter
            </button>
          )}
        </div>
      </section>

      {/* Hasil pencarian memakai .glass-lite (ringan di HP, tanpa backdrop-filter) */}
      <section aria-label="Daftar sekolah hasil pencarian" className="mt-8">
        {error ? (
          <div className="glass-lite border-l-4 border-sand p-6 text-sm text-cream">
            Terjadi kendala saat memuat data sekolah: {error}. Muat ulang
            halaman untuk mencoba lagi.
          </div>
        ) : sekolah === null ? (
          <div className="glass-lite divide-y divide-[rgba(244,237,224,0.14)] px-5 sm:px-7">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="py-5" aria-hidden="true">
                <div className="h-5 w-1/2 rounded bg-cream/15" />
                <div className="mt-2.5 h-3.5 w-1/4 rounded bg-cream/10" />
                <div className="mt-3 h-4 w-3/4 rounded bg-cream/10" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass p-5 sm:p-6 lg:p-9">
            <h2 className="text-2xl text-cream">
              Tidak ada sekolah yang cocok
            </h2>
            <p className="mt-2 max-w-[52ch] text-sm text-cream-muted">
              Coba ubah kata kunci pencarian atau longgarkan filter provinsi,
              kabupaten/kota, kecamatan, jenjang, dan status.
            </p>
            <p className="mt-3 text-sm text-cream-muted">
              Tahu sekolah yang belum tercatat?{" "}
              <Link
                href="/lapor"
                className="inline-flex min-h-11 items-center font-semibold text-cream underline decoration-glass-border-strong underline-offset-4 hover:decoration-warm"
              >
                Laporkan.
              </Link>
            </p>
            {hasActiveFilter && (
              <div className="mt-4">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="btn-glass-pill text-sm"
                >
                  Tampilkan semua sekolah
                </button>
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Daftar baris vertikal di dalam satu panel .glass-lite, tanpa kartu identik atau badge */}
            <div className="glass-lite px-5 sm:px-7">
              <ul className="divide-y divide-[rgba(244,237,224,0.14)]">
                {pageItems.map((item, idx) => {
                  const hasCoord =
                    typeof item.lat === "number" &&
                    typeof item.lon === "number";
                  const wilayahParts = [
                    item.kelurahan,
                    item.kecamatan,
                    item.kabkota,
                    item.provinsi,
                  ].filter(Boolean);
                  const alamatLengkap = [item.alamat, ...wilayahParts]
                    .filter(Boolean)
                    .join(", ");
                  const statusLabel =
                    item.status === "NEGERI" ? "Negeri" : "Swasta";
                  const jenjangLabel = item.jenjang.join(", ");
                  const metaLine = [
                    statusLabel,
                    jenjangLabel,
                    `NPSN ${item.id}`,
                  ]
                    .filter(Boolean)
                    .join(" · ");
                  const kemendikdasmenUrl =
                    item.detail_url && item.detail_url.startsWith("/")
                      ? `${KEMENDIKDASMEN_BASE}${item.detail_url}`
                      : null;
                  const cardDelay = idx < 8 ? `${idx * 40}ms` : "0ms";

                  return (
                    <li
                      key={item.id}
                      style={{ "--card-delay": cardDelay } as CSSProperties}
                      className="cari-card-enter flex flex-col gap-3 py-5 md:flex-row md:items-start md:justify-between md:gap-8"
                    >
                      {/* Kiri: nama sekolah, baris status & jenjang polos, alamat, telepon tetap */}
                      <div className="min-w-0 flex-1">
                        <h2 className="font-serif text-[22px] leading-snug text-cream">
                          {item.nama}
                        </h2>

                        <p className="mt-1 text-xs font-medium text-cream-muted tabular-nums">
                          {metaLine}
                        </p>

                        {alamatLengkap && (
                          <p className="mt-2 text-sm text-cream-muted">
                            {alamatLengkap}
                          </p>
                        )}

                        {item.telepon && (
                          <p className="mt-1 text-xs text-cream-muted">
                            Telepon:{" "}
                            <a
                              href={`tel:${item.telepon.replace(/[^+\d]/g, "")}`}
                              aria-label={`Hubungi telepon ${item.nama}: ${item.telepon}`}
                              className="inline-flex min-h-11 items-center font-semibold text-cream underline decoration-glass-border-strong underline-offset-4 hover:decoration-warm"
                            >
                              {item.telepon}
                            </a>
                          </p>
                        )}
                      </div>

                      {/* Kanan (desktop) / bawah alamat (HP): tautan teks bergaris bawah, target sentuh >= 44px */}
                      <div className="flex shrink-0 flex-wrap items-center gap-x-5 gap-y-1 text-sm md:flex-col md:items-end md:gap-y-0.5 md:text-right">
                        {hasCoord ? (
                          <a
                            href={`https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lon}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Lihat rute ke ${item.nama} di Google Maps`}
                            className="inline-flex min-h-11 items-center font-semibold text-cream underline decoration-glass-border-strong underline-offset-4 transition-colors hover:decoration-warm"
                          >
                            Lihat rute
                          </a>
                        ) : (
                          <>
                            <span className="inline-flex min-h-11 items-center text-xs text-cream-muted">
                              Lokasi belum ada di data
                            </span>
                            <Link
                              href={`/lapor?jenis=data_keliru&npsn=${encodeURIComponent(item.id)}&nama=${encodeURIComponent(item.nama)}`}
                              aria-label={`Laporkan lokasi untuk ${item.nama}`}
                              className="inline-flex min-h-11 items-center text-sm font-semibold text-cream underline decoration-glass-border-strong underline-offset-4 transition-colors hover:decoration-warm"
                            >
                              Laporkan lokasi
                            </Link>
                          </>
                        )}

                        {kemendikdasmenUrl && (
                          <a
                            href={kemendikdasmenUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Profil resmi ${item.nama} di Referensi Data Kemendikdasmen`}
                            className="inline-flex min-h-11 items-center text-sm text-cream-muted underline decoration-glass-border-strong underline-offset-4 transition-colors hover:text-cream hover:decoration-warm"
                          >
                            Profil resmi
                          </a>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Paginasi */}
            {totalPages > 1 && (
              <nav
                aria-label="Navigasi halaman hasil pencarian"
                className="glass-lite mt-8 flex flex-wrap items-center justify-between gap-4 px-5 py-4"
              >
                <p className="text-sm text-cream-muted">
                  Halaman{" "}
                  <strong className="text-cream">
                    {idNumber.format(currentPage)}
                  </strong>{" "}
                  dari {idNumber.format(totalPages)}
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      const reduced =
                        window.matchMedia("(prefers-reduced-motion: reduce)")
                          .matches ||
                        document.documentElement.getAttribute(
                          "data-a11y-motion"
                        ) === "reduce";
                      window.scrollTo({
                        top: 0,
                        behavior: reduced ? "auto" : "smooth",
                      });
                    }}
                    className="btn-glass-pill text-sm disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Sebelumnya
                  </button>
                  <button
                    type="button"
                    disabled={currentPage >= totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      const reduced =
                        window.matchMedia("(prefers-reduced-motion: reduce)")
                          .matches ||
                        document.documentElement.getAttribute(
                          "data-a11y-motion"
                        ) === "reduce";
                      window.scrollTo({
                        top: 0,
                        behavior: reduced ? "auto" : "smooth",
                      });
                    }}
                    className="btn-glass-pill text-sm disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    Berikutnya
                  </button>
                </div>
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}
