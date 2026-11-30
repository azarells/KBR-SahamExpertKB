# -*- coding: utf-8 -*-
"""Unduh logo 64 emiten + logo penyedia indeks ke dashboard/logo/ (sekali saja; sesudahnya tampil tanpa internet).

Untuk setiap emiten dicoba berurutan, berhenti di logo pertama yang layak (bukan ikon bola dunia bawaan):
  1. ikon resmi yang dideklarasikan halaman utama situs (apple-touch-icon / icon / og:image berbentuk logo)
  2. layanan favicon Google (128 px) dan DuckDuckGo
  3. /apple-touch-icon.png dan /favicon.ico di situs
untuk domain utama lalu domain cadangan (ALTERNATIF). Logo yang tetap gagal/kurang bagus boleh diganti manual:
buka situs resmi di browser, simpan logonya sebagai dashboard/logo/<KODE>.png.

Pemakaian:  python3 tools/unduh_logo.py            (lewati yang sudah ada)
            python3 tools/unduh_logo.py --ulang    (unduh ulang semua)
            python3 tools/unduh_logo.py BBCA TLKM  (hanya kode tertentu, selalu diunduh ulang)
"""
import html, os, re, sys, time, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
JS = os.path.join(HERE, "dashboard", "assets", "logo.js")
OUT = os.path.join(HERE, "dashboard", "logo")
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"

# domain cadangan bila domain utama tidak punya ikon / berganti nama
ALTERNATIF = {
    "AADI": ["adaro.com"], "INCO": ["vale.com"], "SMGR": ["semenindonesia.com"], "JPFA": ["japfa.com"], "ACES": ["acehardware.co.id"],
    "DMAS": ["kota-deltamas.id"], "ISAT": ["indosatooredoo.com"], "EXCL": ["xlsmart.co.id", "xlaxiata.co.id"], "BSDE": ["bsdecity.com"],
}


def ambil(url, timeout=15):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "*/*"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read(), r.headers.get("Content-Type", ""), r.geturl()


def gambar_layak(data, ctype):
    if not data or len(data) < 700:          # ikon bola dunia bawaan / gambar kosong
        return False
    if "html" in ctype or data[:15].lstrip().lower().startswith((b"<!doctype", b"<html")):
        return False
    return True


def ikon_dari_halaman(domain):
    """Cari <link rel=apple-touch-icon|icon> terbesar di halaman utama."""
    for skema in ("https://", "https://www."):
        try:
            data, ctype, akhir = ambil(skema + domain, timeout=15)
        except Exception:
            continue
        teks = data[:300000].decode("utf-8", "replace")
        calon = []
        for tag in re.findall(r"<link[^>]+>", teks, re.I):
            rel = (re.search(r'rel=["\']([^"\']+)', tag, re.I) or [None, ""])[1].lower()
            href = (re.search(r'href=["\']([^"\']+)', tag, re.I) or [None, ""])[1]
            if not href or "icon" not in rel:
                continue
            ukuran = re.search(r'sizes=["\'](\d+)', tag)
            skor = (int(ukuran.group(1)) if ukuran else 32) + (200 if "apple-touch" in rel else 0) + (50 if href.endswith(".png") else 0)
            calon.append((skor, urllib.parse.urljoin(akhir, html.unescape(href))))
        for _, u in sorted(calon, reverse=True):
            if u.endswith(".svg"):
                continue
            yield u
        return


def sumber_untuk(domain):
    yield from ikon_dari_halaman(domain)
    yield f"https://www.google.com/s2/favicons?domain={domain}&sz=128"
    yield f"https://icons.duckduckgo.com/ip3/{domain}.ico"
    for p in ("/apple-touch-icon.png", "/apple-touch-icon-precomposed.png", "/favicon.ico"):
        yield f"https://{domain}{p}"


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
    pilihan = [a.upper() for a in sys.argv[1:] if not a.startswith("--")]
    ulang = "--ulang" in sys.argv or bool(pilihan)
    os.makedirs(OUT, exist_ok=True)
    item = [(k, w) for k, w in daftar() if not pilihan or k in pilihan]
    ok, lewat, gagal = 0, 0, []
    for i, (kunci, web) in enumerate(item, 1):
        p = os.path.join(OUT, kunci + ".png")
        if os.path.exists(p) and not ulang:
            lewat += 1
            continue
        dapat = None
        for domain in [web] + ALTERNATIF.get(kunci, []):
            for url in sumber_untuk(domain):
                try:
                    data, ctype, _ = ambil(url)
                except Exception:
                    continue
                if gambar_layak(data, ctype):
                    dapat = (data, url)
                    break
            if dapat:
                break
            time.sleep(0.1)
        if dapat:
            open(p, "wb").write(dapat[0])
            ok += 1
            print(f"  [{i}/{len(item)}] {kunci:10s} ✓ {dapat[1][:90]}", flush=True)
        else:
            gagal.append(f"{kunci} ({', '.join([web] + ALTERNATIF.get(kunci, []))})")
            print(f"  [{i}/{len(item)}] {kunci:10s} ✗ tidak ditemukan", flush=True)
    print(f"\nSelesai: {ok} logo baru, {lewat} sudah ada, {len(gagal)} belum ada → {OUT}")
    for g in gagal:
        print("  -", g)
    if gagal:
        print("Yang belum ada: buka situs resminya di browser, simpan logonya sebagai dashboard/logo/<KODE>.png")
    print("Muat ulang dashboard (Cmd+Shift+R) untuk melihat logo.")


if __name__ == "__main__":
    main()
