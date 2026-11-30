#!/usr/bin/env python3
"""
Cek kualitas koordinat di out/detail.csv. Hanya pustaka standar.
Pakai (di folder crawler):  & $py cek_koordinat.py
"""
import csv
from collections import Counter, defaultdict

LAT_RANGE = (-11.5, 6.5)
LON_RANGE = (94.5, 141.5)


def num(x):
    try:
        return float(x)
    except (TypeError, ValueError):
        return None


rows = list(csv.DictReader(open("out/detail.csv", newline="", encoding="utf-8")))
print(f"total sekolah di detail.csv: {len(rows)}")

alasan = Counter()
contoh = defaultdict(list)
for r in rows:
    lat, lon = num(r["lintang"]), num(r["bujur"])
    if lat is None or lon is None:
        k = "kosong"
    elif lat == 0 and lon == 0:
        k = "nol (0,0)"
    elif not (LAT_RANGE[0] <= lat <= LAT_RANGE[1] and LON_RANGE[0] <= lon <= LON_RANGE[1]):
        k = "di luar kotak Indonesia"
    else:
        k = "lolos cek kasar"
    alasan[k] += 1
    if k != "lolos cek kasar" and len(contoh[k]) < 6:
        contoh[k].append((r["npsn"], r["nama"], r["lintang"], r["bujur"], r["provinsi"] or r["kecamatan"]))

print("\n=== STATUS KOORDINAT ===")
for k, v in alasan.most_common():
    print(f"{k}: {v} ({100 * v / len(rows):.1f}%)")
for k, items in contoh.items():
    print(f"\ncontoh '{k}':")
    for it in items:
        print("  ", it)

# titik yang sama persis dipakai banyak sekolah
pasangan = Counter((r["lintang"], r["bujur"]) for r in rows if r["koordinat_valid"] == "True")
dobel = [(p, c) for p, c in pasangan.items() if c > 1]
print(f"\nkoordinat yang dipakai >1 sekolah: {len(dobel)} titik")
for p, c in sorted(dobel, key=lambda x: -x[1])[:5]:
    print("  ", p, "dipakai", c, "sekolah")

telp = sum(1 for r in rows if r["telepon"].strip() not in ("", "0", "-"))
print(f"\nsekolah dengan nomor telepon terisi (bukan kosong/0/-): {telp} dari {len(rows)}")
