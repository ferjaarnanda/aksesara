"use client";

import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowCircleIcon } from "@/components/ArrowCircleIcon";
import type { SekolahItem } from "@/lib/data";

interface PetaMapClientProps {
  totalSekolah: number;
  sekolahDenganKoordinat: number;
  sekolahTanpaKoordinat: number;
}

interface RegionOption {
  key: string;
  label: string;
  level: "provinsi" | "kabkota";
  provinsi: string;
  kabkota?: string;
  count: number;
  bounds: [number, number, number, number]; // [minLon, minLat, maxLon, maxLat]
}

const STYLE_URL = "https://tiles.openfreemap.org/styles/dark";
const INDONESIA_BOUNDS: [[number, number], [number, number]] = [
  [95.0, -11.0],
  [141.0, 6.0],
];
const LIST_PAGE_SIZE = 24;
const idNumber = new Intl.NumberFormat("id-ID");

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export default function PetaMapClient({
  totalSekolah,
  sekolahDenganKoordinat,
  sekolahTanpaKoordinat,
}: PetaMapClientProps) {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const detailCardRef = useRef<HTMLDivElement>(null);

  const [sekolahAll, setSekolahAll] = useState<SekolahItem[] | null>(null);
  const [dataError, setDataError] = useState<string | null>(null);
  const [mapError, setMapError] = useState<string | null>(null);
  const [mapReady, setMapReady] = useState(false);

  const [regionQuery, setRegionQuery] = useState("");
  const [selectedRegionKey, setSelectedRegionKey] = useState("");
  const [selectedSchool, setSelectedSchool] = useState<SekolahItem | null>(
    null
  );
  const [showList, setShowList] = useState(false);
  const [listPage, setListPage] = useState(1);

  // Muat data sekolah.json secara lazy di klien
  useEffect(() => {
    let active = true;
    fetch("/data/sekolah.json")
      .then((res) => {
        if (!res.ok) throw new Error(`Gagal memuat data (${res.status})`);
        return res.json() as Promise<SekolahItem[]>;
      })
      .then((data) => {
        if (active) setSekolahAll(data);
      })
      .catch((err: unknown) => {
        if (active) {
          setDataError(
            err instanceof Error
              ? err.message
              : "Gagal memuat data koordinat sekolah."
          );
        }
      });
    return () => {
      active = false;
    };
  }, []);

  // Hanya sekolah berkoordinat valid yang masuk peta
  const sekolahWithCoord = useMemo(() => {
    if (!sekolahAll) return [];
    return sekolahAll.filter(
      (s): s is SekolahItem & { lat: number; lon: number } =>
        typeof s.lat === "number" && typeof s.lon === "number"
    );
  }, [sekolahAll]);

  const schoolById = useMemo(() => {
    const map = new Map<string, SekolahItem>();
    for (const s of sekolahWithCoord) {
      map.set(s.id, s);
    }
    return map;
  }, [sekolahWithCoord]);

  // Hitung daftar wilayah (provinsi & kab/kota) beserta bounding box dari titik sekolah nyata
  const regionOptions = useMemo<RegionOption[]>(() => {
    const provAcc = new Map<
      string,
      { label: string; count: number; bounds: [number, number, number, number] }
    >();
    const kabAcc = new Map<
      string,
      {
        label: string;
        provinsi: string;
        kabkota: string;
        count: number;
        bounds: [number, number, number, number];
      }
    >();

    for (const s of sekolahWithCoord) {
      // Provinsi
      const pKey = `prov:${s.provinsi}`;
      const existingP = provAcc.get(pKey);
      if (!existingP) {
        provAcc.set(pKey, {
          label: s.provinsi,
          count: 1,
          bounds: [s.lon, s.lat, s.lon, s.lat],
        });
      } else {
        existingP.count += 1;
        existingP.bounds[0] = Math.min(existingP.bounds[0], s.lon);
        existingP.bounds[1] = Math.min(existingP.bounds[1], s.lat);
        existingP.bounds[2] = Math.max(existingP.bounds[2], s.lon);
        existingP.bounds[3] = Math.max(existingP.bounds[3], s.lat);
      }

      // Kab/Kota
      const kKey = `kab:${s.provinsi}|${s.kabkota}`;
      const existingK = kabAcc.get(kKey);
      if (!existingK) {
        kabAcc.set(kKey, {
          label: `${s.kabkota}, ${s.provinsi}`,
          provinsi: s.provinsi,
          kabkota: s.kabkota,
          count: 1,
          bounds: [s.lon, s.lat, s.lon, s.lat],
        });
      } else {
        existingK.count += 1;
        existingK.bounds[0] = Math.min(existingK.bounds[0], s.lon);
        existingK.bounds[1] = Math.min(existingK.bounds[1], s.lat);
        existingK.bounds[2] = Math.max(existingK.bounds[2], s.lon);
        existingK.bounds[3] = Math.max(existingK.bounds[3], s.lat);
      }
    }

    const provList: RegionOption[] = [...provAcc.entries()]
      .map(([key, v]) => ({
        key,
        label: v.label,
        level: "provinsi" as const,
        provinsi: v.label,
        count: v.count,
        bounds: v.bounds,
      }))
      .sort((a, b) => a.label.localeCompare(b.label, "id"));

    const kabList: RegionOption[] = [...kabAcc.entries()]
      .map(([key, v]) => ({
        key,
        label: v.label,
        level: "kabkota" as const,
        provinsi: v.provinsi,
        kabkota: v.kabkota,
        count: v.count,
        bounds: v.bounds,
      }))
      .sort((a, b) => a.label.localeCompare(b.label, "id"));

    return [...provList, ...kabList];
  }, [sekolahWithCoord]);

  const filteredRegions = useMemo(() => {
    const q = regionQuery.trim().toLowerCase();
    if (!q) return [];
    return regionOptions
      .filter((r) => r.label.toLowerCase().includes(q))
      .slice(0, 8);
  }, [regionOptions, regionQuery]);

  const activeRegion = useMemo(
    () => regionOptions.find((r) => r.key === selectedRegionKey) ?? null,
    [regionOptions, selectedRegionKey]
  );

  // Daftar sekolah untuk wilayah terpilih (dipakai alternatif teks "Tampilkan sebagai daftar")
  const schoolsInRegion = useMemo(() => {
    if (!activeRegion) return sekolahWithCoord;
    if (activeRegion.level === "provinsi") {
      return sekolahWithCoord.filter(
        (s) => s.provinsi === activeRegion.provinsi
      );
    }
    return sekolahWithCoord.filter(
      (s) =>
        s.provinsi === activeRegion.provinsi &&
        s.kabkota === activeRegion.kabkota
    );
  }, [sekolahWithCoord, activeRegion]);

  // Fokuskan peta ke bounding box wilayah
  const focusRegion = useCallback(
    (region: RegionOption | null) => {
      setSelectedRegionKey(region?.key ?? "");
      setRegionQuery(region ? region.label : "");
      setListPage(1);

      const map = mapRef.current;
      if (!map) return;

      const duration = prefersReducedMotion() ? 0 : 700;
      if (!region) {
        map.fitBounds(INDONESIA_BOUNDS, { padding: 28, duration });
        return;
      }

      const [minLon, minLat, maxLon, maxLat] = region.bounds;
      if (
        Math.abs(maxLon - minLon) < 0.005 &&
        Math.abs(maxLat - minLat) < 0.005
      ) {
        map.easeTo({
          center: [minLon, minLat],
          zoom: 13,
          duration,
        });
      } else {
        map.fitBounds(
          [
            [minLon, minLat],
            [maxLon, maxLat],
          ],
          { padding: 56, maxZoom: 13, duration }
        );
      }
    },
    []
  );

  // Inisialisasi MapLibre GL JS
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    let map: maplibregl.Map;
    try {
      maplibregl.setWorkerUrl("/vendor/maplibre-gl-worker.js");
      map = new maplibregl.Map({
        container,
        style: STYLE_URL,
        center: [118.0, -2.5],
        zoom: 4,
        minZoom: 3,
        maxZoom: 18,
        attributionControl: false,
      });
    } catch {
      queueMicrotask(() => {
        setMapError(
          "Peramban tidak mendukung WebGL untuk menampilkan peta interaktif."
        );
      });
      return;
    }

    mapRef.current = map;

    map.addControl(
      new maplibregl.AttributionControl({
        compact: true,
        customAttribution:
          '<a href="https://openfreemap.org" target="_blank" rel="noopener noreferrer">OpenFreeMap</a> &copy; <a href="https://www.openmaptiles.org/" target="_blank" rel="noopener noreferrer">OpenMapTiles</a> &middot; Data &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>',
      }),
      "bottom-right"
    );

    map.addControl(
      new maplibregl.NavigationControl({ showCompass: false }),
      "top-right"
    );

    let styleLoaded = false;

    const handleStyleReady = () => {
      if (styleLoaded) return;
      styleLoaded = true;
      setMapReady(true);
      setMapError(null);
      map.fitBounds(INDONESIA_BOUNDS, {
        padding: 24,
        duration: 0,
      });
    };

    map.on("style.load", handleStyleReady);
    map.on("load", handleStyleReady);

    map.on("error", () => {
      if (!styleLoaded) {
        setMapError(
          "Gagal memuat tile peta dari OpenFreeMap. Periksa koneksi internet Anda atau gunakan tampilan daftar teks di bawah."
        );
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
      setMapReady(false);
    };
  }, []);

  // Pasang source & layer klaster setelah peta dan data siap
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !mapReady || sekolahWithCoord.length === 0) return;

    const geojson: GeoJSON.FeatureCollection<GeoJSON.Point> = {
      type: "FeatureCollection",
      features: sekolahWithCoord.map((s) => ({
        type: "Feature",
        geometry: {
          type: "Point",
          coordinates: [s.lon, s.lat],
        },
        properties: {
          id: s.id,
          nama: s.nama,
          status: s.status,
        },
      })),
    };

    const existingSource = map.getSource("slb-points") as
      | maplibregl.GeoJSONSource
      | undefined;
    if (existingSource) {
      existingSource.setData(geojson);
      return;
    }

    map.addSource("slb-points", {
      type: "geojson",
      data: geojson,
      cluster: true,
      clusterMaxZoom: 12,
      clusterRadius: 48,
    });

    // Lingkaran klaster (pasir -> krem, kontras jelas di atas peta gelap)
    map.addLayer({
      id: "clusters",
      type: "circle",
      source: "slb-points",
      filter: ["has", "point_count"],
      paint: {
        "circle-color": [
          "step",
          ["get", "point_count"],
          "#C7B29D",
          25,
          "#DACCB7",
          100,
          "#F4EDE0",
        ],
        "circle-radius": [
          "step",
          ["get", "point_count"],
          18,
          25,
          23,
          100,
          29,
        ],
        "circle-stroke-width": 2,
        "circle-stroke-color": "#1B2024",
      },
    });

    // Angka klaster (memakai font terverifikasi di OpenFreeMap dark: Noto Sans Regular)
    map.addLayer({
      id: "cluster-count",
      type: "symbol",
      source: "slb-points",
      filter: ["has", "point_count"],
      layout: {
        "text-field": ["get", "point_count_abbreviated"],
        "text-font": ["Noto Sans Regular"],
        "text-size": 12,
      },
      paint: {
        "text-color": "#1B2024",
      },
    });

    // Titik sekolah individual
    map.addLayer({
      id: "unclustered-point",
      type: "circle",
      source: "slb-points",
      filter: ["!", ["has", "point_count"]],
      paint: {
        "circle-color": "#F4EDE0",
        "circle-radius": 7,
        "circle-stroke-width": 2.5,
        "circle-stroke-color": "#4A5D70",
      },
    });

    const handleClusterClick = async (
      e: maplibregl.MapLayerMouseEvent
    ) => {
      const features = map.queryRenderedFeatures(e.point, {
        layers: ["clusters"],
      });
      const feature = features[0];
      if (!feature || feature.geometry.type !== "Point") return;
      const clusterId = Number(feature.properties?.cluster_id);
      const source = map.getSource("slb-points") as
        | maplibregl.GeoJSONSource
        | undefined;
      if (!source || Number.isNaN(clusterId)) return;

      try {
        const zoom = await source.getClusterExpansionZoom(clusterId);
        map.easeTo({
          center: feature.geometry.coordinates as [number, number],
          zoom: Math.min(zoom, 15),
          duration: prefersReducedMotion() ? 0 : 450,
        });
      } catch {
        // Abaikan bila klaster sudah berubah
      }
    };

    const handlePointClick = (e: maplibregl.MapLayerMouseEvent) => {
      const feature = e.features?.[0];
      if (!feature || feature.geometry.type !== "Point") return;
      const id = String(feature.properties?.id ?? "");
      const school = schoolById.get(id) ?? null;
      if (school) {
        setSelectedSchool(school);
        map.easeTo({
          center: feature.geometry.coordinates as [number, number],
          duration: prefersReducedMotion() ? 0 : 350,
        });
        requestAnimationFrame(() => {
          detailCardRef.current?.focus();
        });
      }
    };

    const setPointer = () => {
      map.getCanvas().style.cursor = "pointer";
    };
    const clearPointer = () => {
      map.getCanvas().style.cursor = "";
    };

    map.on("click", "clusters", handleClusterClick);
    map.on("click", "unclustered-point", handlePointClick);
    map.on("mouseenter", "clusters", setPointer);
    map.on("mouseleave", "clusters", clearPointer);
    map.on("mouseenter", "unclustered-point", setPointer);
    map.on("mouseleave", "unclustered-point", clearPointer);

    return () => {
      map.off("click", "clusters", handleClusterClick);
      map.off("click", "unclustered-point", handlePointClick);
      map.off("mouseenter", "clusters", setPointer);
      map.off("mouseleave", "clusters", clearPointer);
      map.off("mouseenter", "unclustered-point", setPointer);
      map.off("mouseleave", "unclustered-point", clearPointer);
    };
  }, [mapReady, sekolahWithCoord, schoolById]);

  // Tutup kartu detail dengan tombol Escape
  useEffect(() => {
    if (!selectedSchool) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedSchool(null);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [selectedSchool]);

  const handleZoom = (delta: number) => {
    const map = mapRef.current;
    if (!map) return;
    map.easeTo({
      zoom: map.getZoom() + delta,
      duration: prefersReducedMotion() ? 0 : 250,
    });
  };

  const listTotalPages = Math.max(
    1,
    Math.ceil(schoolsInRegion.length / LIST_PAGE_SIZE)
  );
  const safeListPage = Math.min(listPage, listTotalPages);
  const visibleListItems = useMemo(() => {
    const start = (safeListPage - 1) * LIST_PAGE_SIZE;
    return schoolsInRegion.slice(start, start + LIST_PAGE_SIZE);
  }, [schoolsInRegion, safeListPage]);

  return (
    <div className="space-y-6">
      {/* Bilah cari pill kaca untuk memfokuskan peta ke provinsi / kab-kota */}
      <section
        aria-label="Fokuskan peta ke wilayah"
        className="glass p-4 sm:p-6"
      >
        <div className="grid gap-4 lg:grid-cols-12 lg:items-end">
          <div className="relative lg:col-span-5">
            <label
              htmlFor="peta-cari-wilayah"
              className="block text-sm font-semibold text-cream"
            >
              Cari provinsi atau kabupaten/kota
            </label>
            <input
              id="peta-cari-wilayah"
              type="search"
              value={regionQuery}
              onChange={(e) => {
                setRegionQuery(e.target.value);
                if (!e.target.value.trim()) {
                  focusRegion(null);
                }
              }}
              placeholder="Ketik misal: Jawa Barat, Bandung, Papua..."
              className="glass-input mt-2 w-full px-4 py-2.5 text-sm"
            />
            {filteredRegions.length > 0 &&
              regionQuery.trim() !== (activeRegion?.label ?? "") && (
                <ul
                  role="listbox"
                  aria-label="Saran wilayah peta"
                  className="glass-lite absolute right-0 left-0 z-30 mt-2 max-h-64 overflow-y-auto p-2"
                >
                  {filteredRegions.map((opt) => (
                    <li key={opt.key}>
                      <button
                        type="button"
                        onClick={() => focusRegion(opt)}
                        className="flex min-h-11 w-full items-center justify-between gap-2 rounded-full px-3.5 py-2 text-left text-sm text-cream hover:bg-cream/15"
                      >
                        <span>{opt.label}</span>
                        <span className="shrink-0 text-xs text-cream-muted">
                          {idNumber.format(opt.count)} titik
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
          </div>

          <div className="lg:col-span-4">
            <label
              htmlFor="peta-pilih-wilayah"
              className="block text-sm font-semibold text-cream"
            >
              Atau pilih dari daftar wilayah
            </label>
            <select
              id="peta-pilih-wilayah"
              value={selectedRegionKey}
              onChange={(e) => {
                const found =
                  regionOptions.find((r) => r.key === e.target.value) ?? null;
                focusRegion(found);
              }}
              className="glass-input mt-2 w-full px-4 py-2.5 text-sm"
            >
              <option value="">
                Seluruh Indonesia ({idNumber.format(sekolahDenganKoordinat)}{" "}
                titik)
              </option>
              <optgroup label="Provinsi">
                {regionOptions
                  .filter((r) => r.level === "provinsi")
                  .map((r) => (
                    <option key={r.key} value={r.key}>
                      {r.label} ({idNumber.format(r.count)})
                    </option>
                  ))}
              </optgroup>
              <optgroup label="Kabupaten / Kota">
                {regionOptions
                  .filter((r) => r.level === "kabkota")
                  .map((r) => (
                    <option key={r.key} value={r.key}>
                      {r.label} ({idNumber.format(r.count)})
                    </option>
                  ))}
              </optgroup>
            </select>
          </div>

          <div className="flex flex-wrap gap-2 lg:col-span-3 lg:justify-end">
            {activeRegion && (
              <button
                type="button"
                onClick={() => focusRegion(null)}
                className="btn-glass-pill text-xs"
              >
                Reset Indonesia
              </button>
            )}
            <button
              type="button"
              aria-expanded={showList}
              aria-controls="daftar-alternatif-peta"
              onClick={() => setShowList((prev) => !prev)}
              className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                showList
                  ? "border-btn-bg bg-btn-bg text-btn-ink"
                  : "border-glass-border-strong bg-bg-base/55 text-cream hover:border-sand"
              }`}
            >
              {showList && <span aria-hidden="true">✓</span>}
              <span>
                {showList ? "Sembunyikan daftar" : "Tampilkan sebagai daftar"}
              </span>
            </button>
          </div>
        </div>

        {/* Status wilayah & kontrol keyboard peta */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-glass-border pt-4 text-xs text-cream-muted">
          <p aria-live="polite">
            {activeRegion ? (
              <>
                Wilayah fokus:{" "}
                <strong className="text-cream">{activeRegion.label}</strong> (
                {idNumber.format(activeRegion.count)} SLB berkoordinat valid).
              </>
            ) : (
              <>
                Menampilkan{" "}
                <strong className="text-cream">
                  {idNumber.format(
                    sekolahWithCoord.length || sekolahDenganKoordinat
                  )}
                </strong>{" "}
                dari {idNumber.format(totalSekolah)} SLB yang memiliki koordinat
                valid. Klik klaster untuk memperbesar, klik titik untuk detail.
              </>
            )}
          </p>

          <div
            className="flex flex-wrap items-center gap-2"
            role="group"
            aria-label="Kontrol zoom peta dengan keyboard"
          >
            <button
              type="button"
              onClick={() => handleZoom(1.5)}
              className="btn-glass-pill min-h-11 px-3.5 text-xs"
              aria-label="Perbesar peta"
            >
              Perbesar (+)
            </button>
            <button
              type="button"
              onClick={() => handleZoom(-1.5)}
              className="btn-glass-pill min-h-11 px-3.5 text-xs"
              aria-label="Perkecil peta"
            >
              Perkecil (&minus;)
            </button>
          </div>
        </div>
      </section>

      {/* Panel kaca besar berisi kanvas MapLibre GL JS */}
      <section aria-label="Peta interaktif sebaran SLB" className="glass p-3 sm:p-4">
        <div className="relative overflow-hidden rounded-[20px] border border-glass-border bg-[#0c0c0c]">
          <div
            ref={mapContainerRef}
            role="application"
            aria-label="Peta sebaran Sekolah Luar Biasa Indonesia. Gunakan tombol panah untuk menggeser atau gunakan tombol Tampilkan sebagai daftar untuk akses teks penuh."
            className="min-h-[60svh] h-[64svh] w-full lg:h-[68svh]"
          />

          {/* Overlay pesan bila gagal memuat peta (offline / tanpa WebGL) */}
          {(mapError || dataError) && (
            <div
              role="alert"
              className="absolute inset-0 z-20 flex items-center justify-center bg-bg-base/90 p-6"
            >
              <div className="glass max-w-lg p-6 text-center">
                <h2 className="text-2xl text-cream">
                  Peta tidak dapat dimuat
                </h2>
                <p className="mt-3 text-sm text-cream-muted">
                  {mapError ?? dataError}
                </p>
                <div className="mt-6 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowList(true)}
                    className="btn-primary-pill text-sm"
                  >
                    <span>Tampilkan sebagai daftar</span>
                    <ArrowCircleIcon />
                  </button>
                  <Link href="/cari" className="btn-glass-pill text-sm">
                    Buka halaman Cari SLB
                  </Link>
                </div>
              </div>
            </div>
          )}

          {/* Kartu kaca detail sekolah saat titik diklik */}
          {selectedSchool && (
            <div
              ref={detailCardRef}
              tabIndex={-1}
              role="dialog"
              aria-label={`Detail ${selectedSchool.nama}`}
              className="glass absolute right-3 bottom-3 left-3 z-20 max-h-[82%] overflow-y-auto p-5 outline-none sm:top-4 sm:right-auto sm:bottom-auto sm:left-4 sm:w-[min(25rem,calc(100%-2rem))]"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="inline-flex rounded-full bg-badge px-2.5 py-0.5 text-xs font-semibold text-cream">
                    {selectedSchool.status === "NEGERI" ? "Negeri" : "Swasta"}
                  </span>
                  <h2 className="mt-2 font-serif text-xl text-cream">
                    {selectedSchool.nama}
                  </h2>
                  <p className="mt-1 text-xs text-cream-muted">
                    NPSN:{" "}
                    <span className="tabular-nums">{selectedSchool.id}</span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedSchool(null)}
                  className="btn-glass-pill min-h-11 shrink-0 px-3 text-xs"
                  aria-label="Tutup kartu detail sekolah"
                >
                  Tutup ✕
                </button>
              </div>

              {selectedSchool.jenjang.length > 0 && (
                <div
                  className="mt-3 flex flex-wrap gap-1.5"
                  aria-label="Jenjang layanan"
                >
                  {selectedSchool.jenjang.map((j) => (
                    <span
                      key={j}
                      className="rounded-full border border-glass-border-strong bg-bg-base/60 px-2.5 py-0.5 text-xs font-semibold text-cream"
                    >
                      {j}
                    </span>
                  ))}
                </div>
              )}

              <div className="mt-3 space-y-1 text-sm text-cream-muted">
                {selectedSchool.alamat && (
                  <p className="text-cream">{selectedSchool.alamat}</p>
                )}
                <p>
                  {[
                    selectedSchool.kelurahan,
                    selectedSchool.kecamatan,
                    selectedSchool.kabkota,
                    selectedSchool.provinsi,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>
                {selectedSchool.telepon && (
                  <p className="pt-1 text-xs text-cream">
                    Telepon: {selectedSchool.telepon}
                  </p>
                )}
              </div>

              <div className="mt-4 flex flex-wrap gap-2 border-t border-glass-border pt-4">
                {typeof selectedSchool.lat === "number" &&
                  typeof selectedSchool.lon === "number" && (
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${selectedSchool.lat},${selectedSchool.lon}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary-pill text-xs"
                    >
                      <span>Buka rute di Google Maps</span>
                      <ArrowCircleIcon />
                    </a>
                  )}
                <Link
                  href={`/cari?q=${encodeURIComponent(selectedSchool.id)}`}
                  className="btn-glass-pill text-xs"
                >
                  Detail di Cari SLB
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Atribusi OpenFreeMap / OpenStreetMap & catatan sekolah tanpa koordinat */}
        <div className="mt-4 flex flex-col gap-3 px-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-cream-muted">
            <strong className="text-cream">
              {idNumber.format(sekolahTanpaKoordinat)} sekolah
            </strong>{" "}
            belum punya koordinat di data dan tidak tampil di peta, tetapi tetap
            ada di{" "}
            <Link
              href="/cari"
              className="font-semibold text-cream underline underline-offset-4 hover:text-sand"
            >
              Cari SLB
            </Link>
            .
          </p>
          <p className="text-xs text-cream-muted">
            Peta:{" "}
            <a
              href="https://openfreemap.org"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-cream"
            >
              OpenFreeMap
            </a>{" "}
            &copy;{" "}
            <a
              href="https://www.openmaptiles.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-cream"
            >
              OpenMapTiles
            </a>{" "}
            &middot; Data &copy;{" "}
            <a
              href="https://www.openstreetmap.org/copyright"
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-cream"
            >
              OpenStreetMap contributors
            </a>
            .
          </p>
        </div>
      </section>

      {/* Alternatif non-visual untuk pembaca layar: daftar teks sekolah */}
      {showList && (
        <section
          id="daftar-alternatif-peta"
          aria-labelledby="judul-daftar-peta"
          className="glass p-5 sm:p-8"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2 id="judul-daftar-peta" className="text-2xl text-cream">
                Daftar teks SLB berkoordinat valid
                {activeRegion ? ` — ${activeRegion.label}` : ""}
              </h2>
              <p className="mt-1 text-sm text-cream-muted">
                Menampilkan {idNumber.format(schoolsInRegion.length)} sekolah
                pada wilayah terpilih.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowList(false)}
              className="btn-glass-pill text-xs"
            >
              Tutup daftar ✕
            </button>
          </div>

          <ul className="mt-5 grid gap-3.5 md:grid-cols-2">
            {visibleListItems.map((item) => (
              <li
                key={item.id}
                className="glass-lite flex flex-col justify-between p-4 sm:p-5"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-serif text-lg text-cream">
                      {item.nama}
                    </h3>
                    <span className="shrink-0 rounded-full bg-badge px-2.5 py-0.5 text-xs font-semibold text-cream">
                      {item.status === "NEGERI" ? "Negeri" : "Swasta"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-cream-muted">
                    NPSN {item.id} &middot; {item.jenjang.join(", ") || "-"}
                  </p>
                  <p className="mt-2 text-sm text-cream-muted">
                    {[
                      item.alamat,
                      item.kecamatan,
                      item.kabkota,
                      item.provinsi,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-glass-border pt-3">
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${item.lat},${item.lon}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary-pill text-xs"
                  >
                    <span>Buka rute di Google Maps</span>
                    <ArrowCircleIcon />
                  </a>
                  <Link
                    href={`/cari?q=${encodeURIComponent(item.id)}`}
                    className="btn-glass-pill text-xs"
                  >
                    Detail di Cari SLB
                  </Link>
                </div>
              </li>
            ))}
          </ul>

          {listTotalPages > 1 && (
            <nav
              aria-label="Paginasi daftar teks peta"
              className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-glass-border pt-4"
            >
              <p className="text-sm text-cream-muted">
                Halaman{" "}
                <strong className="text-cream">
                  {idNumber.format(safeListPage)}
                </strong>{" "}
                dari {idNumber.format(listTotalPages)}
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={safeListPage <= 1}
                  onClick={() => setListPage((p) => Math.max(1, p - 1))}
                  className="btn-glass-pill text-xs disabled:opacity-45"
                >
                  Sebelumnya
                </button>
                <button
                  type="button"
                  disabled={safeListPage >= listTotalPages}
                  onClick={() =>
                    setListPage((p) => Math.min(listTotalPages, p + 1))
                  }
                  className="btn-glass-pill text-xs disabled:opacity-45"
                >
                  Berikutnya
                </button>
              </div>
            </nav>
          )}
        </section>
      )}
    </div>
  );
}
