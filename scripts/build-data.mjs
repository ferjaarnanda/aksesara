import { parse } from "csv-parse/sync";
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DATA_DIR = path.join(ROOT, "data");
const OUT_DIR = path.join(ROOT, "public", "data");

function readCsv(filename) {
  const fullPath = path.join(DATA_DIR, filename);
  const content = fs.readFileSync(fullPath, "utf8");
  return parse(content, {
    columns: true,
    skip_empty_lines: true,
    bom: true,
    relax_quotes: false,
    trim: true,
  });
}

function isTrue(value) {
  return String(value ?? "").trim().toLowerCase() === "true";
}

function isLuarNegeri(name) {
  return String(name ?? "").toLowerCase().includes("luar negeri");
}

const SINGKATAN_TETAP = new Set([
  "SLB",
  "SLBN",
  "SLBS",
  "SDLB",
  "SMPLB",
  "SMLB",
  "TKLB",
  "SD",
  "SMP",
  "SMA",
  "SMK",
  "TK",
  "PAUD",
  "YPAC",
  "YPPLB",
  "YPLB",
  "RT",
  "RW",
  "KM",
  "DKI",
  "DI",
  "DIY",
]);

const KODE_KETUNAAN_SLB = new Set([
  "A",
  "B",
  "C",
  "C1",
  "D",
  "D1",
  "E",
  "G",
  "AB",
  "AC",
  "BC",
  "BD",
  "CD",
  "ABC",
  "ABD",
  "ACD",
  "BCD",
  "ABCD",
  "ABCDE",
  "BCG",
]);

// Kata umum Indonesia yang kadang tertulis kapital semua di dalam string campuran
const KATA_KAPITAL_UMUM = new Map([
  ["NEGERI", "Negeri"],
  ["SWASTA", "Swasta"],
  ["SEKOLAH", "Sekolah"],
  ["KHUSUS", "Khusus"],
  ["PEMBINA", "Pembina"],
  ["TERPADU", "Terpadu"],
  ["KABUPATEN", "Kabupaten"],
  ["KOTA", "Kota"],
  ["PROVINSI", "Provinsi"],
  ["KECAMATAN", "Kecamatan"],
  ["KELURAHAN", "Kelurahan"],
  ["DESA", "Desa"],
  ["JALAN", "Jalan"],
]);

const ROMAWI_RE =
  /^M{0,3}(CM|CD|D?C{0,3})(XC|XL|L?X{0,3})(IX|IV|V?I{0,3})$/;

function isEffectivelyAllCaps(text) {
  if (!text || !/[A-Z]/.test(text)) return false;
  if (text === text.toUpperCase() && text !== text.toLowerCase()) return true;
  // Tangani kasus seperti "SKh DARU SIFA", "Jl. MENES MANDALAWANGI No.2", atau "PERUMAHAN ... no 38"
  // di mana hanya prefiks/kata umum yang punya huruf kecil
  const stripped = text.replace(
    /\b(?:SKhN?|Jalan|Jln?\.?|Gg\.?|No\.?|no\.?|Rt\.?|Rw\.?|Kp\.?|Ds\.?|Kel\.?|Kec\.?|Kab\.?|Prov\.?|Km\.?)\b/g,
    ""
  );
  return (
    /[A-Z]{2,}/.test(stripped) &&
    stripped === stripped.toUpperCase() &&
    stripped !== stripped.toLowerCase()
  );
}

function rapikanTeks(value) {
  const text = cleanText(value);
  if (!text) return text;

  const fullNormalize = isEffectivelyAllCaps(text);

  const parts = text.split(/([\s\-/.,()'"&]+)/);
  let afterSlb = false;

  for (let i = 0; i < parts.length; i += 1) {
    const token = parts[i];
    if (!token || !/[A-Za-z]/.test(token)) continue;

    // Pertahankan singkatan campuran resmi seperti SKh dan SKhN
    if (token === "SKh" || token === "SKhN") {
      afterSlb = true;
      continue;
    }

    const nextSep = parts[i + 1] ?? "";
    const hasTrailingDot = nextSep.startsWith(".");

    if (!fullNormalize) {
      // Untuk teks campuran, hanya rapikan kata umum yang berteriak kapital semua (misal "SLB NEGERI Aceh Barat Daya")
      if (token === "JL") {
        parts[i] = hasTrailingDot ? "Jl" : "Jl.";
      } else if (token === "NO") {
        parts[i] = hasTrailingDot ? "No" : "No.";
      } else if (KATA_KAPITAL_UMUM.has(token)) {
        parts[i] = KATA_KAPITAL_UMUM.get(token);
      }
      continue;
    }

    const upper = token.toUpperCase();

    if (upper === "SKH") {
      parts[i] = "SKh";
      afterSlb = true;
      continue;
    }

    if (upper === "SKHN") {
      parts[i] = "SKhN";
      afterSlb = true;
      continue;
    }

    if (upper === "JL") {
      parts[i] = hasTrailingDot ? "Jl" : "Jl.";
      afterSlb = false;
      continue;
    }

    if (upper === "NO") {
      parts[i] = hasTrailingDot ? "No" : "No.";
      afterSlb = false;
      continue;
    }

    if (SINGKATAN_TETAP.has(upper)) {
      parts[i] = upper;
      afterSlb =
        upper === "SLB" ||
        upper === "SLBN" ||
        upper === "SLBS" ||
        upper === "SDLB" ||
        upper === "SMPLB" ||
        upper === "SMLB" ||
        upper === "TKLB";
      continue;
    }

    if (afterSlb && KODE_KETUNAAN_SLB.has(upper)) {
      parts[i] = upper;
      continue;
    }

    if (ROMAWI_RE.test(upper)) {
      parts[i] = upper;
      afterSlb = false;
      continue;
    }

    // Pertahankan kode blok tunggal seperti "B1" atau "A2"
    if (/^[A-Z]\d+$/.test(upper)) {
      parts[i] = upper;
      afterSlb = false;
      continue;
    }

    // Jika token sudah bukan huruf kapital semua (misal "Jln" di "Jln CEMPAKA"), rapikan tetap Title Case
    parts[i] = upper[0] + upper.slice(1).toLowerCase();
    afterSlb = false;
  }

  return parts.join("");
}

function cleanText(value) {
  const s = String(value ?? "")
    .replace(/[\u2013\u2014]/g, "-")
    .trim();
  if (!s || s === "-") return "";
  return s;
}

function cleanLandlinePhone(value) {
  const s = String(value ?? "")
    .replace(/[\u2013\u2014]/g, "-")
    .trim();
  if (!s || s === "-" || s === "0") return "";
  // Jika hanya berisi angka nol atau simbol pemisah
  const digits = s.replace(/\D/g, "");
  if (!digits || /^0+$/.test(digits)) return "";
  // Demi privasi, jangan tampilkan nomor seluler (diawali 08, +628, 628, 0628, atau 8xxxxxxxxx)
  if (/^(08|628|0628)/.test(digits) || /^8\d{8,12}$/.test(digits)) return "";
  return s;
}

function parseValidCoord(detail) {
  if (!detail || !isTrue(detail.koordinat_valid)) return null;
  const lat = Number.parseFloat(detail.lintang);
  const lon = Number.parseFloat(detail.bujur);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) return null;
  if (lat === 0 || lon === 0) return null;
  if (lat < -11.5 || lat > 6.5) return null;
  if (lon < 94.5 || lon > 141.5) return null;
  return {
    lat: Math.round(lat * 1e6) / 1e6,
    lon: Math.round(lon * 1e6) / 1e6,
  };
}

function main() {
  const sekolahRows = readCsv("sekolah.csv");
  const detailRows = readCsv("detail.csv");
  const wilayahRows = readCsv("wilayah.csv");

  const detailByNpsn = new Map();
  for (const row of detailRows) {
    if (row.npsn) {
      detailByNpsn.set(row.npsn.trim(), row);
    }
  }

  // Indeks wilayah dan deteksi kode provinsi Luar Negeri
  const provMap = new Map();
  const kabMap = new Map();
  const kecMap = new Map();
  const luarNegeriProvCodes = new Set();

  for (const row of wilayahRows) {
    const tingkat = row.tingkat;
    const kode = row.kode;
    if (tingkat === "provinsi") {
      if (isLuarNegeri(row.nama)) {
        luarNegeriProvCodes.add(kode);
      } else {
        provMap.set(kode, row);
      }
    }
  }

  for (const row of wilayahRows) {
    const tingkat = row.tingkat;
    const kode = row.kode;
    const kodeInduk = row.kode_induk;
    if (tingkat === "kab_kota") {
      if (luarNegeriProvCodes.has(kodeInduk) || isLuarNegeri(row.nama)) continue;
      kabMap.set(kode, row);
    } else if (tingkat === "kecamatan") {
      const provCode = kode.slice(0, 2) + "0000";
      if (luarNegeriProvCodes.has(provCode) || !kabMap.has(kodeInduk)) continue;
      kecMap.set(kode, row);
    }
  }

  // Gabungkan sekolah.csv + detail.csv, keluarkan Luar Negeri
  const seenNpsn = new Set();
  let luarNegeriSekolahCount = 0;
  const sekolahList = [];
  const sekolahPerKec = new Map();
  const sekolahPerKab = new Map();

  for (const row of sekolahRows) {
    const npsn = String(row.npsn ?? "").trim();
    if (!npsn || seenNpsn.has(npsn)) continue;
    seenNpsn.add(npsn);

    const kodeKec = String(row.kode_kecamatan ?? "").trim();
    const kodeKab = kodeKec.slice(0, 4) + "00";
    const kodeProv = kodeKec.slice(0, 2) + "0000";
    const detail = detailByNpsn.get(npsn);

    if (
      luarNegeriProvCodes.has(kodeProv) ||
      isLuarNegeri(detail?.provinsi)
    ) {
      luarNegeriSekolahCount += 1;
      continue;
    }

    const jenjang = [];
    if (isTrue(row.tklb)) jenjang.push("TKLB");
    if (isTrue(row.sdlb)) jenjang.push("SDLB");
    if (isTrue(row.smplb)) jenjang.push("SMPLB");
    if (isTrue(row.smlb)) jenjang.push("SMLB");

    const provRow = provMap.get(kodeProv);
    const kabRow = kabMap.get(kodeKab);
    const kecRow = kecMap.get(kodeKec);

    const provinsi = provRow?.nama ?? cleanText(detail?.provinsi);
    const kabkota = rapikanTeks(kabRow?.nama ?? detail?.kabupaten_kota);
    const kecamatan = rapikanTeks(kecRow?.nama ?? detail?.kecamatan);

    const coord = parseValidCoord(detail);
    const telepon = cleanLandlinePhone(detail?.telepon);
    const detailUrl = cleanText(row.detail_url);

    const item = {
      id: npsn,
      nama: rapikanTeks(row.nama),
      jenjang,
      status: String(row.status ?? "").trim().toUpperCase(),
      alamat: rapikanTeks(row.alamat),
      kelurahan: rapikanTeks(row.kelurahan),
      kecamatan,
      kabkota,
      provinsi,
      kode_provinsi: kodeProv,
      kode_kabkota: kodeKab,
    };

    if (detailUrl.startsWith("/")) {
      item.detail_url = detailUrl;
    }
    if (coord) {
      item.lat = coord.lat;
      item.lon = coord.lon;
    }
    if (telepon) {
      item.telepon = telepon;
    }

    sekolahList.push(item);

    if (!sekolahPerKec.has(kodeKec)) sekolahPerKec.set(kodeKec, new Set());
    sekolahPerKec.get(kodeKec).add(npsn);

    if (!sekolahPerKab.has(kodeKab)) sekolahPerKab.set(kodeKab, new Set());
    sekolahPerKab.get(kodeKab).add(npsn);
  }

  // Urutkan sekolah berdasarkan provinsi, kab/kota, nama
  sekolahList.sort((a, b) => {
    return (
      a.provinsi.localeCompare(b.provinsi, "id") ||
      a.kabkota.localeCompare(b.kabkota, "id") ||
      a.nama.localeCompare(b.nama, "id")
    );
  });

  // Susun daftar kecamatan per kab/kota
  const kecPerKab = new Map();
  for (const kec of kecMap.values()) {
    const list = kecPerKab.get(kec.kode_induk) ?? [];
    list.push(kec);
    kecPerKab.set(kec.kode_induk, list);
  }

  // Susun kabkota.json
  const kabkotaList = [];
  for (const [kode, kab] of kabMap.entries()) {
    const prov = provMap.get(kab.kode_induk);
    const kecList = kecPerKab.get(kode) ?? [];
    const tanpaSlb = kecList
      .filter((k) => {
        const count = sekolahPerKec.get(k.kode)?.size ?? 0;
        return count === 0;
      })
      .map((k) => rapikanTeks(k.nama))
      .sort((a, b) => a.localeCompare(b, "id"));

    const jumlahSekolah = sekolahPerKab.get(kode)?.size ?? 0;
    const totalProgram = Number.parseInt(kab.total_program, 10) || 0;

    kabkotaList.push({
      kode,
      nama: rapikanTeks(kab.nama),
      kode_provinsi: kab.kode_induk,
      provinsi: prov?.nama ?? kab.kode_induk,
      jumlah_sekolah: jumlahSekolah,
      total_program: totalProgram,
      jumlah_kecamatan: kecList.length,
      kecamatan_tanpa_slb: tanpaSlb.length,
      daftar_kecamatan_tanpa_slb: tanpaSlb,
    });
  }

  kabkotaList.sort((a, b) => {
    return (
      a.provinsi.localeCompare(b.provinsi, "id") ||
      a.nama.localeCompare(b.nama, "id")
    );
  });

  // Susun ringkasan.json
  const totalSekolah = sekolahList.length;
  const totalProgram = sekolahList.reduce((acc, s) => acc + s.jenjang.length, 0);
  const sekolahDenganKoordinat = sekolahList.filter(
    (s) => typeof s.lat === "number" && typeof s.lon === "number"
  ).length;
  const persenKoordinat =
    totalSekolah > 0
      ? Math.round((sekolahDenganKoordinat / totalSekolah) * 1000) / 10
      : 0;
  const sekolahNegeri = sekolahList.filter((s) => s.status === "NEGERI").length;
  const sekolahSwasta = sekolahList.filter((s) => s.status === "SWASTA").length;

  const totalKabkota = kabkotaList.length;
  const kabkotaTanpaSlb = kabkotaList.filter(
    (k) => k.jumlah_sekolah === 0
  ).length;
  const totalKecamatan = kabkotaList.reduce(
    (acc, k) => acc + k.jumlah_kecamatan,
    0
  );
  const kecamatanTanpaSlb = kabkotaList.reduce(
    (acc, k) => acc + k.kecamatan_tanpa_slb,
    0
  );

  // Agregasi per provinsi
  const provStatsMap = new Map();
  for (const kab of kabkotaList) {
    const entry = provStatsMap.get(kab.kode_provinsi) ?? {
      kode: kab.kode_provinsi,
      provinsi: kab.provinsi,
      total_kabkota: 0,
      kabkota_tanpa_slb: 0,
      total_kecamatan: 0,
      kecamatan_tanpa_slb: 0,
      total_sekolah: 0,
    };
    entry.total_kabkota += 1;
    if (kab.jumlah_sekolah === 0) entry.kabkota_tanpa_slb += 1;
    entry.total_kecamatan += kab.jumlah_kecamatan;
    entry.kecamatan_tanpa_slb += kab.kecamatan_tanpa_slb;
    entry.total_sekolah += kab.jumlah_sekolah;
    provStatsMap.set(kab.kode_provinsi, entry);
  }

  const provinsiDenganKabkotaTanpaSlb = [...provStatsMap.values()]
    .filter((p) => p.kabkota_tanpa_slb > 0)
    .sort(
      (a, b) =>
        b.kabkota_tanpa_slb - a.kabkota_tanpa_slb ||
        a.provinsi.localeCompare(b.provinsi, "id")
    );

  const ringkasan = {
    total_sekolah: totalSekolah,
    total_program: totalProgram,
    total_provinsi: provMap.size,
    total_kabkota: totalKabkota,
    kabkota_tanpa_slb: kabkotaTanpaSlb,
    total_kecamatan: totalKecamatan,
    kecamatan_tanpa_slb: kecamatanTanpaSlb,
    sekolah_dengan_koordinat: sekolahDenganKoordinat,
    sekolah_tanpa_koordinat: totalSekolah - sekolahDenganKoordinat,
    persen_koordinat: persenKoordinat,
    sekolah_negeri: sekolahNegeri,
    sekolah_swasta: sekolahSwasta,
    provinsi_dengan_kabkota_tanpa_slb: provinsiDenganKabkotaTanpaSlb,
  };

  const meta = {
    sumber: "Referensi Data Kemendikdasmen",
    waktu_pengambilan: "November 2026",
    catatan:
      "Data mencakup Sekolah Luar Biasa (SLB) di seluruh Indonesia (tidak termasuk wilayah Luar Negeri). Sekolah inklusi reguler tidak termasuk dalam data ini.",
  };

  // Validasi kewajaran hasil pengolahan data
  const expectedTotalSekolah = 2449 - luarNegeriSekolahCount;
  if (totalSekolah !== expectedTotalSekolah) {
    throw new Error(
      `Validasi gagal: jumlah sekolah ${totalSekolah}, seharusnya ${expectedTotalSekolah} (2449 - ${luarNegeriSekolahCount} luar negeri).`
    );
  }
  if (totalKabkota < 400 || totalKecamatan < 5000) {
    throw new Error(
      `Validasi gagal: jumlah wilayah tidak masuk akal (kab/kota=${totalKabkota}, kecamatan=${totalKecamatan}).`
    );
  }
  if (persenKoordinat <= 0 || persenKoordinat > 100) {
    throw new Error(
      `Validasi gagal: persentase koordinat tidak masuk akal (${persenKoordinat}%).`
    );
  }
  const hasLuarNegeriInOutput =
    sekolahList.some((s) => isLuarNegeri(s.provinsi)) ||
    kabkotaList.some((k) => isLuarNegeri(k.provinsi));
  if (hasLuarNegeriInOutput) {
    throw new Error(
      'Validasi gagal: masih ditemukan entri "Luar Negeri" pada keluaran.'
    );
  }
  const hasMobilePhoneInOutput = sekolahList.some((s) => {
    if (!s.telepon) return false;
    const d = s.telepon.replace(/\D/g, "");
    return /^(08|628|0628)/.test(d) || /^8\d{8,12}$/.test(d);
  });
  if (hasMobilePhoneInOutput) {
    throw new Error(
      "Validasi gagal: masih ditemukan nomor seluler pada keluaran sekolah.json."
    );
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(
    path.join(OUT_DIR, "sekolah.json"),
    JSON.stringify(sekolahList),
    "utf8"
  );
  fs.writeFileSync(
    path.join(OUT_DIR, "kabkota.json"),
    JSON.stringify(kabkotaList),
    "utf8"
  );
  fs.writeFileSync(
    path.join(OUT_DIR, "ringkasan.json"),
    JSON.stringify(ringkasan, null, 2),
    "utf8"
  );
  fs.writeFileSync(
    path.join(OUT_DIR, "meta.json"),
    JSON.stringify(meta, null, 2),
    "utf8"
  );

  // Salin worker MapLibre GL JS ke public/vendor agar tidak gagal resolusi URL di Turbopack
  const maplibreWorkerSrc = path.join(
    ROOT,
    "node_modules",
    "maplibre-gl",
    "dist",
    "maplibre-gl-worker.mjs"
  );
  if (fs.existsSync(maplibreWorkerSrc)) {
    const vendorDir = path.join(ROOT, "public", "vendor");
    fs.mkdirSync(vendorDir, { recursive: true });
    fs.copyFileSync(
      maplibreWorkerSrc,
      path.join(vendorDir, "maplibre-gl-worker.js")
    );
  }

  console.log("=== Build Data Aksesara Selesai ===");
  console.log(
    `Sekolah (NPSN unik, tanpa Luar Negeri): ${totalSekolah} (Luar Negeri dikeluarkan: ${luarNegeriSekolahCount})`
  );
  console.log(`Total program/layanan jenjang: ${totalProgram}`);
  console.log(
    `Status: ${sekolahNegeri} Negeri, ${sekolahSwasta} Swasta`
  );
  console.log(
    `Koordinat valid: ${sekolahDenganKoordinat}/${totalSekolah} (${persenKoordinat}%)`
  );
  console.log(
    `Provinsi: ${provMap.size} | Kab/Kota: ${totalKabkota} (tanpa SLB tercatat: ${kabkotaTanpaSlb})`
  );
  console.log(
    `Kecamatan: ${totalKecamatan} (tanpa SLB tercatat: ${kecamatanTanpaSlb})`
  );
}

main();
