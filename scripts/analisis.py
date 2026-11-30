#!/usr/bin/env python3
"""
Validasi hasil crawl tahap 1 (out/wilayah.csv dan out/sekolah.csv) dan buat
ringkasan per kab/kota (out/ringkasan_kabkota.csv). Hanya pustaka standar Python.

Pakai:  & $py analisis.py
Hasil yang dicetak di layar tolong dikirim ke chat.
"""
import csv
from collections import defaultdict
from pathlib import Path

OUT = Path("out")


def read(path):
    with open(path, newline="", encoding="utf-8") as f:
        return list(csv.DictReader(f))


def b(v):
    return str(v).strip().lower() == "true"


def main():
    wil = read(OUT / "wilayah.csv")
    sek = read(OUT / "sekolah.csv")

    print("=== RINGKASAN UMUM ===")
    per_tingkat = defaultdict(int)
    for r in wil:
        per_tingkat[r["tingkat"]] += 1
    for k, v in per_tingkat.items():
        print(f"baris wilayah tingkat {k}: {v}")
    print(f"baris sekolah: {len(sek)}")

    npsn_count = defaultdict(list)
    for s in sek:
        npsn_count[s["npsn"]].append(s)
    print(f"NPSN unik: {len(npsn_count)}")
    dups = {k: v for k, v in npsn_count.items() if len(v) > 1}
    print(f"NPSN muncul lebih dari sekali: {len(dups)}")
    for k, v in list(dups.items())[:10]:
        print("  ", k, v[0]["nama"], "di kecamatan", [x["kode_kecamatan"] for x in v])
    kosong = [s for s in sek if not s["npsn"].strip()]
    print(f"baris sekolah tanpa NPSN: {len(kosong)}")

    prov = {r["kode"]: r for r in wil if r["tingkat"] == "provinsi"}
    kab = {r["kode"]: r for r in wil if r["tingkat"] == "kab_kota"}
    kec = {r["kode"]: r for r in wil if r["tingkat"] == "kecamatan"}

    print("\n=== CEK KONSISTENSI TOTAL PROGRAM ===")
    # provinsi vs jumlah kab/kota anaknya
    sum_kab = defaultdict(int)
    for r in kab.values():
        sum_kab[r["kode_induk"]] += int(r["total_program"])
    mis = [(prov[k]["nama"], int(prov[k]["total_program"]), sum_kab[k])
           for k in prov if k in sum_kab and int(prov[k]["total_program"]) != sum_kab[k]]
    print(f"provinsi vs jumlah kab/kota: {len(mis)} tidak cocok dari {len(sum_kab)} provinsi yang diperiksa")
    for m in mis[:15]:
        print("  ", m)
    # kab/kota vs jumlah kecamatan anaknya
    sum_kec = defaultdict(int)
    for r in kec.values():
        sum_kec[r["kode_induk"]] += int(r["total_program"])
    mis = [(kab[k]["nama"], int(kab[k]["total_program"]), sum_kec[k])
           for k in kab if k in sum_kec and int(kab[k]["total_program"]) != sum_kec[k]]
    print(f"kab/kota vs jumlah kecamatan: {len(mis)} tidak cocok dari {len(sum_kec)} kab/kota yang diperiksa")
    for m in mis[:15]:
        print("  ", m)
    # kecamatan vs program dari daftar sekolah
    prog_sek = defaultdict(int)
    sek_per_kec = defaultdict(set)
    for s in sek:
        prog_sek[s["kode_kecamatan"]] += sum(b(s[j]) for j in ("tklb", "sdlb", "smplb", "smlb"))
        sek_per_kec[s["kode_kecamatan"]].add(s["npsn"])
    mis = [(kec[k]["nama"], k, int(kec[k]["total_program"]), prog_sek.get(k, 0))
           for k in kec if int(kec[k]["total_program"]) != prog_sek.get(k, 0)]
    print(f"kecamatan vs program dari daftar sekolah: {len(mis)} tidak cocok dari {len(kec)} kecamatan")
    for m in mis[:15]:
        print("  ", m)

    print("\n=== RINGKASAN PER KAB/KOTA ===")
    sek_per_kab = defaultdict(set)
    for k, npsns in sek_per_kec.items():
        sek_per_kab[k[:4] + "00"] |= npsns
    kec_per_kab = defaultdict(list)
    for r in kec.values():
        kec_per_kab[r["kode_induk"]].append(r)
    rows = []
    for kode, r in kab.items():
        ks = kec_per_kab.get(kode, [])
        rows.append({
            "kode_kabkota": kode,
            "provinsi": prov.get(r["kode_induk"], {}).get("nama", r["kode_induk"]),
            "kabkota": r["nama"],
            "jumlah_kecamatan": len(ks),
            "kecamatan_tanpa_slb": sum(1 for x in ks if int(x["total_program"]) == 0),
            "jumlah_sekolah": len(sek_per_kab.get(kode, set())),
            "total_program": r["total_program"],
        })
    with open(OUT / "ringkasan_kabkota.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys()))
        w.writeheader()
        w.writerows(rows)
    nol = [r for r in rows if r["jumlah_sekolah"] == 0]
    print(f"kab/kota terbaca: {len(rows)}; kab/kota tanpa satu pun SLB di daftar: {len(nol)}")
    for r in nol[:60]:
        print(f"   {r['provinsi']} - {r['kabkota']} (kecamatan: {r['jumlah_kecamatan']})")
    print(f"kecamatan total: {len(kec)}; kecamatan tanpa SLB: {sum(1 for r in kec.values() if int(r['total_program']) == 0)}")
    print("\nFile ringkasan: out/ringkasan_kabkota.csv")


if __name__ == "__main__":
    main()
