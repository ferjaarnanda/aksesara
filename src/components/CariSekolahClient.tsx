"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import type { SekolahItem } from "@/lib/data";

interface CariSekolahClientProps {
  provinsiList: string[];
  totalNasional: number;
}

const JENJANG_OPTIONS = ["TKLB", "SDLB", "SMPLB", "SMLB"] as const;
const STATUS_OPTIONS = ["", "NEGERI", "SWASTA"] as const;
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
      {/* Form filter & pencarian */}
      <section
        aria-label="Filter pencarian sekolah"
        className="border border-border bg-surface p-4 sm:p-6"
      >
        <div className="grid gap-4 md:grid-cols-12">
          <div className="md:col-span-5">
            <label
              htmlFor="cari-kata-kunci"
              className="block text-sm font-semibold text-ink"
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
              className="mt-1.5 min-h-11 w-full rounded-sm border border-ink bg-bg px-3 py-2 text-sm text-ink placeholder:text-ink-muted"
            />
          </div>

          <div className="md:col-span-3">
            <label
              htmlFor="filter-provinsi"
              className="block text-sm font-semibold text-ink"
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
              className="mt-1.5 min-h-11 w-full rounded-sm border border-ink bg-bg px-3 py-2 text-sm text-ink"
            >
              <option value="">Semua provinsi</option>
              {provinsiList.map((prov) => (
                <option key={prov} value={prov}>
                  {prov}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="filter-jenjang"
              className="block text-sm font-semibold text-ink"
            >
              Jenjang
            </label>
            <select
              id="filter-jenjang"
              value={jenjang}
              onChange={(e) => {
                setJenjang(e.target.value);
                setPage(1);
              }}
              className="mt-1.5 min-h-11 w-full rounded-sm border border-ink bg-bg px-3 py-2 text-sm text-ink"
            >
              <option value="">Semua jenjang</option>
              {JENJANG_OPTIONS.map((j) => (
                <option key={j} value={j}>
                  {j}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-2">
            <label
              htmlFor="filter-status"
              className="block text-sm font-semibold text-ink"
            >
              Status
            </label>
            <select
              id="filter-status"
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="mt-1.5 min-h-11 w-full rounded-sm border border-ink bg-bg px-3 py-2 text-sm text-ink"
            >
              {STATUS_OPTIONS.map((st) => (
                <option key={st || "all"} value={st}>
                  {st === ""
                    ? "Semua status"
                    : st === "NEGERI"
                      ? "Negeri"
                      : "Swasta"}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border-soft pt-4">
          <p className="text-sm text-ink-muted" aria-live="polite">
            {error ? (
              <span className="font-semibold text-accent">{error}</span>
            ) : sekolah === null ? (
              <span>
                Memuat data {idNumber.format(totalNasional)} SLB...
              </span>
            ) : (
              <span>
                Menampilkan{" "}
                <strong className="text-ink">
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
              className="min-h-11 rounded-sm border border-ink bg-bg px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-muted"
            >
              Hapus semua filter
            </button>
          )}
        </div>
      </section>

      {/* Hasil pencarian */}
      <section aria-label="Daftar sekolah hasil pencarian" className="mt-8">
        {error ? (
          <div className="border-l-4 border-accent bg-surface p-5 text-sm text-ink">
            Terjadi kendala saat memuat data sekolah: {error}. Muat ulang
            halaman untuk mencoba lagi.
          </div>
        ) : sekolah === null ? (
          <div className="grid gap-4 md:grid-cols-2">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="h-44 border border-border-soft bg-surface p-5"
                aria-hidden="true"
              >
                <div className="h-5 w-2/3 bg-surface-muted" />
                <div className="mt-3 h-4 w-1/2 bg-surface-muted" />
                <div className="mt-4 h-4 w-full bg-surface-muted" />
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="border border-border bg-surface p-6">
            <h2 className="text-xl text-ink">Tidak ada sekolah yang cocok</h2>
            <p className="mt-2 text-sm text-ink-muted">
              Coba ubah kata kunci pencarian atau longgarkan filter provinsi,
              jenjang, dan status.
            </p>
          </div>
        ) : (
          <>
            <ul className="grid gap-4 md:grid-cols-2">
              {pageItems.map((item) => {
                const hasCoord =
                  typeof item.lat === "number" && typeof item.lon === "number";
                const wilayahParts = [
                  item.kelurahan,
                  item.kecamatan,
                  item.kabkota,
                  item.provinsi,
                ].filter(Boolean);

                return (
                  <li
                    key={item.id}
                    className="flex flex-col justify-between border border-border bg-surface p-5"
                  >
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h2 className="font-serif text-lg text-ink">
                          {item.nama}
                        </h2>
                        <span className="shrink-0 rounded-sm border border-ink px-2 py-0.5 text-xs font-semibold text-ink">
                          {item.status === "NEGERI" ? "Negeri" : "Swasta"}
                        </span>
                      </div>

                      <p className="mt-1 text-xs text-ink-muted">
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
                              className="rounded-sm bg-surface-muted px-2 py-0.5 text-xs font-semibold text-ink"
                            >
                              {j}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Alamat & wilayah */}
                      <div className="mt-3 space-y-1 text-sm text-ink-muted">
                        {item.alamat && (
                          <p className="text-ink">{item.alamat}</p>
                        )}
                        {wilayahParts.length > 0 && (
                          <p>{wilayahParts.join(", ")}</p>
                        )}
                      </div>
                    </div>

                    {/* Aksi: rute Google Maps & telepon */}
                    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-border-soft pt-3 text-sm">
                      {hasCoord ? (
                        <a
                          href={`https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lon}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-11 items-center rounded-sm border border-accent bg-accent px-3.5 py-2 text-xs font-semibold text-accent-ink hover:bg-accent-hover"
                        >
                          Buka rute di Google Maps
                        </a>
                      ) : (
                        <span className="inline-flex min-h-11 items-center text-xs text-ink-muted">
                          Lokasi belum tersedia di data
                        </span>
                      )}

                      {item.telepon && (
                        <a
                          href={`tel:${item.telepon.replace(/[^+\d]/g, "")}`}
                          className="inline-flex min-h-11 items-center rounded-sm border border-ink bg-bg px-3.5 py-2 text-xs font-semibold text-ink hover:bg-surface-muted"
                        >
                          Telp: {item.telepon}
                        </a>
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
                className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-border pt-6"
              >
                <p className="text-sm text-ink-muted">
                  Halaman{" "}
                  <strong className="text-ink">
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
                    className="min-h-11 rounded-sm border border-ink bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-45"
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
                    className="min-h-11 rounded-sm border border-ink bg-surface px-4 py-2 text-sm font-semibold text-ink hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-45"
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
