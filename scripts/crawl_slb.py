#!/usr/bin/env python3
"""
Crawler data Program/Layanan SLB dari Referensi Data Kemendikdasmen.

Alur: halaman nasional/provinsi -> kab/kota -> kecamatan -> daftar sekolah.
- Semua halaman disimpan ke folder raw/ (cache), jadi menjalankan ulang tidak
  mengulang permintaan dan bisa dilanjutkan kalau terputus.
- Ada jeda antar permintaan dan retry. Jangan dikecilkan.
- Baris kecamatan dengan total 0 TETAP dicatat (itu data "daerah tanpa SLB"),
  tapi halaman sekolahnya tidak dibuka.
- Jumlah baris yang terbaca dibandingkan dengan teks "N wilayah"/"N satuan
  pendidikan" di halaman. Kalau berbeda, dicatat di warnings.log.

Pakai:
  pip install requests beautifulsoup4
  python crawl_slb.py --start-url "<URL halaman level atas>" --contact "emailmu@contoh.com" --limit 5
Uji dulu dengan --limit kecil, lihat hasilnya, baru jalankan tanpa --limit.
"""
import argparse
import csv
import re
import sys
import time
from pathlib import Path

import requests
from bs4 import BeautifulSoup

BASE = "https://referensi.data.kemendikdasmen.go.id"
LINK_RE = re.compile(r"/program/slb/(\d{6})/(\d)/all")
COUNT_RE = re.compile(r"(\d+)\s+(wilayah|satuan pendidikan)", re.I)
TINGKAT = {0: "provinsi", 1: "kab_kota", 2: "kecamatan"}

RAW = Path("raw")
OUT = Path("out")


def norm_header(text):
    text = re.sub(r"[^A-Za-z0-9 ]", " ", text)
    return re.sub(r"\s+", " ", text).strip().lower()


def to_int(text):
    digits = re.sub(r"[^0-9]", "", text)
    return int(digits) if digits else 0


def is_checked(text):
    return text.strip() not in ("", "-", "\u2013", "\u2014")


class Crawler:
    def __init__(self, delay, contact):
        self.delay = delay
        self.session = requests.Session()
        self.session.headers["User-Agent"] = (
            f"HorizonWebDev-student-project (data pendidikan inklusif; kontak: {contact})"
        )
        self.network_calls = 0

    def fetch(self, code, level, url):
        RAW.mkdir(exist_ok=True)
        cache = RAW / f"{code}_{level}.html"
        if cache.exists():
            return cache.read_text(encoding="utf-8")
        last_err = None
        for attempt in range(4):
            try:
                resp = self.session.get(url, timeout=30)
                if resp.status_code == 200:
                    cache.write_text(resp.text, encoding="utf-8")
                    self.network_calls += 1
                    time.sleep(self.delay)
                    return resp.text
                last_err = f"HTTP {resp.status_code}"
            except requests.RequestException as exc:
                last_err = str(exc)
            time.sleep(self.delay * (2 ** attempt) * 2)
        raise RuntimeError(f"Gagal mengambil {url}: {last_err}")


def read_table(soup):
    table = soup.find("table")
    if table is None:
        return [], []
    headers = [norm_header(th.get_text(" ", strip=True)) for th in table.find_all("th")]
    rows = []
    for tr in table.find_all("tr"):
        tds = tr.find_all("td")
        if tds:
            rows.append(tr)
    return headers, rows


def parse_page(html, level, code, warn):
    soup = BeautifulSoup(html, "html.parser")
    headers, rows = read_table(soup)
    m = COUNT_RE.search(soup.get_text(" ", strip=True))
    if m and int(m.group(1)) != len(rows):
        warn(f"{code}/{level}: halaman menyebut {m.group(1)} {m.group(2)}, "
             f"tapi HTML hanya berisi {len(rows)} baris (mungkin paginasi dari JS)")
    if not m:
        warn(f"{code}/{level}: teks jumlah baris tidak ditemukan, tidak bisa divalidasi")
    result = []
    for tr in rows:
        cells = [td.get_text(" ", strip=True) for td in tr.find_all("td")]
        link = tr.find("a", href=True)
        data = {}
        for i, cell in enumerate(cells):
            if i < len(headers):
                data[headers[i]] = cell
        data["_href"] = link["href"] if link else ""
        data["_link_text"] = link.get_text(strip=True) if link else ""
        result.append(data)
    return result


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--start-url", required=True, help="URL halaman level atas (nasional atau provinsi)")
    ap.add_argument("--contact", required=True, help="email/kontakmu, dicantumkan di User-Agent")
    ap.add_argument("--delay", type=float, default=1.5, help="jeda detik antar permintaan jaringan")
    ap.add_argument("--limit", type=int, default=0, help="maks halaman diproses (0 = tanpa batas), untuk uji coba")
    args = ap.parse_args()

    OUT.mkdir(exist_ok=True)
    warn_file = open(OUT / "warnings.log", "a", encoding="utf-8")

    def warn(msg):
        print("PERINGATAN:", msg)
        warn_file.write(msg + "\n")

    crawler = Crawler(args.delay, args.contact)
    regions, schools = [], []
    queue = [args.start_url]
    visited = set()
    processed = 0

    try:
        while queue:
            url = queue.pop(0)
            m = LINK_RE.search(url)
            if m:
                code, level = m.group(1), int(m.group(2))
            else:
                code, level = "000000", 0
            key = (code, level)
            if key in visited:
                continue
            visited.add(key)
            if args.limit and processed >= args.limit:
                break
            full_url = url if url.startswith("http") else BASE + url
            try:
                html = crawler.fetch(code, level, full_url)
            except RuntimeError as exc:
                warn(str(exc))
                continue
            processed += 1
            rows = parse_page(html, level, code, warn)
            print(f"[{processed}] level {level} kode {code}: {len(rows)} baris "
                  f"(permintaan jaringan: {crawler.network_calls})")

            if level == 3:
                for r in rows:
                    npsn = r.get("npsn", "")
                    schools.append({
                        "npsn": npsn,
                        "nama": r.get("nama satuan pendidikan", r["_link_text"]),
                        "tklb": is_checked(r.get("tklb", "")),
                        "sdlb": is_checked(r.get("sdlb", "")),
                        "smplb": is_checked(r.get("smplb", "")),
                        "smlb": is_checked(r.get("smlb", "")),
                        "alamat": r.get("alamat", ""),
                        "kelurahan": r.get("kelurahan", ""),
                        "status": r.get("status", ""),
                        "kode_kecamatan": code,
                        "detail_url": r["_href"].split("?")[0],
                    })
            else:
                for r in rows:
                    lm = LINK_RE.search(r["_href"])
                    child_code = lm.group(1) if lm else ""
                    total = to_int(r.get("total", "0"))
                    tingkat = TINGKAT.get(level, f"level{level}")
                    regions.append({
                        "tingkat": tingkat,
                        "kode_induk": code,
                        "kode": child_code,
                        "nama": r["_link_text"] or next(iter(r.values()), ""),
                        "tklb": to_int(r.get("tklb", "0")),
                        "sdlb": to_int(r.get("sdlb", "0")),
                        "smplb": to_int(r.get("smplb", "0")),
                        "smlb": to_int(r.get("smlb", "0")),
                        "total_program": total,
                    })
                    if not r["_href"] or not lm:
                        warn(f"{code}/{level}: baris '{r['_link_text']}' tanpa tautan ke level berikutnya")
                        continue
                    if tingkat == "kecamatan" and total == 0:
                        continue  # dicatat, tapi tidak perlu dibuka
                    queue.append(r["_href"])
    finally:
        def dump(path, rows):
            if not rows:
                return
            with open(path, "w", newline="", encoding="utf-8") as f:
                w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
                w.writeheader()
                w.writerows(rows)
        dump(OUT / "wilayah.csv", regions)
        dump(OUT / "sekolah.csv", schools)
        warn_file.close()
        print(f"\nSelesai/berhenti. wilayah: {len(regions)} baris, sekolah: {len(schools)} baris, "
              f"permintaan jaringan: {crawler.network_calls}")
        print("Hasil di folder out/, cache halaman di folder raw/.")


if __name__ == "__main__":
    sys.exit(main())
