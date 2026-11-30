import fs from "node:fs";
import path from "node:path";

export interface SekolahItem {
  id: string;
  nama: string;
  jenjang: string[];
  status: string;
  alamat: string;
  kelurahan: string;
  kecamatan: string;
  kabkota: string;
  provinsi: string;
  kode_provinsi: string;
  kode_kabkota: string;
  lat?: number;
  lon?: number;
  telepon?: string;
}

export interface KabkotaItem {
  kode: string;
  nama: string;
  kode_provinsi: string;
  provinsi: string;
  jumlah_sekolah: number;
  total_program: number;
  jumlah_kecamatan: number;
  kecamatan_tanpa_slb: number;
  daftar_kecamatan_tanpa_slb: string[];
}

export interface ProvinsiTanpaSlb {
  kode: string;
  provinsi: string;
  total_kabkota: number;
  kabkota_tanpa_slb: number;
  total_kecamatan: number;
  kecamatan_tanpa_slb: number;
  total_sekolah: number;
}

export interface RingkasanData {
  total_sekolah: number;
  total_program: number;
  total_provinsi: number;
  total_kabkota: number;
  kabkota_tanpa_slb: number;
  total_kecamatan: number;
  kecamatan_tanpa_slb: number;
  sekolah_dengan_koordinat: number;
  sekolah_tanpa_koordinat: number;
  persen_koordinat: number;
  sekolah_negeri: number;
  sekolah_swasta: number;
  provinsi_dengan_kabkota_tanpa_slb: ProvinsiTanpaSlb[];
}

export interface MetaData {
  sumber: string;
  waktu_pengambilan: string;
  catatan: string;
}

const DATA_DIR = path.join(process.cwd(), "public", "data");

function readJson<T>(filename: string): T {
  const fullPath = path.join(DATA_DIR, filename);
  return JSON.parse(fs.readFileSync(fullPath, "utf8")) as T;
}

export function getRingkasan(): RingkasanData {
  return readJson<RingkasanData>("ringkasan.json");
}

export function getMeta(): MetaData {
  return readJson<MetaData>("meta.json");
}

export function getKabkota(): KabkotaItem[] {
  return readJson<KabkotaItem[]>("kabkota.json");
}

export function getSekolah(): SekolahItem[] {
  return readJson<SekolahItem[]>("sekolah.json");
}

const idNumberFormat = new Intl.NumberFormat("id-ID");
const idDecimalFormat = new Intl.NumberFormat("id-ID", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatAngka(n: number): string {
  return idNumberFormat.format(n);
}

export function formatPersen(n: number): string {
  return `${idDecimalFormat.format(n)}%`;
}
