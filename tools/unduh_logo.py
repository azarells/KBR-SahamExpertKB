# -*- coding: utf-8 -*-
"""Unduh logo 64 emiten + logo penyedia indeks ke dashboard/logo/ (sekali saja; sesudahnya tampil tanpa internet).

Sumber: ikon resmi situs perusahaan / bursa (layanan favicon Google, 128 px). Daftar situs ada di dashboard/assets/logo.js.
Logo yang kurang bagus boleh diganti manual: unduh logo resmi lewat browser, simpan sebagai dashboard/logo/<KODE>.png.
Pemakaian:  python3 tools/unduh_logo.py            (lewati yang sudah ada)
            python3 tools/unduh_logo.py --ulang    (unduh ulang semua)
"""
import os, re, sys, time, urllib.request

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = os.path.join(HERE, "dashboard", "assets", "logo.js")
OUT = os.path.join(HERE, "dashboard", "logo")
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"


def daftar():
    s = open(JS, encoding="utf-8").read()
    blok = s.split("const EMITEN_WEB = {", 1)[1].split("};", 1)[0]
    item = re.findall(r"(\w+): '([^']+)'", blok)
    pasar = s.split("const PASAR_INFO = {", 1)[1].split("};", 1)[0]
    for sim, web in re.findall(r'"([^"]+)": \["[^"]*", "([^"]*)"', pasar):
        if web:
            item.append((re.sub(r"[^A-Za-z0-9]", "_", sim), web))
    return item


def main():
    ulang = "--ulang" in sys.argv
    os.makedirs(OUT, exist_ok=True)
    ok, lewat, gagal = 0, 0, []
    item = daftar()
    for i, (kunci, web) in enumerate(item, 1):
        p = os.path.join(OUT, kunci + ".png")
        if os.path.exists(p) and not ulang:
            lewat += 1
            continue
        try:
            url = f"https://www.google.com/s2/favicons?domain={web}&sz=128"
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": UA}), timeout=20) as r:
                data = r.read()
            if len(data) < 400:          # ikon bola dunia bawaan (situs tanpa ikon) → biarkan lencana inisial
                gagal.append(f"{kunci} ({web}: tidak punya ikon)")
                continue
            open(p, "wb").write(data)
            ok += 1
            print(f"  [{i}/{len(item)}] {kunci:10s} ← {web}", flush=True)
        except Exception as e:
            gagal.append(f"{kunci} ({e})")
        time.sleep(0.1)
    print(f"\nSelesai: {ok} logo baru, {lewat} sudah ada, {len(gagal)} gagal → {OUT}")
    for g in gagal:
        print("  -", g)
    print("Muat ulang dashboard (Cmd+Shift+R) untuk melihat logo.")


if __name__ == "__main__":
    main()
