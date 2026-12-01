import { neon } from "@neondatabase/serverless";

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error(
      "Galat: variabel lingkungan DATABASE_URL belum diatur. Jalankan dengan: node --env-file=.env.local scripts/db-init.mjs"
    );
    process.exit(1);
  }

  const sql = neon(databaseUrl);

  await sql`
    CREATE TABLE IF NOT EXISTS laporan (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      dibuat_pada timestamptz NOT NULL DEFAULT now(),
      jenis text NOT NULL CHECK (jenis IN ('sekolah_belum_tercatat', 'sekolah_inklusi', 'data_keliru')),
      nama_sekolah text NOT NULL,
      npsn text NULL,
      alamat text NOT NULL,
      kecamatan text NULL,
      kab_kota text NOT NULL,
      provinsi text NOT NULL,
      keterangan text NULL,
      status text NOT NULL DEFAULT 'baru',
      ip_hash text NULL
    )
  `;

  await sql`
    CREATE INDEX IF NOT EXISTS laporan_ip_hash_dibuat_pada_idx
    ON laporan (ip_hash, dibuat_pada)
  `;

  console.log("Inisialisasi tabel laporan dan indeks selesai (idempoten).");
}

main().catch((err) => {
  console.error(
    "Gagal menginisialisasi basis data:",
    err instanceof Error ? err.code || err.name : "galat tidak diketahui"
  );
  process.exit(1);
});
