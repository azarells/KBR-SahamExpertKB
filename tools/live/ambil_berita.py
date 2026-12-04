# -*- coding: utf-8 -*-
"""STREAM berita: scraping judul berita (Google News RSS & GDELT tanpa key; NewsAPI bila NEWSAPI_KEY diisi).

Setiap berita dipetakan otomatis ke emiten (kode/nama), peristiwa, sektor, dan variabel makro
memakai data/kata_kunci_berita.csv, lalu diberi kredibilitas sumber dari data/kredibilitas_media.csv.
Nada (tone) dan bobotnya dihitung kemudian oleh sentiment_scorer.py (bobot = kredibilitas × peluruhan waktu
asimetris; parameter di data/bobot_sentimen.csv).
Keluaran: data/live/berita_live.csv (format sama dengan data/berita.csv, id berawalan L).
"""
import datetime, email.utils, hashlib, json, os, re, sys, time, urllib.parse
import xml.etree.ElementTree as ET
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from umum import DATA, LIVE, ambil, ambil_json, baca_csv, catat_status, kunci, sekarang, tulis_csv

KOLOM = ["id", "tanggal", "media", "url", "judul", "kelas", "kredibilitas", "peristiwa", "sektor", "emiten", "variabel", "arah_manual"]
TOPIK = ["IHSG", "Bursa Efek Indonesia saham", "Bank Indonesia suku bunga", "rupiah dolar", "harga minyak dunia", "harga emas dunia",
         "MSCI Indonesia", "harga CPO sawit", "harga nikel", "harga batu bara", "The Fed suku bunga", "net sell asing saham",
         "Iran Israel", "Selat Hormuz", "Rusia Ukraina", "OPEC produksi minyak"]
GDELT_Q = "(Iran OR Israel OR Hormuz OR Houthi OR Ukraine OR OPEC OR \"Federal Reserve\" OR Indonesia) sourcelang:english"
UMUR_MAKS = 30


def kredibilitas_tabel():
    t = {r["domain"]: (r["media"], float(r["kredibilitas"])) for r in baca_csv(os.path.join(DATA, "kredibilitas_media.csv"))}
    return t


def kred(url, tab):
    host = urllib.parse.urlparse(url).netloc.lower().removeprefix("www.")
    for dom, v in tab.items():
        if dom != "*" and (host == dom or host.endswith("." + dom)):
            return v
    return tab.get("*", ("Lainnya", 0.5))


def google_rss(q):
    url = "https://news.google.com/rss/search?" + urllib.parse.urlencode({"q": q + " when:7d", "hl": "id", "gl": "ID", "ceid": "ID:id"})
    root = ET.fromstring(ambil(url))
    out = []
    for it in root.iter("item"):
        judul = (it.findtext("title") or "").strip()
        src = it.find("source")
        sumber_url = src.get("url") if src is not None else ""
        media = (src.text or "").strip() if src is not None else ""
        if media and judul.endswith(" - " + media):
            judul = judul[: -len(media) - 3]
        tgl = email.utils.parsedate_to_datetime(it.findtext("pubDate")).date() if it.findtext("pubDate") else sekarang().date()
        out.append(dict(judul=judul, url=it.findtext("link") or "", sumber=sumber_url, media=media, tanggal=tgl))
    return out


def gdelt():
    j = ambil_json("https://api.gdeltproject.org/api/v2/doc/doc", params={"query": GDELT_Q, "mode": "ArtList", "format": "json",
                                                                          "timespan": "3d", "maxrecords": "75", "sort": "DateDesc"})
    out = []
    for a in j.get("articles", []):
        tgl = datetime.datetime.strptime(a["seendate"][:8], "%Y%m%d").date() if a.get("seendate") else sekarang().date()
        out.append(dict(judul=a.get("title", ""), url=a.get("url", ""), sumber=a.get("url", ""), media=a.get("domain", ""), tanggal=tgl))
    return out


def newsapi(k):
    j = ambil_json("https://newsapi.org/v2/everything", params={"q": '(IHSG OR "Indonesia stocks" OR "Bank Indonesia" OR rupiah)', "sortBy": "publishedAt",
                                                                 "pageSize": "60", "apiKey": k})
    return [dict(judul=a.get("title", ""), url=a.get("url", ""), sumber=a.get("url", ""), media=(a.get("source") or {}).get("name", ""),
                 tanggal=datetime.date.fromisoformat(a["publishedAt"][:10])) for a in j.get("articles", []) if a.get("title")]


def petakan(b, kata, emiten):
    t = " " + b["judul"].lower() + " "
    ev, sek, var = [], [], []
    for r in kata:
        if r["kata"] and r["kata"] in t:
            if r["peristiwa"] and r["peristiwa"] not in ev: ev.append(r["peristiwa"])
            if r["sektor"] and r["sektor"] not in sek: sek.append(r["sektor"])
            if r["variabel"] and r["variabel"] not in var: var.append(r["variabel"])
    emi = []
    for e in emiten:
        if re.search(r"\b" + e["kode"] + r"\b", b["judul"]) or (len(e["nama"]) > 5 and e["nama"].lower() in t):
            emi.append(e["kode"])
            if e["sektor"] not in sek: sek.append(e["sektor"])
    return ev, sek, var[:1], emi


def main():
    tab, kata = kredibilitas_tabel(), baca_csv(os.path.join(DATA, "kata_kunci_berita.csv"))
    emiten = [r for r in baca_csv(os.path.join(DATA, "emiten.csv")) if r.get("kode") and not r["kode"].startswith("UJI_")]
    mentah, err, jml = [], [], {}
    for q in TOPIK + [f"saham {e['kode']}" for e in emiten]:
        try:
            x = google_rss(q); mentah += x; jml["google"] = jml.get("google", 0) + len(x)
        except Exception as e:
            err.append(f"Google News '{q}': {e}")
        time.sleep(0.4)
    try:
        x = gdelt(); mentah += x; jml["gdelt"] = len(x)
    except Exception as e:
        err.append(f"GDELT: {e}")
    k = kunci("NEWSAPI_KEY")
    if k:
        try:
            x = newsapi(k); mentah += x; jml["newsapi"] = len(x)
        except Exception as e:
            err.append(f"NewsAPI: {e}")
    batas = sekarang().date() - datetime.timedelta(days=UMUR_MAKS)
    lama = {r["url"]: r for r in baca_csv(os.path.join(LIVE, "berita_live.csv"))}
    judul_ada = {r["judul"].lower() for r in lama.values()}
    for b in mentah:
        if not b["judul"] or b["tanggal"] < batas or b["url"] in lama or b["judul"].lower() in judul_ada:
            continue
        ev, sek, var, emi = petakan(b, kata, emiten)
        if not (ev or var or emi):
            continue                           # buang berita yang tidak relevan dengan KB
        media, kr = kred(b["sumber"] or b["url"], tab)
        lama[b["url"]] = dict(id="L" + hashlib.md5(b["url"].encode()).hexdigest()[:8], tanggal=b["tanggal"].isoformat(), media=b["media"] or media,
                              url=b["url"], judul=b["judul"], kelas="BeritaEmiten" if emi else "BeritaMakroGeopolitik", kredibilitas=kr,
                              peristiwa=";".join(ev), sektor=";".join(sek), emiten=";".join(emi), variabel=";".join(var), arah_manual="")
        judul_ada.add(b["judul"].lower())
    baris = sorted([r for r in lama.values() if r["tanggal"] >= batas.isoformat()], key=lambda r: r["tanggal"], reverse=True)[:400]
    tulis_csv("berita_live.csv", KOLOM, baris)
    catat_status("berita", bool(baris), f"{len(baris)} berita relevan ≤ {UMUR_MAKS} hari (sumber: {json.dumps(jml)})" + (f"; gagal: {len(err)} permintaan" if err else ""), len(baris))
    return bool(baris)


if __name__ == "__main__":
    sys.exit(0 if main() else 1)
