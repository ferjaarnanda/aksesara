"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowCircleIcon } from "@/components/ArrowCircleIcon";
import {
  ALLOWED_JENIS,
  JENIS_LAPORAN_LIST,
  sanitizeField,
  validateLaporInput,
  type JenisLaporan,
  type LaporFieldErrors,
} from "@/lib/lapor-validation";

interface LaporFormClientProps {
  provinsiList: string[];
}

interface FormState {
  jenis: JenisLaporan | "";
  nama_sekolah: string;
  npsn: string;
  alamat: string;
  kecamatan: string;
  kab_kota: string;
  provinsi: string;
  keterangan: string;
  website: string; // honeypot antispam
}

const INITIAL_STATE: FormState = {
  jenis: "sekolah_belum_tercatat",
  nama_sekolah: "",
  npsn: "",
  alamat: "",
  kecamatan: "",
  kab_kota: "",
  provinsi: "",
  keterangan: "",
  website: "",
};

export function LaporFormClient({ provinsiList }: LaporFormClientProps) {
  const searchParams = useSearchParams();

  // Baca parameter URL (jenis, npsn, nama) hanya untuk mengisi awal kolom secara aman
  const [form, setForm] = useState<FormState>(() => {
    const rawJenis = sanitizeField(searchParams.get("jenis") ?? "");
    const jenis: JenisLaporan = ALLOWED_JENIS.has(rawJenis)
      ? (rawJenis as JenisLaporan)
      : INITIAL_STATE.jenis as JenisLaporan;

    const rawNpsn = searchParams.get("npsn") ?? "";
    const npsn = rawNpsn.replace(/\D/g, "").slice(0, 8);

    const rawNama = searchParams.get("nama") ?? "";
    const nama_sekolah = sanitizeField(rawNama).slice(0, 150);

    return {
      ...INITIAL_STATE,
      jenis,
      npsn,
      nama_sekolah,
    };
  });
  const [errors, setErrors] = useState<LaporFieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const renderedAtRef = useRef<number>(0);
  const statusBoxRef = useRef<HTMLDivElement>(null);

  // Catat waktu render form di sisi klien (aman untuk Next.js 16 Cache Components)
  useEffect(() => {
    renderedAtRef.current = Date.now();
  }, []);

  const focusStatusBox = () => {
    requestAnimationFrame(() => {
      statusBoxRef.current?.focus();
    });
  };

  const updateField = <K extends keyof FormState>(
    key: K,
    value: FormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (key in errors) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key as keyof LaporFieldErrors];
        return next;
      });
    }
  };

  const handleResetForNew = () => {
    setForm(INITIAL_STATE);
    setErrors({});
    setFormError(null);
    setSubmittedMessage(null);
    renderedAtRef.current = Date.now();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (submitting) return;

    setFormError(null);

    // Validasi awal di klien agar umpan balik cepat; server tetap memvalidasi penuh
    const clientCheck = validateLaporInput(
      form as unknown as Record<string, unknown>
    );
    if (!clientCheck.ok) {
      setErrors(clientCheck.errors);
      setFormError(
        "Mohon periksa kembali kolom yang masih memiliki kesalahan."
      );
      focusStatusBox();
      return;
    }

    setErrors({});
    setSubmitting(true);

    try {
      const response = await fetch("/api/lapor", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          jenis: form.jenis,
          nama_sekolah: form.nama_sekolah,
          npsn: form.npsn,
          alamat: form.alamat,
          kecamatan: form.kecamatan,
          kab_kota: form.kab_kota,
          provinsi: form.provinsi,
          keterangan: form.keterangan,
          website: form.website,
          rendered_at: renderedAtRef.current,
        }),
      });

      const payload = (await response.json().catch(() => null)) as {
        ok?: boolean;
        pesan?: string;
        galat?: LaporFieldErrors;
      } | null;

      if (!response.ok || !payload?.ok) {
        if (payload?.galat) {
          setErrors(payload.galat);
        }
        setFormError(
          payload?.pesan ||
            "Laporan belum dapat dikirim saat ini. Silakan coba lagi beberapa saat lagi."
        );
        focusStatusBox();
        return;
      }

      setSubmittedMessage(
        payload.pesan ||
          "Terima kasih. Laporan Anda telah diterima dan akan ditinjau oleh pembuat situs."
      );
      setErrors({});
      setFormError(null);
      focusStatusBox();
    } catch {
      setFormError(
        "Gagal menghubungi server. Periksa koneksi internet Anda lalu coba kirim ulang."
      );
      focusStatusBox();
    } finally {
      setSubmitting(false);
    }
  };

  if (submittedMessage) {
    return (
      <section
        ref={statusBoxRef}
        tabIndex={-1}
        role="status"
        aria-live="polite"
        aria-labelledby="judul-laporan-sukses"
        className="glass p-5 outline-none sm:p-6 lg:p-9"
      >
        <span className="inline-flex items-center rounded-full bg-badge px-3.5 py-1 text-xs font-semibold tracking-wider text-cream uppercase">
          Laporan Diterima
        </span>
        <h2
          id="judul-laporan-sukses"
          className="mt-4 text-2xl text-cream sm:text-3xl"
        >
          Terima kasih atas laporan Anda
        </h2>
        <p className="mt-3 max-w-[58ch] text-base text-cream-muted">
          {submittedMessage}
        </p>
        <p className="mt-2 max-w-[58ch] text-sm text-cream-muted">
          Laporan tidak dipublikasikan secara otomatis ke situs dan akan
          diperiksa secara manual oleh pembuat situs.
        </p>

        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleResetForNew}
            className="btn-primary-pill text-sm"
          >
            <span>Kirim laporan lain</span>
            <ArrowCircleIcon />
          </button>
          <Link href="/cari" className="btn-glass-pill text-sm">
            Kembali ke Cari SLB
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="judul-form-lapor"
      className="glass p-5 sm:p-6 lg:p-9"
    >
      <h2 id="judul-form-lapor" className="text-2xl text-cream sm:text-3xl">
        Formulir laporan sekolah
      </h2>
      <p className="mt-2 max-w-[60ch] text-sm text-cream-muted">
        Kolom bertanda bintang (<span aria-hidden="true">*</span>) wajib diisi.
      </p>

      {/* Panel ringkasan galat dengan aria-live dan penerima fokus */}
      <div
        ref={statusBoxRef}
        tabIndex={-1}
        aria-live="polite"
        className="outline-none"
      >
        {formError && (
          <div
            role="alert"
            className="glass-lite mt-5 border-l-4 border-warm p-4 text-sm text-cream"
          >
            <p className="font-semibold">{formError}</p>
            {Object.keys(errors).length > 0 && (
              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-cream-muted">
                {Object.entries(errors).map(([field, msg]) => (
                  <li key={field}>{msg}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="mt-6 space-y-6"
        aria-labelledby="judul-form-lapor"
      >
        {/* Honeypot antispam: tersembunyi secara visual dan dari pembaca layar/keyboard */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-[9999px] h-px w-px overflow-hidden opacity-0"
        >
          <label htmlFor="lapor-website">Situs web (kosongkan)</label>
          <input
            id="lapor-website"
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={form.website}
            onChange={(e) => updateField("website", e.target.value)}
          />
        </div>

        {/* 1. Jenis laporan (radio) */}
        <fieldset
          aria-describedby={errors.jenis ? "err-jenis" : "help-jenis"}
        >
          <legend className="text-sm font-semibold text-cream">
            Jenis laporan <span aria-hidden="true">*</span>
          </legend>
          <p id="help-jenis" className="mt-1 text-xs text-cream-muted">
            Pilih kategori yang paling sesuai dengan informasi yang ingin Anda
            laporkan.
          </p>

          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            {JENIS_LAPORAN_LIST.map((option) => {
              const checked = form.jenis === option.value;
              const inputId = `jenis-${option.value}`;
              return (
                <label
                  key={option.value}
                  htmlFor={inputId}
                  className={`flex min-h-14 cursor-pointer flex-col justify-between rounded-[20px] border p-4 transition-colors ${
                    checked
                      ? "border-btn-bg bg-btn-bg text-btn-ink"
                      : "glass-lite text-cream hover:border-sand"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <input
                      id={inputId}
                      name="jenis"
                      type="radio"
                      value={option.value}
                      checked={checked}
                      onChange={() => updateField("jenis", option.value)}
                      className="mt-1 h-4 w-4 shrink-0 accent-[#1e140e]"
                    />
                    <div>
                      <span className="block text-sm font-bold">
                        {checked ? `✓ ${option.label}` : option.label}
                      </span>
                      <span
                        className={`mt-1 block text-xs ${
                          checked ? "text-btn-ink/90" : "text-cream-muted"
                        }`}
                      >
                        {option.deskripsi}
                      </span>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>

          {errors.jenis && (
            <p id="err-jenis" className="mt-2 text-xs font-semibold text-cream">
              Galat: {errors.jenis}
            </p>
          )}
        </fieldset>

        {/* 2. Nama sekolah & 3. NPSN */}
        <div className="grid gap-5 lg:grid-cols-12 lg:gap-6">
          <div className="lg:col-span-8">
            <label
              htmlFor="lapor-nama-sekolah"
              className="block text-sm font-semibold text-cream"
            >
              Nama sekolah <span aria-hidden="true">*</span>
            </label>
            <p id="help-nama-sekolah" className="mt-1 text-xs text-cream-muted">
              Tuliskan nama resmi sekolah (3 sampai 150 karakter).
            </p>
            <input
              id="lapor-nama-sekolah"
              name="nama_sekolah"
              type="text"
              required
              minLength={3}
              maxLength={150}
              value={form.nama_sekolah}
              onChange={(e) => updateField("nama_sekolah", e.target.value)}
              aria-invalid={errors.nama_sekolah ? "true" : "false"}
              aria-describedby={
                errors.nama_sekolah
                  ? "help-nama-sekolah err-nama-sekolah"
                  : "help-nama-sekolah"
              }
              placeholder="Contoh: SLB Negeri 1 Kota Contoh"
              className="glass-input mt-2 w-full px-4 py-2.5 text-base"
            />
            {errors.nama_sekolah && (
              <p
                id="err-nama-sekolah"
                className="mt-1.5 text-xs font-semibold text-cream"
              >
                Galat: {errors.nama_sekolah}
              </p>
            )}
          </div>

          <div className="lg:col-span-4">
            <label
              htmlFor="lapor-npsn"
              className="block text-sm font-semibold text-cream"
            >
              NPSN (opsional)
            </label>
            <p id="help-npsn" className="mt-1 text-xs text-cream-muted">
              8 digit angka. Bisa dicari terlebih dahulu di{" "}
              <Link
                href="/cari"
                className="font-semibold text-cream underline underline-offset-2 hover:text-sand"
              >
                Cari SLB
              </Link>
              .
            </p>
            <input
              id="lapor-npsn"
              name="npsn"
              type="text"
              inputMode="numeric"
              pattern="\d{8}"
              maxLength={8}
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              value={form.npsn}
              onChange={(e) => updateField("npsn", e.target.value)}
              aria-invalid={errors.npsn ? "true" : "false"}
              aria-describedby={
                errors.npsn ? "help-npsn err-npsn" : "help-npsn"
              }
              placeholder="Contoh: 20109970"
              className="glass-input mt-2 w-full px-4 py-2.5 text-base"
            />
            {errors.npsn && (
              <p
                id="err-npsn"
                className="mt-1.5 text-xs font-semibold text-cream"
              >
                Galat: {errors.npsn}
              </p>
            )}
          </div>
        </div>

        {/* 4. Alamat */}
        <div>
          <label
            htmlFor="lapor-alamat"
            className="block text-sm font-semibold text-cream"
          >
            Alamat sekolah <span aria-hidden="true">*</span>
          </label>
          <p id="help-alamat" className="mt-1 text-xs text-cream-muted">
            Jalan, nomor, desa/kelurahan, atau patokan lokasi (5 sampai 300
            karakter).
          </p>
          <textarea
            id="lapor-alamat"
            name="alamat"
            rows={3}
            required
            minLength={5}
            maxLength={300}
            autoComplete="street-address"
            value={form.alamat}
            onChange={(e) => updateField("alamat", e.target.value)}
            aria-invalid={errors.alamat ? "true" : "false"}
            aria-describedby={
              errors.alamat ? "help-alamat err-alamat" : "help-alamat"
            }
            placeholder="Contoh: Jl. Pendidikan No. 12, Kelurahan Melati"
            className="mt-2 w-full rounded-[20px] border border-glass-border-strong bg-bg-base/68 px-4 py-3 text-base text-cream placeholder:text-cream/72"
          />
          {errors.alamat && (
            <p
              id="err-alamat"
              className="mt-1.5 text-xs font-semibold text-cream"
            >
              Galat: {errors.alamat}
            </p>
          )}
        </div>

        {/* 5. Provinsi, 6. Kabupaten/Kota, 7. Kecamatan */}
        <div className="grid gap-5 lg:grid-cols-3 lg:gap-6">
          <div>
            <label
              htmlFor="lapor-provinsi"
              className="block text-sm font-semibold text-cream"
            >
              Provinsi <span aria-hidden="true">*</span>
            </label>
            <p id="help-provinsi" className="mt-1 text-xs text-cream-muted">
              Pilih provinsi lokasi sekolah.
            </p>
            <select
              id="lapor-provinsi"
              name="provinsi"
              required
              value={form.provinsi}
              onChange={(e) => updateField("provinsi", e.target.value)}
              aria-invalid={errors.provinsi ? "true" : "false"}
              aria-describedby={
                errors.provinsi ? "help-provinsi err-provinsi" : "help-provinsi"
              }
              className="glass-input mt-2 w-full px-4 py-2.5 text-base"
            >
              <option value="">Pilih provinsi</option>
              {provinsiList.map((prov) => (
                <option key={prov} value={prov}>
                  {prov}
                </option>
              ))}
            </select>
            {errors.provinsi && (
              <p
                id="err-provinsi"
                className="mt-1.5 text-xs font-semibold text-cream"
              >
                Galat: {errors.provinsi}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="lapor-kabkota"
              className="block text-sm font-semibold text-cream"
            >
              Kabupaten / Kota <span aria-hidden="true">*</span>
            </label>
            <p id="help-kabkota" className="mt-1 text-xs text-cream-muted">
              Maksimal 100 karakter.
            </p>
            <input
              id="lapor-kabkota"
              name="kab_kota"
              type="text"
              required
              maxLength={100}
              value={form.kab_kota}
              onChange={(e) => updateField("kab_kota", e.target.value)}
              aria-invalid={errors.kab_kota ? "true" : "false"}
              aria-describedby={
                errors.kab_kota ? "help-kabkota err-kabkota" : "help-kabkota"
              }
              placeholder="Contoh: Kota Bandung"
              className="glass-input mt-2 w-full px-4 py-2.5 text-base"
            />
            {errors.kab_kota && (
              <p
                id="err-kabkota"
                className="mt-1.5 text-xs font-semibold text-cream"
              >
                Galat: {errors.kab_kota}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="lapor-kecamatan"
              className="block text-sm font-semibold text-cream"
            >
              Kecamatan (opsional)
            </label>
            <p id="help-kecamatan" className="mt-1 text-xs text-cream-muted">
              Maksimal 100 karakter.
            </p>
            <input
              id="lapor-kecamatan"
              name="kecamatan"
              type="text"
              maxLength={100}
              value={form.kecamatan}
              onChange={(e) => updateField("kecamatan", e.target.value)}
              aria-invalid={errors.kecamatan ? "true" : "false"}
              aria-describedby={
                errors.kecamatan
                  ? "help-kecamatan err-kecamatan"
                  : "help-kecamatan"
              }
              placeholder="Contoh: Kec. Coblong"
              className="glass-input mt-2 w-full px-4 py-2.5 text-base"
            />
            {errors.kecamatan && (
              <p
                id="err-kecamatan"
                className="mt-1.5 text-xs font-semibold text-cream"
              >
                Galat: {errors.kecamatan}
              </p>
            )}
          </div>
        </div>

        {/* 8. Keterangan tambahan */}
        <div>
          <label
            htmlFor="lapor-keterangan"
            className="block text-sm font-semibold text-cream"
          >
            Keterangan tambahan (opsional)
          </label>
          <p id="help-keterangan" className="mt-1 text-xs text-cream-muted">
            Jelaskan bagian data yang keliru, jenjang layanan yang tersedia,
            atau informasi pendukung lainnya (maksimal 1000 karakter). Jangan
            mencantumkan data pribadi.
          </p>
          <textarea
            id="lapor-keterangan"
            name="keterangan"
            rows={4}
            maxLength={1000}
            value={form.keterangan}
            onChange={(e) => updateField("keterangan", e.target.value)}
            aria-invalid={errors.keterangan ? "true" : "false"}
            aria-describedby={
              errors.keterangan
                ? "help-keterangan err-keterangan"
                : "help-keterangan"
            }
            placeholder="Contoh: Sekolah ini melayani jenjang SDLB dan SMPLB, alamat sudah pindah ke jalan baru."
            className="mt-2 w-full rounded-[20px] border border-glass-border-strong bg-bg-base/68 px-4 py-3 text-base text-cream placeholder:text-cream/72"
          />
          {errors.keterangan && (
            <p
              id="err-keterangan"
              className="mt-1.5 text-xs font-semibold text-cream"
            >
              Galat: {errors.keterangan}
            </p>
          )}
        </div>

        {/* Teks privasi singkat di atas tombol kirim */}
        <div className="glass-lite p-4 text-xs text-cream-muted">
          <p>
            <strong className="text-cream">Catatan privasi:</strong> Laporan
            ditinjau pembuat situs dan tidak dipublikasikan secara otomatis.
            Formulir ini tidak meminta data pribadi pelapor, dan hanya menyimpan
            penanda anonim (hash) untuk membatasi pengiriman spam.
          </p>
        </div>

        {/* Tombol kirim */}
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary-pill text-sm sm:text-base disabled:cursor-not-allowed disabled:opacity-60"
          >
            <span>{submitting ? "Mengirim laporan..." : "Kirim laporan"}</span>
            <ArrowCircleIcon />
          </button>
          {submitting && (
            <span className="text-sm text-cream-muted" aria-live="polite">
              Sedang memproses dan menyimpan laporan Anda...
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
