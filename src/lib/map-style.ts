import type { StyleSpecification } from "maplibre-gl";

export const OPENFREEMAP_LIBERTY_URL =
  "https://tiles.openfreemap.org/styles/liberty";

const PALETTE = {
  land: "#EFE6D8",
  landSubtle: "#E9DFCE",
  landSoft: "#E6DAC7",
  water: "#B4C2C6",
  waterway: "#A6B6BA",
  nature: "#D3D8BE",
  natureLine: "#C1C8AB",
  roadCasing: "#D8CBB8",
  roadMinor: "#FBF7F0",
  roadMain: "#F3E4CE",
  roadMainCasing: "#CBB89E",
  roadPath: "#E5D8C5",
  rail: "#B9A894",
  building: "#E3D7C4",
  buildingOutline: "#D2C3AC",
  boundary: "#A08B76",
  labelText: "#3B2F27",
  labelHalo: "#F4EDE0",
} as const;

type MutableLayer = {
  id: string;
  type: string;
  "source-layer"?: string;
  paint?: Record<string, unknown>;
  layout?: Record<string, unknown>;
};

/**
 * Mengubah warna style JSON OpenFreeMap "liberty" di sisi klien agar menyatu
 * dengan palet kertas hangat Aksesara tanpa mengubah sumber tile atau atribusi.
 */
export function applyAksesaraMapPalette(
  rawStyle: StyleSpecification
): StyleSpecification {
  const cloned = structuredClone(rawStyle);
  const layers = (cloned.layers ?? []) as MutableLayer[];

  for (const layer of layers) {
    const id = layer.id;
    const srcLayer = layer["source-layer"] ?? "";
    const paint = (layer.paint ??= {});

    // 1. Latar dasar kertas hangat
    if (layer.type === "background") {
      paint["background-color"] = PALETTE.land;
      continue;
    }

    // 2. Matikan layer raster Natural Earth bawaan (berwarna hijau/biru mencolok di zoom jauh)
    if (layer.type === "raster" && id === "natural_earth") {
      paint["raster-opacity"] = 0;
      continue;
    }

    // 3. Air & sungai: biru abu pudar
    if (srcLayer === "water" && layer.type === "fill") {
      paint["fill-color"] = PALETTE.water;
      continue;
    }

    if (srcLayer === "waterway" && layer.type === "line") {
      paint["line-color"] = PALETTE.waterway;
      continue;
    }

    // 4. Hutan, taman, rumput, lahan basah: hijau sage sangat pudar
    if (
      id === "park" ||
      id === "landcover_wood" ||
      id === "landcover_grass" ||
      id === "landcover_wetland"
    ) {
      if ("fill-pattern" in paint) {
        delete paint["fill-pattern"];
      }
      paint["fill-color"] = PALETTE.nature;
      paint["fill-opacity"] = id === "landcover_wetland" ? 0.55 : 0.65;
      if ("fill-outline-color" in paint) {
        paint["fill-outline-color"] = PALETTE.natureLine;
      }
      continue;
    }

    if (id === "park_outline" && layer.type === "line") {
      paint["line-color"] = PALETTE.natureLine;
      continue;
    }

    // 5. Landuse / landcover non-hijau & bandara: selaras kertas hangat
    if (
      (srcLayer === "landuse" ||
        srcLayer === "landcover" ||
        srcLayer === "aeroway") &&
      layer.type === "fill"
    ) {
      paint["fill-color"] =
        id === "landuse_residential" ? PALETTE.landSubtle : PALETTE.landSoft;
      if ("fill-opacity" in paint) {
        paint["fill-opacity"] = 0.7;
      }
      continue;
    }

    if (srcLayer === "aeroway" && layer.type === "line") {
      paint["line-color"] = PALETTE.building;
      continue;
    }

    // 6. Bangunan (2D & 3D)
    if (srcLayer === "building") {
      if (layer.type === "fill") {
        paint["fill-color"] = PALETTE.building;
        paint["fill-outline-color"] = PALETTE.buildingOutline;
      } else if (layer.type === "fill-extrusion") {
        paint["fill-extrusion-color"] = PALETTE.building;
        paint["fill-extrusion-opacity"] = 0.75;
      }
      continue;
    }

    // 7. Batas wilayah administrasi
    if (srcLayer === "boundary" && layer.type === "line") {
      paint["line-color"] = PALETTE.boundary;
      continue;
    }

    // 8. Jaringan jalan, jembatan, terowongan, rel
    if (srcLayer === "transportation") {
      if (layer.type === "fill") {
        if ("fill-pattern" in paint) {
          delete paint["fill-pattern"];
        }
        paint["fill-color"] = PALETTE.roadMinor;
        continue;
      }

      if (layer.type === "line") {
        const isRail = id.includes("rail");
        const isCasing = id.includes("casing");
        const isMajor =
          id.includes("motorway") ||
          id.includes("trunk") ||
          id.includes("primary");
        const isPath = id.includes("path") || id.includes("pedestrian");

        if (isRail) {
          paint["line-color"] = id.includes("hatching")
            ? PALETTE.land
            : PALETTE.rail;
        } else if (isCasing) {
          paint["line-color"] = isMajor
            ? PALETTE.roadMainCasing
            : PALETTE.roadCasing;
        } else if (isMajor) {
          paint["line-color"] = PALETTE.roadMain;
        } else if (isPath) {
          paint["line-color"] = PALETTE.roadPath;
        } else {
          paint["line-color"] = PALETTE.roadMinor;
        }
        continue;
      }
    }

    // 9. Seluruh label teks: cokelat gelap #3B2F27 dengan halo krem #F4EDE0 (>= 4,5:1)
    if (layer.type === "symbol") {
      if ("text-color" in paint || layer.layout?.["text-field"]) {
        paint["text-color"] = PALETTE.labelText;
        paint["text-halo-color"] = PALETTE.labelHalo;
        paint["text-halo-width"] = 1.4;
      }
    }
  }

  return cloned;
}
