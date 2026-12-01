export const JENIS_LAPORAN_LIST = [
  {
    value: "sekolah_belum_tercatat",
    label: "SLB belum tercatat",
    deskripsi: "Sekolah Luar Biasa yang sudah berdiri tetapi belum muncul di direktori Aksesara.",
  },
  {
    value: "sekolah_inklusi",
    label: "Sekolah inklusi reguler",
    deskripsi: "SD, SMP, atau SMA/SMK reguler yang menerima peserta didik berkebutuhan khusus.",
  },
  {
    value: "data_keliru",
    label: "Data sekolah keliru",
    deskripsi: "Alamat, lokasi peta, jenjang, status, atau telepon sekolah yang perlu diperbaiki.",
  },
] as const;

export type JenisLaporan = (typeof JENIS_LAPORAN_LIST)[number]["value"];

export const ALLOWED_JENIS = new Set<string>(
  JENIS_LAPORAN_LIST.map((item) => item.value)
);

export interface LaporPayload {
  jenis: string;
  nama_sekolah: string;
  npsn?: string;
  alamat: string;
  kecamatan?: string;
  kab_kota: string;
  provinsi: string;
  keterangan?: string;
  website?: string;
  rendered_at?: number;
}

export interface CleanLaporData {
  jenis: JenisLaporan;
  nama_sekolah: string;
  npsn: string | null;
  alamat: string;
  kecamatan: string | null;
  kab_kota: string;
  provinsi: string;
  keterangan: string | null;
}

export type LaporFieldErrors = Partial<
  Record<
    | "jenis"
    | "nama_sekolah"
    | "npsn"
    | "alamat"
    | "kecamatan"
    | "kab_kota"
    | "provinsi"
    | "keterangan",
    string
  >
>;

/**
 * Menghapus karakter kontrol ASCII (kecuali newline/tab pada teks multibaris)
 * dan merapikan spasi di awal serta akhir string.
 */
export function sanitizeField(value: unknown, multiline = false): string {
  if (typeof value !== "string") return "";
  let cleaned = value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "");
  if (multiline) {
    cleaned = cleaned.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  } else {
    cleaned = cleaned.replace(/[\r\n\t]+/g, " ").replace(/\s{2,}/g, " ");
  }
  return cleaned.trim();
}

export function validateLaporInput(raw: Record<string, unknown>): {
  ok: boolean;
  data?: CleanLaporData;
  errors: LaporFieldErrors;
} {
  const errors: LaporFieldErrors = {};

  const jenis = sanitizeField(raw.jenis, false);
  const namaSekolah = sanitizeField(raw.nama_sekolah, false);
  const npsn = sanitizeField(raw.npsn, false);
  const alamat = sanitizeField(raw.alamat, true);
  const kecamatan = sanitizeField(raw.kecamatan, false);
  const kabKota = sanitizeField(raw.kab_kota, false);
  const provinsi = sanitizeField(raw.provinsi, false);
  const keterangan = sanitizeField(raw.keterangan, true);

  if (!ALLOWED_JENIS.has(jenis)) {
    errors.jenis = "Pilih salah satu jenis laporan yang tersedia.";
  }

  if (namaSekolah.length < 3 || namaSekolah.length > 150) {
    errors.nama_sekolah = "Nama sekolah wajib diisi (3 sampai 150 karakter).";
  }

  if (npsn && !/^\d{8}$/.test(npsn)) {
    errors.npsn = "NPSN harus terdiri dari tepat 8 digit angka.";
  }

  if (alamat.length < 5 || alamat.length > 300) {
    errors.alamat = "Alamat sekolah wajib diisi (5 sampai 300 karakter).";
  }

  if (kecamatan.length > 100) {
    errors.kecamatan = "Nama kecamatan maksimal 100 karakter.";
  }

  if (kabKota.length < 1 || kabKota.length > 100) {
    errors.kab_kota = "Kabupaten/kota wajib diisi (maksimal 100 karakter).";
  }

  if (provinsi.length < 1 || provinsi.length > 100) {
    errors.provinsi = "Provinsi wajib diisi (maksimal 100 karakter).";
  }

  if (keterangan.length > 1000) {
    errors.keterangan = "Keterangan maksimal 1000 karakter.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    errors: {},
    data: {
      jenis: jenis as JenisLaporan,
      nama_sekolah: namaSekolah,
      npsn: npsn || null,
      alamat,
      kecamatan: kecamatan || null,
      kab_kota: kabKota,
      provinsi,
      keterangan: keterangan || null,
    },
  };
}
