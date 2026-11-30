# BRIEF: Aksesara (untuk agen pengkode)

Website untuk lomba HORIZON 2026, kategori Web Development ("Crack the Egg"), SDG 4, subtema 1:
**Minimnya akses pendidikan inklusif bagi anak berkebutuhan khusus (ABK)**. Pembuatnya satu orang (Ferja).
Tenggat pengumpulan menurut slide lomba: **1 Desember 2026, 23.59 WIB (hari ini)**.
**Prioritas: versi yang jalan, aman, dan ter-deploy dulu, rapi belakangan.**

Aksesara membantu orang tua dan guru menemukan SLB di seluruh Indonesia, menunjukkan wilayah yang
**belum tercatat memiliki SLB** (dihitung dari data resmi), dan menyediakan alat bantu aksesibilitas.

## Aturan keras (jangan dilanggar)

1. **Jangan mengarang apa pun**: angka, nama sekolah, testimoni, kutipan, tautan, nomor telepon, nama regulasi.
   Semua angka di UI harus dihitung dari `data/*.csv` saat build. Tidak ada angka yang ditulis tangan di komponen.
2. **Git**: commit kecil per langkah, pesan bahasa Indonesia yang jelas. Jangan ubah tanggal commit.
   Jangan `git push --force`, jangan rebase/rewrite history (commit pertama sengaja kosong dan harus tetap ada).
3. Next.js di repo ini versi 16 dengan Cache Components aktif. **Baca `AGENTS.md` dan dokumentasi lokal di
   `node_modules/next/dist/docs` sebelum menulis kode**, jangan menebak API dari ingatan.
4. Tanpa template instan. Semua kode ditulis di repo ini.
5. Dependensi seminimal mungkin. Boleh: `maplibre-gl`, `csv-parse` (hanya untuk script build). Tidak memakai
   Google Maps JS API, tidak butuh API key apa pun. Tautan "Buka rute di Google Maps" cukup berupa link biasa.
6. Tidak ada backend dan database di Tahap 1. Semua data statis (JSON hasil build).
7. **Logo sudah ada dan final. Jangan membuat, menggambar ulang, mewarnai ulang, memotong, atau meregangkan.**
   File dari pemilik ada di folder `logo/` di root repo:
   - `logo/aksesara-lockup-hd-alt.svg`: logo lengkap, sudah memuat tulisan dan tagline kecil
     "Pendidikan inklusif untuk semua". Pakai apa adanya di header dan/atau footer, dengan jarak bebas yang rapi.
   - `logo/favicon-hd.svg`: favicon. Salin ke `src/app/icon.svg`.
   Salin kedua file ke `public/logo/` bila perlu diakses sebagai aset statis. Buka kedua SVG dan catat warna
   merek yang dipakai. Beri `alt`/`aria-label`: "Aksesara, pendidikan inklusif untuk semua".
   Jangan menyalin gambar lain dari internet. Foto hero: `public/images/hero.jpg` (dari pemilik, gambar buatan AI),
   beri keterangan di UI: "Ilustrasi dibuat dengan AI".

## Data (sudah ada di folder `data/`)

- `sekolah.csv`: npsn, nama, tklb, sdlb, smplb, smlb (teks `True`/`False`), alamat, kelurahan, status
  (NEGERI/SWASTA), kode_kecamatan, detail_url. 2.449 baris, NPSN unik.
- `detail.csv`: npsn, nama, lintang, bujur, koordinat_valid, telepon, fax, kode_pos, kecamatan,
  kabupaten_kota, provinsi, naungan, semua_json. Gabungkan dengan `sekolah.csv` lewat `npsn`.
- `wilayah.csv`: tingkat (provinsi | kab_kota | kecamatan), kode_induk, kode, nama, tklb, sdlb, smplb, smlb,
  total_program.
- `ringkasan_kabkota.csv`: ringkasan per kab/kota (jumlah kecamatan, kecamatan tanpa SLB, jumlah sekolah).

Fakta penting tentang data:

- **`total_program` BUKAN jumlah sekolah.** Itu jumlah program/layanan (TKLB+SDLB+SMPLB+SMLB); satu SLB bisa
  punya beberapa jenjang. **Jumlah sekolah = jumlah NPSN unik.**
- Kode wilayah 6 digit. Kecamatan `036307` -> kab/kota = 4 digit pertama + `00` (`036300`) -> provinsi =
  2 digit pertama + `0000` (`030000`).
- Ada provinsi bernama **"Luar Negeri"** (isinya negara-negara). **Keluarkan dari semua statistik** dan dari UI.
- Koordinat dianggap layak dipakai hanya jika `koordinat_valid == True` (tidak kosong, bukan 0, di dalam
  lintang -11.5..6.5 dan bujur 94.5..141.5). Sekitar 18% sekolah tidak punya koordinat layak: **tetap tampil di
  daftar dan hitungan, tanpa titik di peta**, dengan keterangan "Lokasi belum tersedia di data".
- `telepon` bernilai kosong, `0`, atau `-` berarti tidak ada. Jangan tampilkan.
- Data berasal dari Referensi Data Kemendikdasmen, diambil November 2026. Tampilkan sumber dan waktu
  pengambilan di setiap tempat yang memuat statistik.
- Belum ada data batas wilayah (polygon), jadi **jangan membuat peta choropleth**. Jangan mengarang GeoJSON.

## Script build data

Buat `scripts/build-data.mjs` (Node, jalan lewat `npm run build:data`, juga dipanggil sebelum `next build`):

- Membaca CSV di `data/`, menggabungkan, membersihkan, mengeluarkan "Luar Negeri".
- Menulis ke `public/data/`: `sekolah.json` (array ringkas: id=npsn, nama, jenjang, status, alamat, kelurahan,
  kecamatan, kab/kota, provinsi, lat/lon bila valid, telepon bila ada), `kabkota.json` (per kab/kota: nama,
  provinsi, kode, jumlah sekolah, jumlah kecamatan, kecamatan tanpa SLB, daftar nama kecamatan tanpa SLB),
  `ringkasan.json` (total sekolah, total kab/kota, jumlah kab/kota tanpa SLB, jumlah kecamatan, kecamatan tanpa
  SLB, persentase sekolah punya koordinat), `meta.json` (sumber, bulan pengambilan data).
- Tulis juga log ringkas ke konsol dan **validasi**: jumlah sekolah = 2.449 minus entri luar negeri jika ada;
  hentikan build bila angka tidak masuk akal.

## Halaman (Tahap 1: hari ini)

Bahasa Indonesia, semua teks nyata (bukan lorem ipsum).

1. **`/` Beranda.** Urutan: hero (judul pendek, satu kalimat penjelasan, kotak cari kab/kota atau nama sekolah,
   foto `hero.jpg` bersisian dengan teks, bukan overlay teks di atas wajah) -> "Daerah yang belum terjangkau"
   (angka dari `ringkasan.json`, plus daftar singkat provinsi dengan kab/kota tanpa SLB tercatat) -> tiga jalur
   masuk (Cari sekolah, Alat bantu, Tentang data) -> catatan data & batasannya -> footer.
2. **`/cari`** Pencarian dan daftar sekolah: cari nama/NPSN/kab-kota, filter provinsi, jenjang, status. Hasil
   dipaginasi atau virtualisasi ringan. Kartu sekolah: nama, jenjang, alamat, kelurahan/kecamatan/kab,
   status, tautan "Buka rute di Google Maps" (hanya jika koordinat layak), telepon bila ada.
3. **`/peta`** Peta MapLibre GL JS dengan tile vektor OpenStreetMap lewat OpenFreeMap (**verifikasi URL style
   dari dokumentasi resmi OpenFreeMap, jangan menebak**). Titik sekolah ber-cluster, klik titik menampilkan
   ringkasan. Tampilkan atribusi OpenStreetMap/OpenFreeMap. Sediakan alternatif teks (daftar) untuk pengguna
   pembaca layar. Peta dimuat lazy (client component), jangan memperlambat halaman lain.
4. **`/daerah`** "Daerah belum terjangkau": tabel/daftar kab/kota tanpa SLB tercatat per provinsi, dan
   kecamatan tanpa SLB per kab/kota yang dipilih. Teks wajib: *"tidak ada SLB yang tercatat di data
   Kemendikdasmen"*, **bukan** *"tidak ada SLB"* atau *"tidak ada layanan"*. Jelaskan bahwa sekolah inklusi
   reguler tidak termasuk dalam data ini.
5. **`/alat`** Alat bantu: **Papan bicara**: tombol kategori (sapaan, kebutuhan, perasaan, dst.) dan kotak teks
   bebas, diucapkan dengan Web Speech API (`speechSynthesis`, `lang: id-ID`), pengaturan kecepatan. Deteksi
   apakah suara bahasa Indonesia tersedia; bila tidak, tampilkan pesan jelas (kualitas suara bervariasi per
   perangkat). Tidak ada gambar simbol buatan; teks yang besar dan kontras sudah cukup.
6. **`/tentang`** Tentang data dan metode: sumber, cara hitung (NPSN unik vs total program), batas data,
   koordinat tidak lengkap, bahwa lokasi diambil dari data Kemendikdasmen, dasar proyek (SDG 4), kredit
   (OpenStreetMap/OpenFreeMap, font, ilustrasi AI), tautan ke repo.

Belum dikerjakan di Tahap 1 (Tahap 2, jangan dibuat kecuali diminta): formulir laporan lokasi (butuh database),
panduan orang tua, toolkit guru.

## Mode aksesibel (panel tetap, bisa dibuka dari semua halaman)

- Ukuran huruf (3 tingkat), kontras tinggi, font ramah disleksia (Lexend), jarak baris lebih longgar, tombol
  "Baca halaman ini" (speechSynthesis membaca konten utama), tombol berhenti.
- Preferensi disimpan di `localStorage` (bungkus try/catch) dan diterapkan lewat atribut di `<html>` agar tidak
  berkedip saat load (script inline kecil sebelum render). Panel harus bisa dioperasikan keyboard, memakai
  `aria-expanded`, `aria-controls`, dan fokus kembali ke tombol saat ditutup.

## Desain (jangan menyimpang tanpa alasan)

Arah: editorial hangat seperti cetakan, tenang, bukan tampilan SaaS. **Jika warna logo bentrok dengan palet di
bawah, warna logo menang** (sesuaikan aksen, jangan ubah logo). Palet awal diambil dari foto hero:

- Latar `#F4EDE0`, teks `#2B3238`, aksen utama `#6B4A3A`, aksen kedua `#4A5D70`, pasir `#C7B29D` / `#DACCB7`
  (khusus dekorasi/garis, **jangan untuk teks atau tombol**, kontrasnya hanya 2,3:1).
- Rasio kontras terukur terhadap latar krem: teks 11,2:1, coklat 6,8:1, biru-abu 5,8:1. Pertahankan minimal AA
  (4,5:1 teks biasa) dan periksa warna baru sebelum dipakai.
- Font lewat `next/font/google`: **Young Serif** (judul), **Atkinson Hyperlegible Next** (isi), **Lexend**
  (mode disleksia). Verifikasi nama modul font yang tersedia; bila tidak ada, pilih pengganti setara dan catat.
- **Hindari tampilan "buatan AI"**: gradien ungu/biru, kartu tiga ikon sejajar, ikon emoji sebagai dekorasi,
  glassmorphism, bayangan tebal, sudut membulat berlebihan di semua elemen, rata tengah di semua seksi,
  teks marketing generik ("revolusioner", "terdepan"). Gunakan tata letak asimetris, garis tipis, tipografi
  sebagai elemen utama, dan angka besar dari data sebagai fokus visual.
- Responsif dari lebar 360px. Target sentuh minimal 44px. Hormati `prefers-reduced-motion`.

## Aksesibilitas dan kualitas (masuk penilaian)

- Skip link, landmark semantik (`header`, `nav`, `main`, `footer`), satu `h1` per halaman, urutan heading benar.
- Fokus keyboard terlihat jelas, semua fungsi bisa dipakai tanpa mouse, `alt` deskriptif untuk gambar bermakna.
- Jangan menyampaikan informasi hanya lewat warna.
- Jalankan `npm run lint` dan `npm run build` dan perbaiki semua error sebelum menyatakan selesai.
- Tambahkan README.md (latar belakang, tujuan, fitur, tech stack, cara menjalankan, sumber & batas data, catatan
  penggunaan AI, lisensi aset). **README ditulis jujur sesuai kondisi kode yang ada.**

## Pembagian sesi (dua sesi, masing-masing dibatasi 45 menit)

Setelah **setiap butir**: jalankan `npm run build`, perbaiki error, lalu commit. Kalau sisa waktu tidak cukup
untuk butir berikutnya, **berhenti** dan tulis ringkasan: yang selesai, yang belum, error yang tersisa.

### Sesi 1 (target 45 menit)
1. Font, token warna, layout dasar (header dengan logo, footer, skip link), favicon, panel mode aksesibel dasar
   (ukuran huruf, kontras tinggi, font disleksia, jarak baris).
2. `scripts/build-data.mjs` + validasi, output `public/data/*`.
3. Beranda (hero, angka dari data, daerah belum terjangkau ringkas, tiga jalur masuk, catatan data).
4. `/daerah` dan `/tentang`.
5. `/cari`.

### Sesi 2 (target 45 menit)
6. `/peta`.
7. `/alat`: papan bicara + tombol "Baca halaman ini" di panel aksesibel.
8. README, `npm run lint`, `npm run build`, cek lebar 360px dan operasi keyboard saja.

## Definisi selesai Tahap 1

`npm run build` sukses tanpa error; semua halaman di atas bisa dibuka; semua angka berasal dari data;
tidak ada teks placeholder; tidak ada konsol error; tampil baik di 360px dan desktop; fokus keyboard terlihat.
