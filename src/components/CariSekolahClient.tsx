"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { ArrowCircleIcon } from "@/components/ArrowCircleIcon";
import type { SekolahItem } from "@/lib/data";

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

const PAGE_SIZE = 24;
const idNumber = new Intl.NumberFormat("id-ID");

export function CariSekolahClient({
  provinsiList,
  totalNasional,
}: CariSekolahClientProps) {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";
  const initialProv = searchParams.get("provinsi") ?? "";

  return (
    <CariSekolahInner
      key={`${initialQ}|${initialProv}`}
      provinsiList={provinsiList}
      totalNasional={totalNasional}
      initialQ={initialQ}
      initialProv={initialProv}
    />
  );
}

interface CariSekolahInnerProps extends CariSekolahClientProps {
  initialQ: string;
  initialProv: string;
}

function CariSekolahInner({
  provinsiList,
  totalNasional,
  initialQ,
  initialProv,
}: CariSekolahInnerProps) {
  const [sekolah, setSekolah] = useState<SekolahItem[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [query, setQuery] = useState(initialQ);
  const [provinsi, setProvinsi] = useState(initialProv);
  const [jenjang, setJenjang] = useState<string>("");
  const [status, setStatus] = useState<string>("");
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

  const filtered = useMemo(() => {
    if (!sekolah) return [];
    const q = query.trim().toLowerCase();

    return sekolah.filter((item) => {
      if (provinsi && item.provinsi !== provinsi) return false;
      if (status && item.status !== status) return false;
      if (jenjang && !item.jenjang.includes(jenjang)) return false;

      if (q) {
        const haystack = `${item.nama} ${item.id} ${item.kabkota} ${item.kecamatan} ${item.provinsi} ${item.alamat} ${item.kelurahan}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [sekolah, query, provinsi, jenjang, status]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);

  const pageItems = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    return filtered.slice(start, start + PAGE_SIZE);
  }, [filtered, currentPage]);

  const hasActiveFilter = Boolean(
    query.trim() || provinsi || jenjang || status
  );

  const resetFilters = () => {
    setQuery("");
    setProvinsi("");
    setJenjang("");
    setStatus("");
    setPage(1);
  };

  return (
    <div>
      {/* Panel kontrol pencarian & filter pill kaca */}
      <section
        aria-label="Filter pencarian sekolah"
        className="glass p-5 sm:p-6 lg:p-9"
      >
        <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-7">
            <label
              htmlFor="cari-kata-kunci"
              className="block text-sm font-semibold text-cream"
            >
              Nama sekolah, NPSN, atau kabupaten/kota
            </label>
            <input
              id="cari-kata-kunci"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Contoh: SLBN 1, 20109970, Bandung..."
              className="glass-input mt-2 w-full px-4 py-2.5 text-sm"
            />
          </div>

          <div className="lg:col-span-5">
            <label
              htmlFor="filter-provinsi"
              className="block text-sm font-semibold text-cream"
            >
              Provinsi
            </label>
            <select
              id="filter-provinsi"
              value={provinsi}
              onChange={(e) => {
                setProvinsi(e.target.value);
                setPage(1);
              }}
              className="glass-input mt-2 w-full px-4 py-2.5 text-sm"
            >
              <option value="">Semua provinsi</option>
              {provinsiList.map((prov) => (
                <option key={prov} value={prov}>
                  {prov}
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
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "border-btn-bg bg-btn-bg text-btn-ink"
                        : "border-glass-border-strong bg-bg-base/55 text-cream hover:border-sand hover:bg-bg-base/75"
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
                    className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? "border-btn-bg bg-btn-bg text-btn-ink"
                        : "border-glass-border-strong bg-bg-base/55 text-cream hover:border-sand hover:bg-bg-base/75"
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
          <div className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="glass-lite h-48 p-6"
                aria-hidden="true"
              >
                <div className="h-5 w-2/3 rounded-full bg-cream/15" />
                <div className="mt-3 h-4 w-1/3 rounded-full bg-cream/10" />
                <div className="mt-5 h-4 w-full rounded-full bg-cream/10" />
                <div className="mt-2 h-4 w-4/5 rounded-full bg-cream/10" />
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
              jenjang, dan status.
            </p>
            <p className="mt-3 text-sm text-cream-muted">
              Tahu sekolah yang belum tercatat?{" "}
              <Link
                href="/lapor"
                className="inline-flex min-h-11 items-center font-semibold text-cream underline underline-offset-4 hover:text-sand"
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
            <ul className="grid gap-5 md:grid-cols-2 lg:gap-6">
              {pageItems.map((item, idx) => {
                const hasCoord =
                  typeof item.lat === "number" && typeof item.lon === "number";
                const wilayahParts = [
                  item.kelurahan,
                  item.kecamatan,
                  item.kabkota,
                  item.provinsi,
                ].filter(Boolean);
                const cardDelay = idx < 8 ? `${idx * 40}ms` : "0ms";

                return (
                  <li
                    key={item.id}
                    style={{ "--card-delay": cardDelay } as CSSProperties}
                    className="cari-card-enter glass-lite flex flex-col justify-between p-5 sm:p-6"
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h2 className="font-serif text-xl text-cream">
                          {item.nama}
                        </h2>
                        <span className="shrink-0 rounded-full bg-badge px-3 py-1 text-xs font-semibold text-cream">
                          {item.status === "NEGERI" ? "Negeri" : "Swasta"}
                        </span>
                      </div>

                      <p className="mt-1.5 text-xs text-cream-muted">
                        NPSN: <span className="tabular-nums">{item.id}</span>
                      </p>

                      {/* Jenjang */}
                      {item.jenjang.length > 0 && (
                        <div
                          className="mt-3 flex flex-wrap gap-1.5"
                          aria-label="Jenjang layanan"
                        >
                          {item.jenjang.map((j) => (
                            <span
                              key={j}
                              className="rounded-full border border-glass-border-strong bg-bg-base/55 px-2.5 py-0.5 text-xs font-semibold text-cream"
                            >
                              {j}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Alamat & wilayah */}
                      <div className="mt-4 space-y-1 text-sm text-cream-muted">
                        {item.alamat && (
                          <p className="text-cream">{item.alamat}</p>
                        )}
                        {wilayahParts.length > 0 && (
                          <p>{wilayahParts.join(", ")}</p>
                        )}
                      </div>
                    </div>

                    {/* Aksi: rute Google Maps & telepon */}
                    <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-glass-border pt-4 text-sm">
                      {hasCoord ? (
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lon}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-primary-pill text-xs"
                        >
                          <span>Buka rute di Google Maps</span>
                          <ArrowCircleIcon />
                        </a>
                      ) : (
                        <span className="inline-flex min-h-11 items-center rounded-full border border-glass-border px-3.5 text-xs text-cream-muted">
                          Lokasi belum tersedia di data
                        </span>
                      )}

                      {item.telepon && (
                        <div className="w-full pt-1 text-xs text-cream-muted">
                          <span>
                            Telepon sekolah (sesuai data Kemendikdasmen):{" "}
                          </span>
                          <a
                            href={`tel:${item.telepon.replace(/[^+\d]/g, "")}`}
                            className="inline-flex min-h-11 items-center font-semibold text-cream underline underline-offset-4 hover:text-sand"
                          >
                            {item.telepon}
                          </a>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>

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
                      window.scrollTo({ top: 0, behavior: "smooth" });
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
                      window.scrollTo({ top: 0, behavior: "smooth" });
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
