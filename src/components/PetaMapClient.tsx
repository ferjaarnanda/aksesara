"use client";

import * as maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowCircleIcon } from "@/components/ArrowCircleIcon";
import type { SekolahItem } from "@/lib/data";
import {
  applyAksesaraMapPalette,
  OPENFREEMAP_LIBERTY_URL,
} from "@/lib/map-style";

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
  bounds: [number, number, number, number];
}

const KEMENDIKDASMEN_BASE = "https://referensi.data.kemendikdasmen.go.id";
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
  const infoPanelRef = useRef<HTMLElement>(null);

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

  // Hitung daftar provinsi dan kab/kota beserta bounding box dari titik sekolah nyata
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

  const focusRegion = useCallback((region: RegionOption | null) => {
    setSelectedRegionKey(region?.key ?? "");
    setRegionQuery(region ? region.label : "");
    setListPage(1);

    const map = mapRef.current;
    if (!map) return;

    const duration = prefersReducedMotion() ? 0 : 650;
    if (!region) {
      map.fitBounds(INDONESIA_BOUNDS, { padding: 32, duration });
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
        { padding: 52, maxZoom: 13, duration }
      );
    }
  }, []);

  // Inisialisasi MapLibre GL JS dengan style OpenFreeMap "liberty" yang disesuaikan ke palet Aksesara
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container || mapRef.current) return;

    let cancelled = false;
    const controller = new AbortController();
    let map: maplibregl.Map | null = null;
    let resizeObserver: ResizeObserver | null = null;

    async function initMap() {
      let themedStyle: maplibregl.StyleSpecification;
      try {
        const res = await fetch(OPENFREEMAP_LIBERTY_URL, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error(`Status ${res.status}`);
        }
        const rawStyle = (await res.json()) as maplibregl.StyleSpecification;
        themedStyle = applyAksesaraMapPalette(rawStyle);
      } catch {
        if (!cancelled) {
          setMapError(
            "Gagal memuat style peta dari OpenFreeMap. Periksa koneksi internet Anda atau gunakan tampilan daftar teks di bawah."
          );
        }
        return;
      }

      if (cancelled || !container) return;

      try {
        maplibregl.setWorkerUrl("/vendor/maplibre-gl-worker.js");
        map = new maplibregl.Map({
          container,
          style: themedStyle,
          center: [118.0, -2.5],
          zoom: 4,
          minZoom: 3,
          maxZoom: 18,
          attributionControl: false,
        });
      } catch {
        setMapError(
          "Peramban tidak mendukung WebGL untuk menampilkan peta interaktif."
        );
        return;
      }

      mapRef.current = map;

      // Kontrol atribusi bawaan MapLibre (tidak diubah sumber/atribusinya, membungkus rapi di tepi kanan)
      map.addControl(
        new maplibregl.AttributionControl({
          compact: false,
        }),
        "bottom-right"
      );

      map.addControl(
        new maplibregl.NavigationControl({ showCompass: false }),
        "top-right"
      );

      let styleLoaded = false;
      const activeMap = map;

      const handleStyleReady = () => {
        if (styleLoaded || cancelled) return;
        styleLoaded = true;
        setMapReady(true);
        setMapError(null);
        activeMap.resize();
        activeMap.fitBounds(INDONESIA_BOUNDS, {
          padding: 32,
          duration: 0,
        });
      };

      activeMap.on("style.load", handleStyleReady);
      activeMap.on("load", handleStyleReady);

      activeMap.on("error", () => {
        if (!styleLoaded && !cancelled) {
          setMapError(
            "Gagal memuat tile peta dari OpenFreeMap. Periksa koneksi internet Anda atau gunakan tampilan daftar teks di bawah."
          );
        }
      });

      // Pastikan kanvas peta selalu mengisi penuh kontainernya tanpa celah kosong
      if (typeof ResizeObserver !== "undefined") {
        resizeObserver = new ResizeObserver(() => {
          activeMap.resize();
        });
        resizeObserver.observe(container);
      }
    }

    void initMap();

    return () => {
      cancelled = true;
      controller.abort();
      resizeObserver?.disconnect();
      if (map) {
        map.remove();
      }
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
      clusterMaxZoom: 9,
      clusterRadius: 40,
    });

    // Lingkaran klaster cokelat hangat #6B4A3A dengan outline krem tipis 1.2px
    map.addLayer({
      id: "clusters",
      type: "circle",
      source: "slb-points",
      filter: ["has", "point_count"],
      paint: {
        "circle-color": "#6B4A3A",
        "circle-radius": [
          "step",
          ["get", "point_count"],
          17,
          25,
          22,
          100,
          27,
        ],
        "circle-stroke-width": 1.2,
        "circle-stroke-color": "#F4EDE0",
      },
    });

    // Angka krem tebal di atas #6B4A3A (kontras 6,77:1)
    map.addLayer({
      id: "cluster-count",
      type: "symbol",
      source: "slb-points",
      filter: ["has", "point_count"],
      layout: {
        "text-field": ["get", "point_count_abbreviated"],
        "text-font": ["Noto Sans Bold"],
        "text-size": 12,
      },
      paint: {
        "text-color": "#F4EDE0",
      },
    });

    // Titik tunggal: lingkaran kecil cokelat #6B4A3A dengan outline krem tipis 1.2px
    map.addLayer({
      id: "unclustered-point",
      type: "circle",
      source: "slb-points",
      filter: ["!", ["has", "point_count"]],
      paint: {
        "circle-color": "#6B4A3A",
        "circle-radius": 7,
        "circle-stroke-width": 1.2,
        "circle-stroke-color": "#F4EDE0",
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
          zoom: Math.min(Math.max(zoom, map.getZoom() + 1.5), 14),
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
          infoPanelRef.current?.focus();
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

  const kemendikdasmenUrl =
    selectedSchool?.detail_url && selectedSchool.detail_url.startsWith("/")
      ? `${KEMENDIKDASMEN_BASE}${selectedSchool.detail_url}`
      : null;

  return (
    <div className="space-y-6">
      {/* Bilah cari pill kaca untuk memfokuskan peta ke provinsi atau kab/kota */}
      <section
        aria-label="Fokuskan peta ke wilayah"
        className="glass p-5 sm:p-6 lg:p-8"
      >
        <div className="grid gap-5 lg:grid-cols-12 lg:items-end lg:gap-6">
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
                dari {idNumber.format(totalSekolah)} SLB berkoordinat valid.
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

      {/* Panel kaca utama: peta di kiri, panel informasi & keterangan di kanan (di bawah peta pada HP) */}
      <section aria-label="Peta interaktif dan informasi SLB" className="glass p-4 sm:p-5 lg:p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-stretch lg:gap-6">
          {/* Kanvas Peta dengan tinggi pasti agar selalu penuh tanpa celah kosong */}
          <div className="aksesara-map relative h-[clamp(420px,68svh,720px)] w-full min-w-0 shrink-0 overflow-hidden rounded-[20px] border border-glass-border bg-[#EFE6D8] lg:flex-1">
            <div
              ref={mapContainerRef}
              role="application"
              aria-label="Peta sebaran Sekolah Luar Biasa Indonesia. Gunakan tombol panah untuk menggeser atau gunakan tombol Tampilkan sebagai daftar untuk akses teks penuh."
              className="h-full w-full"
            />

            {/* Overlay pesan bila gagal memuat peta (offline / tanpa WebGL) */}
            {(mapError || dataError) && (
              <div
                role="alert"
                className="absolute inset-0 z-20 flex items-center justify-center bg-bg-base/90 p-6"
              >
                <div className="glass max-w-lg p-6">
                  <h2 className="text-2xl text-cream">
                    Peta tidak dapat dimuat
                  </h2>
                  <p className="mt-3 text-sm text-cream-muted">
                    {mapError ?? dataError}
                  </p>
                  <div className="mt-6 flex flex-wrap gap-3">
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
          </div>

          {/* Panel informasi kanan (lebar 340px dan tinggi sama dengan peta di desktop) */}
          <aside
            ref={infoPanelRef}
            tabIndex={-1}
            aria-label="Informasi sekolah dan keterangan peta"
            className="glass-lite flex w-full flex-col justify-between gap-6 p-5 outline-none sm:p-6 lg:h-[clamp(420px,68svh,720px)] lg:w-[340px] lg:shrink-0 lg:overflow-y-auto"
          >
            {selectedSchool ? (
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-2">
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
                    aria-label="Tutup detail sekolah"
                  >
                    Tutup ✕
                  </button>
                </div>

                {selectedSchool.jenjang.length > 0 && (
                  <div
                    className="flex flex-wrap gap-1.5"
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

                <div className="space-y-1.5 text-sm text-cream-muted">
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
                </div>

                {selectedSchool.telepon && (
                  <div className="border-t border-glass-border pt-3 text-xs text-cream-muted">
                    <p>Telepon sekolah (sesuai data Kemendikdasmen):</p>
                    <a
                      href={`tel:${selectedSchool.telepon.replace(/[^+\d]/g, "")}`}
                      className="mt-1 inline-flex min-h-11 items-center font-semibold text-cream underline underline-offset-4 hover:text-sand"
                    >
                      {selectedSchool.telepon}
                    </a>
                  </div>
                )}

                <div className="flex flex-col gap-2.5 border-t border-glass-border pt-4">
                  {typeof selectedSchool.lat === "number" &&
                    typeof selectedSchool.lon === "number" && (
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${selectedSchool.lat},${selectedSchool.lon}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary-pill w-full justify-between text-xs"
                      >
                        <span>Buka rute di Google Maps</span>
                        <ArrowCircleIcon />
                      </a>
                    )}

                  {kemendikdasmenUrl && (
                    <a
                      href={kemendikdasmenUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-glass-pill w-full text-xs"
                    >
                      Lihat di Referensi Data Kemendikdasmen
                    </a>
                  )}

                  <Link
                    href={`/cari?q=${encodeURIComponent(selectedSchool.id)}`}
                    className="btn-glass-pill w-full text-xs"
                  >
                    Buka di Cari SLB
                  </Link>
                </div>
              </div>
            ) : (
              <div>
                <h2 className="font-serif text-xl text-cream">
                  Detail sekolah
                </h2>
                <p className="mt-2 text-sm text-cream-muted">
                  Klik salah satu lingkaran bernomor di peta untuk memperbesar
                  wilayah, lalu klik titik kecil SLB untuk melihat alamat,
                  jenjang, dan tautan rutenya di panel ini.
                </p>
              </div>
            )}

            {/* Keterangan peta singkat dengan bahasa sederhana */}
            <div className="border-t border-glass-border pt-4">
              <h3 className="font-sans text-xs font-bold tracking-wider text-sand uppercase">
                Keterangan peta
              </h3>
              <ul className="mt-3 space-y-3 text-xs text-cream-muted">
                <li className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-[#F4EDE0] bg-[#6B4A3A] text-[10px] font-bold text-[#F4EDE0]"
                  >
                    12
                  </span>
                  <span>
                    Lingkaran berangka: banyak SLB di satu area. Angkanya adalah
                    jumlah SLB. Klik untuk melihat lebih dekat.
                  </span>
                </li>
                <li className="flex items-start gap-3">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 ml-1 mr-1 inline-flex h-4 w-4 shrink-0 rounded-full border border-[#F4EDE0] bg-[#6B4A3A]"
                  />
                  <span>
                    Titik kecil: satu SLB. Klik untuk melihat detailnya.
                  </span>
                </li>
              </ul>
            </div>
          </aside>
        </div>

        {/* Catatan koordinat + tombol pill ke /lapor?jenis=data_keliru */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
          <p className="text-sm text-cream-muted">
            <strong className="text-cream">
              {idNumber.format(sekolahTanpaKoordinat)} sekolah
            </strong>{" "}
            belum punya koordinat di data, jadi tidak muncul di peta, tetapi
            tetap ada di{" "}
            <Link
              href="/cari"
              className="font-semibold text-cream underline underline-offset-4 hover:text-sand"
            >
              Cari SLB
            </Link>
            .
          </p>
          <Link
            href="/lapor?jenis=data_keliru"
            className="btn-glass-pill shrink-0 text-xs"
          >
            Laporkan lokasi sekolah
          </Link>
        </div>
      </section>

      {/* Alternatif non-visual untuk pembaca layar: daftar teks sekolah */}
      {showList && (
        <section
          id="daftar-alternatif-peta"
          aria-labelledby="judul-daftar-peta"
          className="glass p-5 sm:p-6 lg:p-9"
        >
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <div>
              <h2 id="judul-daftar-peta" className="text-2xl text-cream">
                Daftar teks SLB berkoordinat valid
                {activeRegion ? `: ${activeRegion.label}` : ""}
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

          <ul className="mt-5 grid gap-5 md:grid-cols-2 lg:gap-6">
            {visibleListItems.map((item) => {
              const refUrl =
                item.detail_url && item.detail_url.startsWith("/")
                  ? `${KEMENDIKDASMEN_BASE}${item.detail_url}`
                  : null;
              return (
                <li
                  key={item.id}
                  className="glass-lite flex flex-col justify-between p-5"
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
                      NPSN {item.id}, jenjang: {item.jenjang.join(", ") || "-"}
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
                    {item.telepon && (
                      <p className="mt-2 text-xs text-cream-muted">
                        Telepon sekolah (sesuai data Kemendikdasmen):{" "}
                        <a
                          href={`tel:${item.telepon.replace(/[^+\d]/g, "")}`}
                          className="font-semibold text-cream underline underline-offset-2"
                        >
                          {item.telepon}
                        </a>
                      </p>
                    )}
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
                    {refUrl && (
                      <a
                        href={refUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-glass-pill text-xs"
                      >
                        Referensi Kemendikdasmen
                      </a>
                    )}
                    <Link
                      href={`/cari?q=${encodeURIComponent(item.id)}`}
                      className="btn-glass-pill text-xs"
                    >
                      Detail di Cari SLB
                    </Link>
                  </div>
                </li>
              );
            })}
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
