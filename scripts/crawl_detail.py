#!/usr/bin/env python3
"""
Tahap 2: buka halaman detail tiap sekolah (dari out/sekolah.csv) dan ambil
lintang, bujur, kontak, dan data identitas.

- Cache di folder raw_detail/ (bisa dilanjutkan kalau terputus).
- Jeda antar permintaan dan retry, sama seperti tahap 1.
- Koordinat diberi bendera 'koordinat_valid' (False kalau kosong, 0, atau di
  luar kotak kasar wilayah Indonesia). Ini BUKAN bukti titiknya benar; cek
  lebih lanjut (masuk wilayah kab/kota yang tepat) dilakukan di tahap lain.
- Semua pasangan label/nilai di halaman juga disimpan di kolom 'semua_json'.

Pakai:
  python crawl_detail.py --contact "emailmu@contoh.com" --limit 5   (uji kecil)
  python crawl_detail.py --contact "emailmu@contoh.com"             (semua)
"""
import argparse
import csv
import json
import re
import sys
import time
from pathlib import Path

import requests
from bs4 import BeautifulSoup

BASE = "https://referensi.data.kemendikdasmen.go.id"
RAW = Path("raw_detail")
OUT = Path("out")

# Kotak kasar Indonesia (lintang -11.5..6.5, bujur 94.5..141.5)
LAT_RANGE = (-11.5, 6.5)
LON_RANGE = (94.5, 141.5)


def to_float(text):
    try:
        return float(str(text).replace(",", ".").strip())
    except ValueError:
        return None


def parse_detail(html):
    soup = BeautifulSoup(html, "html.parser")
    pairs = {}
    for row in soup.select(".detail-row"):
        label = row.select_one(".detail-label")
        value = row.select_one(".detail-value")
        if label is not None and value is not None:
            key = re.sub(r"\s+", " ", label.get_text(" ", strip=True))
            pairs[key] = re.sub(r"\s+", " ", value.get_text(" ", strip=True))
    return pairs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--contact", required=True)
    ap.add_argument("--delay", type=float, default=1.5)
    ap.add_argument("--limit", type=int, default=0)
    args = ap.parse_args()

    RAW.mkdir(exist_ok=True)
    with open(OUT / "sekolah.csv", newline="", encoding="utf-8") as f:
        schools = list(csv.DictReader(f))

    seen, todo = set(), []
    for s in schools:
        if s["npsn"] and s["npsn"] not in seen:
            seen.add(s["npsn"])
            todo.append(s)
    print(f"{len(todo)} sekolah unik akan diproses.")

    session = requests.Session()
    session.headers["User-Agent"] = (
        f"HorizonWebDev-student-project (data pendidikan inklusif; kontak: {args.contact})"
    )
    warn_file = open(OUT / "warnings_detail.log", "a", encoding="utf-8")
    results, network, processed = [], 0, 0

    try:
        for s in todo:
            if args.limit and processed >= args.limit:
                break
            npsn = s["npsn"]
            cache = RAW / f"{npsn}.html"
            html = None
            if cache.exists():
                html = cache.read_text(encoding="utf-8")
            else:
                url = BASE + s["detail_url"]
                err = None
                for attempt in range(4):
                    try:
                        resp = session.get(url, timeout=30)
                        if resp.status_code == 200:
                            html = resp.text
                            cache.write_text(html, encoding="utf-8")
                            network += 1
                            time.sleep(args.delay)
                            break
                        err = f"HTTP {resp.status_code}"
                    except requests.RequestException as exc:
                        err = str(exc)
                    time.sleep(args.delay * (2 ** attempt) * 2)
                if html is None:
                    warn_file.write(f"{npsn}: gagal diambil ({err})\n")
                    print("PERINGATAN: gagal", npsn, err)
                    continue
            processed += 1
            pairs = parse_detail(html)
            lat = to_float(pairs.get("Lintang", ""))
            lon = to_float(pairs.get("Bujur", ""))
            valid = (
                lat is not None and lon is not None
                and not (lat == 0 and lon == 0)
                and LAT_RANGE[0] <= lat <= LAT_RANGE[1]
                and LON_RANGE[0] <= lon <= LON_RANGE[1]
            )
            if not pairs:
                warn_file.write(f"{npsn}: tidak ada pasangan label/nilai di halaman\n")
            results.append({
                "npsn": npsn,
                "nama": s["nama"],
                "lintang": lat if lat is not None else "",
                "bujur": lon if lon is not None else "",
                "koordinat_valid": valid,
                "telepon": pairs.get("Telepon", ""),
                "fax": pairs.get("Fax", ""),
                "kode_pos": pairs.get("Kode Pos", ""),
                "kecamatan": pairs.get("Kecamatan", ""),
                "kabupaten_kota": pairs.get("Kabupaten/Kota", ""),
                "provinsi": pairs.get("Provinsi", ""),
                "naungan": pairs.get("Naungan/Yayasan", ""),
                "semua_json": json.dumps(pairs, ensure_ascii=False),
            })
            if processed % 100 == 0:
                print(f"[{processed}/{len(todo)}] permintaan jaringan: {network}")
    finally:
        if results:
            with open(OUT / "detail.csv", "w", newline="", encoding="utf-8") as f:
                w = csv.DictWriter(f, fieldnames=list(results[0].keys()))
                w.writeheader()
                w.writerows(results)
        warn_file.close()
        ok = sum(1 for r in results if r["koordinat_valid"] is True)
        print(f"\nSelesai/berhenti. diproses: {len(results)}, koordinat valid: {ok}, "
              f"permintaan jaringan: {network}")
        print("Hasil: out/detail.csv, peringatan: out/warnings_detail.log")


if __name__ == "__main__":
    sys.exit(main())
