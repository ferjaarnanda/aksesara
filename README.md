# Aksesara

Repositori: https://github.com/ferjaarnanda/aksesara  
Situs live: [isi URL produksi setelah deploy]

## Apa itu Aksesara

Aksesara adalah situs web untuk mencari Sekolah Luar Biasa (SLB) di seluruh Indonesia dan melihat daerah yang belum tercatat memiliki SLB. Data sekolah diambil dari Referensi Data Kemendikdasmen, lalu diolah menjadi berkas statis agar halaman bisa dibuka cepat dan ringan di ponsel maupun komputer.

Selain direktori dan peta sebaran, situs ini juga menyediakan papan bicara bahasa Indonesia yang berjalan langsung di peramban, formulir laporan warga untuk mencatat sekolah atau lokasi yang keliru, serta panel pengaturan tampilan untuk memudahkan pembacaan.

## Masalah yang ingin dijawab

Di portal referensi resmi, daftar SLB tersebar per tingkat wilayah dan sulit dilihat secara menyeluruh. Orang tua atau guru yang ingin mencari SLB di kecamatan tertentu harus membuka beberapa halaman sekaligus, sementara daerah yang belum punya SLB tercatat tidak langsung terlihat.

Dari pengolahan data November 2026 terhadap 514 kabupaten/kota dan 7.259 kecamatan di 38 provinsi, masih ada 39 kabupaten/kota dan 5.530 kecamatan yang tidak memiliki SLB tercatat di data Kemendikdasmen. Aksesara dibuat supaya data tersebut lebih mudah dicari dan dibaca dalam satu tempat.

## Yang bisa dilakukan sekarang

- Mencari SLB di `/cari` menurut nama sekolah, NPSN, alamat, kelurahan, kecamatan, filter bertingkat provinsi/kabupaten-kota/kecamatan, jenjang (TKLB, SDLB, SMPLB, SMLB), dan status negeri atau swasta. Semua filter tersimpan di URL agar bisa dibagikan.
- Melihat sebaran titik SLB yang memiliki koordinat valid di `/peta`, memfokuskan peta ke provinsi atau kabupaten/kota tertentu, dan membuka daftar teks sebagai alternatif non-visual.
- Melihat tabel 39 kabupaten/kota tanpa SLB tercatat di `/daerah` serta mengecek daftar kecamatan tanpa SLB tercatat pada setiap kabupaten/kota.
- Menggunakan papan bicara bahasa Indonesia di `/alat` berbasis Web Speech API dengan 5 kategori kalimat, kotak ketik bebas, dan pengatur kecepatan suara.
- Mengirim laporan sekolah yang belum tercatat atau data lokasi yang keliru lewat `/lapor` (disimpan ke Postgres di Neon lewat `POST /api/lapor`).
- Membaca penjelasan sumber, metode hitung, dan batas data di `/tentang`.
- Mengubah ukuran huruf, kontras tinggi, font ramah disleksia (Lexend), jarak baris, pengurangan gerakan, dan pembaca suara halaman utama lewat tombol Mode Aksesibel di semua halaman.

## Data dan batasnya

Data berasal dari Referensi Data Kemendikdasmen (referensi.data.kemendikdasmen.go.id), diambil pada November 2026. Seluruh angka dihitung saat build dari berkas CSV di folder `data/` menggunakan `scripts/build-data.mjs`.

- Jumlah SLB tercatat adalah 2.449 sekolah (674 negeri dan 1.775 swasta) berdasarkan NPSN unik di 38 provinsi. Angka total program di rekap Kemendikdasmen adalah 7.334 karena satu SLB bisa membuka lebih dari satu jenjang sekaligus.
- Wilayah Luar Negeri dikeluarkan dari seluruh hitungan agar data berfokus pada wilayah Indonesia.
- Hanya 2.001 dari 2.449 sekolah (81,7%) yang memiliki koordinat valid di rentang wilayah Indonesia (lintang -11,5 sampai 6,5 dan bujur 94,5 sampai 141,5). Sebanyak 448 sekolah sisanya tidak tampil di peta, tetapi tetap ada di daftar pencarian dan statistik.
- Data ini hanya mencakup SLB yang tercatat di Kemendikdasmen dan belum mencakup sekolah reguler penyelenggara pendidikan inklusif. Daerah yang tercatat tanpa SLB belum tentu tanpa layanan pendidikan inklusif sama sekali.
- Nomor telepon seluler (diawali 08 atau +628) sengaja disaring keluar saat build demi privasi, sehingga hanya nomor telepon tetap sekolah yang ditampilkan.
- Belum tersedia berkas poligon batas wilayah (GeoJSON) resmi, jadi situs tidak menampilkan peta choropleth.
- Laporan warga yang dikirim lewat `/lapor` tidak otomatis tayang ke publik dan hanya disimpan di basis data untuk ditinjau manual.

## Teknologi

Situs dibangun dengan Next.js 16 (App Router, Cache Components, Turbopack), React 19, TypeScript, dan Tailwind CSS 4. Peta menggunakan MapLibre GL JS dengan tile vektor OpenFreeMap yang warnanya disesuaikan di sisi klien. Direktori sekolah dan statistik disajikan dari berkas JSON statis di `public/data/`, sedangkan fitur laporan warga menggunakan PostgreSQL di Neon melalui `@neondatabase/serverless` tanpa ORM dengan query berparameter. Skrip pengambilan data awal di `scripts/` ditulis dalam Python 3 (`requests` dan `beautifulsoup4`), dan pengolahan data build memakai Node.js (`csv-parse`).

## Menjalankan di komputer sendiri

Pastikan Node.js 20 atau lebih baru dan npm sudah terpasang.

```bash
npm install
npm run build:data
npm run dev
```

Buka `http://localhost:3000` di peramban.

Untuk mengaktifkan penyimpanan formulir `/lapor` ke Neon Postgres:

1. Buat database di Neon (https://neon.tech) dan salin connection string PostgreSQL.
2. Salin `.env.example` menjadi `.env.local` (jangan commit `.env.local` ke git).
3. Isi `DATABASE_URL` dengan connection string Neon dan `REPORT_SALT` dengan string acak panjang (disarankan minimal 32 karakter) untuk hashing anonim pembatas spam.
4. Inisialisasi tabel `laporan` dan indeks `(ip_hash, dibuat_pada)` secara idempoten:

```bash
npm run db:init
```

Di sisi server, endpoint `POST /api/lapor` membersihkan karakter kontrol, memvalidasi panjang serta format tiap kolom, mengecek header `Origin`, memasang honeypot tersembunyi dan batas jeda render 3 detik, serta membatasi maksimal 5 laporan per jam per hash SHA-256 alamat IP (`IP + REPORT_SALT`). Alamat IP mentah tidak pernah disimpan dan formulir tidak meminta data pribadi pelapor.

Pemeriksaan lokal sebelum build produksi:

```bash
npm run lint
npm run build
```

## Penggunaan AI

Foto ilustrasi latar belakang (`public/images/hero.jpg`) dibuat menggunakan alat AI generatif. Penulisan kode antarmuka, skrip pengolahan data, dan dokumentasi dibantu oleh asisten pemrograman berbasis AI, kemudian diarahkan, ditinjau, dan diuji ulang oleh pembuat proyek.

Seluruh data sekolah, alamat, koordinat, dan angka statistik tidak dibuat oleh AI. Data diambil dari Referensi Data Kemendikdasmen melalui skrip Python yang ada di folder `scripts/` (`crawl_slb.py`, `crawl_detail.py`, `analisis.py`, `cek_koordinat.py`) dan digabungkan lewat `scripts/build-data.mjs`.

## Aksesibilitas

Halaman disusun dengan landmark semantik, satu `h1` per halaman, tautan "Langsung ke konten utama", fokus keyboard yang terlihat jelas, target sentuh minimal 44x44 px pada kontrol interaktif, rasio kontras minimal WCAG AA pada panel kaca, alternatif daftar teks di halaman peta, serta dukungan Windows Forced Colors Mode.

Panel Mode Aksesibel menyediakan pengatur ukuran huruf (3 tingkat), kontras tinggi, font Lexend, jarak baris longgar, pengaturan Kurangi gerakan (selain mengikuti `prefers-reduced-motion` sistem), dan pembaca suara konten utama. Meski begitu, situs ini belum diuji langsung bersama pengguna tunanetra, pengguna pembaca layar harian, maupun pengguna tunarungu. Masukan langsung dari pengguna tetap dibutuhkan untuk perbaikan selanjutnya.

## Kredit dan lisensi aset

- Data sekolah dan wilayah: Referensi Data Kementerian Pendidikan Dasar dan Menengah (Kemendikdasmen), diambil November 2026.
- Peta dasar dan tile vektor: data oleh OpenStreetMap contributors (ODbL), disajikan lewat OpenFreeMap dan OpenMapTiles, dirender dengan MapLibre GL JS (BSD-3-Clause).
- Huruf: Young Serif, Atkinson Hyperlegible Next, dan Lexend dari Google Fonts (SIL Open Font License).
- Logo dan favicon: aset karya pembuat proyek di folder `logo/` dan `public/logo/`.
