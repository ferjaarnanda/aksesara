import { neon } from "@neondatabase/serverless";
import crypto from "node:crypto";
import type { NextRequest } from "next/server";
import { sanitizeField, validateLaporInput } from "@/lib/lapor-validation";

const MIN_ELAPSED_MS = 3000;
const MAX_REPORTS_PER_HOUR = 5;

function getExpectedOrigins(request: NextRequest): Set<string> {
  const allowed = new Set<string>();
  if (request.nextUrl.origin && request.nextUrl.origin !== "null") {
    allowed.add(request.nextUrl.origin);
  }
  const host =
    request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
    request.headers.get("host")?.trim();
  const proto =
    request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() ||
    request.nextUrl.protocol.replace(":", "");
  if (host && proto) {
    allowed.add(`${proto}://${host}`);
  }
  return allowed;
}

function isSameOrigin(request: NextRequest): boolean {
  const originHeader = request.headers.get("origin");
  if (!originHeader) return false;

  let parsedOrigin: string;
  try {
    parsedOrigin = new URL(originHeader).origin;
  } catch {
    return false;
  }

  const allowed = getExpectedOrigins(request);
  return allowed.has(parsedOrigin);
}

function computeIpHash(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  const firstIp = forwarded
    ? forwarded.split(",")[0]?.trim()
    : request.headers.get("x-real-ip")?.trim();
  const rawIp = firstIp || "unknown";
  const salt = process.env.REPORT_SALT || "";
  return crypto
    .createHash("sha256")
    .update(`${rawIp}:${salt}`)
    .digest("hex");
}

export async function POST(request: NextRequest) {
  // 1. Verifikasi Origin harus sama dengan situs
  if (!isSameOrigin(request)) {
    return Response.json(
      {
        ok: false,
        pesan: "Permintaan ditolak karena asal situs tidak cocok.",
      },
      { status: 403 }
    );
  }

  // 2. Baca body JSON dengan batas wajar
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json(
      {
        ok: false,
        pesan: "Format data laporan tidak valid.",
      },
      { status: 400 }
    );
  }

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return Response.json(
      {
        ok: false,
        pesan: "Format data laporan tidak valid.",
      },
      { status: 400 }
    );
  }

  const raw = body as Record<string, unknown>;

  // 3. Antispam: honeypot tersembunyi -> balas sukses palsu tanpa menyimpan
  const honeypot = sanitizeField(raw.website, false);
  if (honeypot.length > 0) {
    return Response.json(
      {
        ok: true,
        pesan:
          "Terima kasih. Laporan Anda telah diterima dan akan ditinjau oleh pengelola Aksesara.",
      },
      { status: 200 }
    );
  }

  // 4. Antispam: cap waktu render form (minimal 3 detik sebelum dikirim)
  const renderedAt =
    typeof raw.rendered_at === "number" ? raw.rendered_at : Number.NaN;
  const nowMs = Date.now();
  const elapsedMs = nowMs - renderedAt;
  if (
    !Number.isFinite(renderedAt) ||
    elapsedMs < MIN_ELAPSED_MS ||
    renderedAt > nowMs + 60_000
  ) {
    return Response.json(
      {
        ok: false,
        pesan:
          "Pengiriman terlalu cepat. Mohon periksa kembali isian formulir lalu kirim ulang.",
      },
      { status: 400 }
    );
  }

  // 5. Validasi manual semua kolom di server
  const validation = validateLaporInput(raw);
  if (!validation.ok || !validation.data) {
    return Response.json(
      {
        ok: false,
        pesan: "Mohon periksa kembali kolom yang masih memiliki galat.",
        galat: validation.errors,
      },
      { status: 400 }
    );
  }

  // 6. Cek ketersediaan DATABASE_URL
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) {
    console.error("[api/lapor] Konfigurasi basis data belum tersedia.");
    return Response.json(
      {
        ok: false,
        pesan:
          "Layanan penyimpanan laporan sedang tidak tersedia. Silakan coba lagi beberapa saat lagi.",
      },
      { status: 503 }
    );
  }

  const ipHash = computeIpHash(request);
  const data = validation.data;

  // 7. Pembatasan laju (maksimal 5 laporan per jam per ip_hash) dan simpan ke Postgres
  try {
    const sql = neon(databaseUrl);

    const rateRows = await sql`
      SELECT COUNT(*)::int AS jumlah
      FROM laporan
      WHERE ip_hash = ${ipHash}
        AND dibuat_pada >= now() - interval '1 hour'
    `;
    const recentCount = Number(rateRows[0]?.jumlah ?? 0);

    if (recentCount >= MAX_REPORTS_PER_HOUR) {
      return Response.json(
        {
          ok: false,
          pesan:
            "Batas pengiriman tercapai (maksimal 5 laporan per jam). Silakan coba lagi beberapa saat lagi.",
        },
        { status: 429 }
      );
    }

    await sql`
      INSERT INTO laporan (
        jenis,
        nama_sekolah,
        npsn,
        alamat,
        kecamatan,
        kab_kota,
        provinsi,
        keterangan,
        ip_hash
      ) VALUES (
        ${data.jenis},
        ${data.nama_sekolah},
        ${data.npsn},
        ${data.alamat},
        ${data.kecamatan},
        ${data.kab_kota},
        ${data.provinsi},
        ${data.keterangan},
        ${ipHash}
      )
    `;

    return Response.json(
      {
        ok: true,
        pesan:
          "Terima kasih. Laporan Anda telah diterima dan akan ditinjau oleh pengelola Aksesara.",
      },
      { status: 201 }
    );
  } catch (err) {
    // Jangan membocorkan detail koneksi atau data pengguna ke log maupun respons
    const errTag = err instanceof Error ? err.name : "DatabaseError";
    console.error(`[api/lapor] Gagal memproses permintaan (${errTag}).`);
    return Response.json(
      {
        ok: false,
        pesan:
          "Layanan penyimpanan laporan sedang mengalami gangguan. Silakan coba lagi beberapa saat lagi.",
      },
      { status: 503 }
    );
  }
}
