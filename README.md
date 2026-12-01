# Aksesara

**Pendidikan inklusif untuk semua.**

Aksesara adalah situs direktori, pemetaan sebaran, dan alat bantu aksesibilitas untuk Sekolah Luar Biasa (SLB) di seluruh Indonesia. Proyek ini disusun untuk mendukung **SDG 4 (Pendidikan Berkualitas)** dengan fokus pada subtema **minimnya akses pendidikan inklusif bagi anak berkebutuhan khusus (ABK)**.

- **Repositori:** [github.com/ferjaarnanda/aksesara](https://github.com/ferjaarnanda/aksesara)
- **Situs live:** *(Akan ditambahkan setelah proses deploy; saat ini berjalan lokal melalui Next.js).*

---

## Latar Belakang Masalah

Orang tua anak berkebutuhan khusus dan guru di Indonesia sering menghadapi kesulitan sederhana namun mendasar: menemukan lokasi SLB terdekat, mengetahui jenjang layanan yang tersedia (TKLB, SDLB, SMPLB, SMLB), serta memahami ketimpangan sebaran SLB antardaerah.

Berdasarkan pengolahan data resmi **Referensi Data Kemendikdasmen (November 2026)**, dari **514 kabupaten/kota** dan **7.259 kecamatan** di 38 provinsi Indonesia, masih terdapat **39 kabupaten/kota** dan **5.530 kecamatan** yang tidak memiliki SLB tercatat di data tersebut.

## Tujuan

1. Memudahkan orang tua dan guru mencari SLB di seluruh Indonesia berdasarkan nama, NPSN, wilayah, jenjang, dan status sekolah.
2. Menyajikan pemetaan wilayah yang belum tercatat memiliki SLB secara terbuka dan jujur beserta batasan datanya.
3. Menyediakan alat bantu komunikasi dasar (papan bicara bahasa Indonesia) dan pengaturan aksesibilitas lintas halaman yang dapat digunakan tanpa pemasangan aplikasi tambahan.

---

## Fitur yang Tersedia Saat Ini

Seluruh fitur berikut sudah tersedia dan berfungsi di kode saat ini:

- **Beranda (`/`)**: Ringkasan nasional dari data build, kotak pencarian langsung ke direktori, sorotan daerah belum terjangkau, jalur masuk fitur utama, dan catatan batasan data.
- **Cari Sekolah (`/cari`)**: Pencarian berbasis nama sekolah, NPSN, atau wilayah (mendukung parameter `?q=`), filter provinsi, chip filter jenjang (`TKLB`, `SDLB`, `SMPLB`, `SMLB`), chip filter status (`Negeri`, `Swasta`), paginasi, tautan *"Buka rute di Google Maps"* khusus sekolah berkoordinat valid (tanpa API key), serta tautan telepon bila tersedia di data.
- **Peta Sebaran SLB (`/peta`)**: Peta interaktif berbasis MapLibre GL JS dan tile vektor OpenFreeMap (`https://tiles.openfreemap.org/styles/liberty`) yang dimuat lazy di sisi klien. Menampilkan 2.001 titik SLB berkoordinat valid dalam bentuk klaster, pencarian fokus wilayah berdasarkan bounding box nyata dari titik sekolah, panel informasi dan legenda di sisi kanan (bawah peta di ponsel) beserta tautan ke Referensi Data Kemendikdasmen, kontrol zoom keyboard, penanganan saat gagal memuat/offline, serta tombol **"Tampilkan sebagai daftar"** sebagai alternatif non-visual untuk pembaca layar.
- **Daerah Belum Terjangkau (`/daerah`)**: Tabel kabupaten/kota tanpa SLB tercatat di data Kemendikdasmen per provinsi serta penjelajah interaktif untuk melihat daftar kecamatan tanpa SLB tercatat pada setiap kabupaten/kota.
- **Alat Bantu: Papan Bicara (`/alat`)**: Papan komunikasi berbahasa Indonesia berbasis Web Speech API (`speechSynthesis`, `lang: id-ID`) dengan 5 kategori kalimat siap pakai (*Sapaan*, *Kebutuhan*, *Perasaan*, *Bertanya*, *Belajar & Sekolah*), kotak teks bebas, pengaturan kecepatan (`0,75x`, `1x`, `1,25x`), tombol berhenti, serta deteksi ketersediaan suara bahasa Indonesia di perangkat.
- **Tentang Data & Metode (`/tentang`)**: Penjelasan sumber data, metode hitung NPSN unik vs total program, batasan cakupan data, kelengkapan koordinat, dasar SDG 4, dan kredit aset.
- **Lapor Data Sekolah (`/lapor` dan `POST /api/lapor`)**: Formulir bagi warga untuk melaporkan SLB atau sekolah inklusi yang belum tercatat maupun data sekolah yang keliru, disimpan ke Postgres di Neon untuk ditinjau secara manual oleh pembuat situs (tidak dipublikasikan otomatis ke publik).
- **Panel Mode Aksesibel (tersedia di semua halaman)**: Pengaturan ukuran huruf (3 tingkat), mode kontras tinggi, font ramah disleksia (`Lexend`), jarak baris longgar, serta tombol **"Baca halaman ini"** (dengan jeda/lanjutkan dan berhenti) yang membacakan konten utama (`<main>`) tanpa mengulang menu navigasi. Preferensi disimpan di `localStorage` dan diterapkan sebelum render agar tidak berkedip.
- **Halaman 404 khusus (`not-found.tsx`)**: Tampilan konsisten dengan tautan langsung ke Cari SLB dan Beranda.

### Rencana Pengembangan (Tahap 2, Belum Dibuat)

Fitur berikut belum tersedia pada tahap ini dan dicatat sebagai rencana pengembangan berikutnya:
- Panduan praktis untuk orang tua anak berkebutuhan khusus.
- Toolkit atau sumber belajar untuk guru pendamping inklusi.

---

## Tech Stack

- **Framework:** Next.js `16.4.6` (App Router, Cache Components & Partial Prefetching aktif, Turbopack)
- **UI & Bahasa:** React `19.3.0`, TypeScript `5`, Tailwind CSS `4.3.3`
- **Peta:** `maplibre-gl` dengan tile vektor OpenStreetMap melalui OpenFreeMap (tanpa API key)
- **Basis data laporan warga:** PostgreSQL di Neon melalui `@neondatabase/serverless` (tanpa ORM, query berparameter)
- **Pengolahan data build:** Node.js ESM (`scripts/build-data.mjs`) + `csv-parse` (hanya devDependency saat build)
- **Pengambilan data awal:** Python 3 (`requests`, `beautifulsoup4`, pustaka standar)
- **Arsitektur data:** Direktori SLB, wilayah, dan peta disajikan dari berkas JSON statis hasil build (`public/data/`); fitur laporan warga menyimpan masukan ke tabel `laporan` di Neon Postgres melalui route handler `POST /api/lapor`

---

## Cara Menjalankan Secara Lokal

Pastikan **Node.js 20+** dan **npm** sudah terpasang.

```bash
# 1. Pasang dependensi
npm install

# 2. Bangun data JSON dari CSV di folder data/ (otomatis dipanggil juga saat npm run build)
npm run build:data

# 3. (Opsional untuk fitur /lapor) Siapkan variabel lingkungan di .env.local lalu inisialisasi tabel Neon
npm run db:init

# 4. Jalankan server pengembangan lokal
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di peramban.

### Menyiapkan Basis Data Neon (untuk fitur `/lapor`)

1. Buat project baru di [Neon](https://neon.tech) dan salin *connection string* PostgreSQL.
2. Salin berkas `.env.example` menjadi `.env.local` (jangan pernah meng-commit `.env.local` ke git).
3. Isi kedua variabel lingkungan berikut di `.env.local`:
   - `DATABASE_URL`: *connection string* PostgreSQL dari Neon.
   - `REPORT_SALT`: string acak panjang (disarankan minimal 32 karakter acak) untuk *hashing* anonim pembatas spam.
4. Jalankan skrip inisialisasi tabel (idempoten, aman dijalankan ulang):

```bash
npm run db:init
```

### Privasi dan Keamanan Fitur Laporan

- **Query berparameter:** Semua akses basis data memakai *tagged template* `@neondatabase/serverless` tanpa penggabungan string SQL.
- **Validasi server:** Semua kolom dibersihkan dari karakter kontrol, di-trim, dan divalidasi panjang/formatnya di server (termasuk NPSN 8 digit bila diisi dan jenis laporan terbatas pada 3 nilai yang diizinkan).
- **Antispam tanpa layanan pihak ketiga:** Kolom *honeypot* tersembunyi (membalas sukses palsu tanpa menyimpan jika terisi), batas jeda pengiriman minimal 3 detik setelah formulir tampil, pemeriksaan kecocokan header `Origin`, dan pembatasan laju maksimal 5 laporan per jam per penanda anonim.
- **Privasi pelapor:** Alamat IP mentah tidak pernah disimpan; hanya hash SHA-256 (`IP + REPORT_SALT`) yang dicatat untuk pembatasan laju. Formulir tidak meminta nama, email, atau nomor telepon pelapor, tidak mencatat isi masukan pengguna di log server, dan tidak pernah menampilkan atau merender isi laporan sebagai HTML ke publik.

Perintah pemeriksaan dan produksi:

```bash
# Pemeriksaan ESLint
npm run lint

# Build data + build produksi Next.js
npm run build

# Menjalankan hasil build produksi secara lokal
npm run start
```

---

## Sumber, Metode, dan Batas Data

- **Sumber data:** Referensi Data Kemendikdasmen (`referensi.data.kemendikdasmen.go.id`), diambil **November 2026**.
- **Angka utama (dihitung otomatis saat build dari `data/*.csv`):**
  - **2.449 SLB** berdasarkan **NPSN unik** (674 Negeri, 1.775 Swasta) di **38 provinsi**.
  - **7.334 program/layanan jenjang** (TKLB + SDLB + SMPLB + SMLB). Angka `total_program` pada rekap wilayah **bukan** jumlah sekolah karena satu SLB dapat menyelenggarakan lebih dari satu jenjang sekaligus.
  - **514 kabupaten/kota**, dengan **39 kabupaten/kota** tidak ada SLB yang tercatat di data Kemendikdasmen.
  - **7.259 kecamatan**, dengan **5.530 kecamatan** tidak ada SLB yang tercatat di data Kemendikdasmen.
  - **2.001 dari 2.449 sekolah (81,7%)** memiliki koordinat yang lolos validasi kasar wilayah Indonesia; **448 sekolah** lainnya belum memiliki koordinat layak sehingga tidak tampil di peta, namun tetap ada di daftar pencarian dan seluruh statistik.
- **Batasan penting:**
  1. Entri wilayah **"Luar Negeri"** dikeluarkan dari seluruh hitungan dan tampilan antarmuka.
  2. Data hanya mencakup **SLB yang tercatat di Kemendikdasmen** dan **belum mencakup sekolah reguler penyelenggara pendidikan inklusif**. Keterangan *"tidak ada SLB yang tercatat di data Kemendikdasmen"* tidak berarti wilayah tersebut tidak memiliki layanan pendidikan inklusif sama sekali.
  3. Koordinat dianggap layak dipakai hanya jika bertanda valid (`koordinat_valid == True`), tidak kosong, bukan `0`, dan berada di rentang lintang `-11,5..6,5` serta bujur `94,5..141,5`. Validasi ini merupakan saringan kasar geografis, bukan verifikasi lapangan.
  4. Belum tersedia data poligon batas wilayah (GeoJSON) resmi, sehingga Aksesara tidak menampilkan peta choropleth.
  5. Nomor telepon bernilai kosong, `0`, atau `-` dianggap tidak tersedia, dan nomor seluler (diawali `08` atau `+628`) disaring keluar saat build demi privasi sehingga hanya nomor telepon tetap sekolah yang ditampilkan.

---

## Skrip Pengambil dan Pengolah Data (`scripts/`)

| Berkas | Bahasa | Fungsi |
| --- | --- | --- |
| `scripts/crawl_slb.py` | Python | Mengambil daftar wilayah (provinsi, kab/kota, kecamatan) dan daftar SLB dari Referensi Data Kemendikdasmen. |
| `scripts/crawl_detail.py` | Python | Mengambil halaman detail tiap NPSN untuk lintang, bujur, telepon, dan atribut sekolah lainnya. |
| `scripts/analisis.py` | Python | Memvalidasi konsistensi total program dan menghasilkan ringkasan per kab/kota (`ringkasan_kabkota.csv`). |
| `scripts/cek_koordinat.py` | Python | Memeriksa sebaran status kelengkapan koordinat pada `detail.csv`. |
| `scripts/build-data.mjs` | Node.js | Menggabungkan CSV di `data/`, membersihkan data, mengeluarkan Luar Negeri, memvalidasi angka, dan menulis JSON statis ke `public/data/`. |
| `scripts/db-init.mjs` | Node.js | Menginisialisasi tabel `laporan` dan indeks `(ip_hash, dibuat_pada)` di Neon Postgres secara idempoten. |

### Cara pakai singkat skrip Python & etika pengambilan data

```bash
pip install requests beautifulsoup4

# Uji dahulu dengan --limit kecil sebelum mengambil keseluruhan data
python scripts/crawl_slb.py --start-url "<URL halaman program SLB>" --contact "kontak@contoh.com" --limit 5
python scripts/crawl_detail.py --contact "kontak@contoh.com" --limit 5
```

Prinsip etika crawling yang diterapkan di skrip:
- Menyertakan jeda antar permintaan (*rate limiting*) dan mekanisme *retry* yang tidak diperkecil agar tidak membebani server sumber.
- Menyimpan hasil mentah ke cache lokal (`raw/` dan `raw_detail/`) sehingga menjalankan ulang skrip tidak mengirim permintaan berulang ke halaman yang sudah diambil.
- Menyertakan identitas kontak melalui argumen `--contact` pada `User-Agent`.
- Tidak membuka halaman daftar sekolah untuk kecamatan yang tercatat memiliki total program `0`.

---

## Aksesibilitas yang Diterapkan

- **Struktur semantik & navigasi keyboard:** Skip link (*"Langsung ke konten utama"*), landmark `<header>`, `<nav>`, `<main>`, `<footer>`, satu `<h1>` per halaman, urutan heading teratur, dan fokus keyboard terlihat jelas (`outline: 3px solid #DACCB7`, offset `3px`).
- **Target sentuh & keterbacaan:** Minimal `44×44px` pada kontrol interaktif, penanda non-warna (`✓` dan label teks) pada filter chip dan switch aktif, rasio kontras minimal WCAG AA di atas panel kaca gelap, serta dukungan Windows Forced Colors Mode.
- **Panel Mode Aksesibel global:** Ukuran huruf 3 tingkat, kontras tinggi (panel hampir solid `#14100D` + teks putih murni + scrim foto `0,88`), font ramah disleksia (`Lexend`), jarak baris longgar, pembaca suara konten utama (`speechSynthesis`), dan `Escape` menutup panel sambil mengembalikan fokus ke tombol pembuka.
- **Preferensi gerak & performa perangkat:** Animasi kemunculan halus (`IntersectionObserver`) hanya aktif pada `prefers-reduced-motion: no-preference`. Daftar panjang memakai `.glass-lite` (tanpa `backdrop-filter`) agar ringan di ponsel.
- **Alternatif non-visual peta:** Tersedia tombol *"Tampilkan sebagai daftar"* di `/peta` untuk pembaca layar maupun saat peta gagal dimuat.

---

## Catatan Penggunaan AI

- **Ilustrasi latar (`public/images/hero.jpg`):** Gambar ilustrasi suasana belajar inklusif dibuat dengan alat AI generatif. Keterangan asal ilustrasi dicatat di dokumentasi ini.
- **Pengembangan kode:** Penulisan kode antarmuka, skrip pengolahan data, dan dokumentasi dibantu oleh asisten pemrograman berbasis AI, lalu diarahkan, diperiksa, dan divalidasi oleh pembuat proyek.
- **Data:** Seluruh angka statistik, nama sekolah, alamat, dan status wilayah **tidak dibuat oleh AI**; semuanya dihitung langsung dari CSV hasil pengambilan data resmi Kemendikdasmen.

---

## Kredit dan Lisensi Aset

- **Data SLB & wilayah:** Referensi Data Kementerian Pendidikan Dasar dan Menengah (Kemendikdasmen), diambil November 2026.
- **Peta dasar & tile vektor:** Data peta oleh [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL), disajikan melalui [OpenFreeMap](https://openfreemap.org) & [OpenMapTiles](https://www.openmaptiles.org/), dirender menggunakan [MapLibre GL JS](https://maplibre.org/) (BSD-3-Clause).
- **Tipografi (Google Fonts, SIL Open Font License):** [Young Serif](https://fonts.google.com/specimen/Young+Serif), [Atkinson Hyperlegible Next](https://fonts.google.com/specimen/Atkinson+Hyperlegible+Next), dan [Lexend](https://fonts.google.com/specimen/Lexend).
- **Logo & favicon:** Aset final karya pembuat proyek di folder `logo/` dan `public/logo/`.
