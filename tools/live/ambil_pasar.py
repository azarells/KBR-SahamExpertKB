# -*- coding: utf-8 -*-
"""STREAM harga: saham BEI, 16 indeks global, komoditas, kurs, yield (Yahoo Finance chart API, tanpa API key).

Keluaran:
  data/live/emiten_live.csv   kolom teknikal emiten.csv + input pakar (52 minggu, swing) → menimpa nilai indikatif
  data/live/pasar_live.csv    indeks, komoditas, kurs untuk dashboard
  data/live/makro_live.csv    menimpa nilai individu Makro_* (kurs, IHSG, Brent, WTI, emas, UST 10Y)
  data/live/kondisi_live.csv  variabel state vector pasar (drawdown, perubahan IHSG, VIX, DXY, MSCI EM, dst.)
"""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from umum import DATA, ambil_json, baca_csv, catat_status, perbarui_kondisi, sekarang, tulis_csv
from indikator import pct, ringkas

CHART = "https://query1.finance.yahoo.com/v8/finance/chart/{}"

# (kelompok, simbol Yahoo, nama, id Makro_* yang diperbarui atau None)
PASAR = [
    ("Indeks", "^JKSE", "IHSG", "Makro_IHSG"), ("Indeks", "^JKLQ45", "LQ45", None),
    ("Indeks", "^IXIC", "NASDAQ Composite", None), ("Indeks", "^GSPC", "S&P 500", None), ("Indeks", "^DJI", "Dow Jones", None),
    ("Indeks", "^N225", "Nikkei 225", None), ("Indeks", "^HSI", "Hang Seng", None), ("Indeks", "000001.SS", "Shanghai Composite", None),
    ("Indeks", "^KS11", "KOSPI", None), ("Indeks", "^STI", "Straits Times", None), ("Indeks", "^FTSE", "FTSE 100", None),
    ("Indeks", "^GDAXI", "DAX", None), ("Indeks", "^BSESN", "Sensex", None), ("Indeks", "EEM", "MSCI Emerging Markets (ETF EEM)", None),
    ("Indeks", "^VIX", "VIX (indeks ketakutan)", None), ("Indeks", "DX-Y.NYB", "Indeks Dolar AS (DXY)", None),
    ("Komoditas", "GC=F", "Emas (US$/oz)", "Makro_Emas"), ("Komoditas", "SI=F", "Perak", None),
    ("Komoditas", "BZ=F", "Minyak Brent", "Makro_Brent"), ("Komoditas", "CL=F", "Minyak WTI", "Makro_WTI"),
    ("Komoditas", "NG=F", "Gas alam", None), ("Komoditas", "HG=F", "Tembaga", None), ("Komoditas", "ALI=F", "Aluminium", None),
    ("Komoditas", "MTF=F", "Batu bara (Rotterdam)", None),
    ("Kurs", "IDR=X", "USD/IDR", "Makro_USDIDR"), ("Kurs", "EURIDR=X", "EUR/IDR", None), ("Kurs", "CNYIDR=X", "CNY/IDR", None),
    ("Kurs", "JPYIDR=X", "JPY/IDR", None), ("Kurs", "SGDIDR=X", "SGD/IDR", None),
    ("Yield", "^TNX", "Yield US Treasury 10Y", "Makro_UST10Y"),
]


def seri(simbol, rentang="2y"):
    j = ambil_json(CHART.format(simbol), params={"range": rentang, "interval": "1d", "includePrePost": "false"})
    r = (j.get("chart", {}).get("result") or [None])[0]
    if not r:
        raise RuntimeError(f"{simbol}: tidak ada data ({j.get('chart', {}).get('error')})")
    q = r["indicators"]["quote"][0]
    rows = [(o, h, l, c, v or 0) for o, h, l, c, v in zip(q["open"], q["high"], q["low"], q["close"], q["volume"]) if c is not None and h is not None and l is not None]
    if not rows:
        raise RuntimeError(f"{simbol}: seri kosong")
    o, h, l, c, v = map(list, zip(*rows))
    return o, h, l, c, v, r.get("meta", {})


def main():
    t0, waktu = time.time(), sekarang().strftime("%Y-%m-%d %H:%M")
    emiten = [r for r in baca_csv(os.path.join(DATA, "emiten.csv")) if r.get("kode") and not r["kode"].startswith("UJI_")]
    hasil, gagal = [], []
    for r in emiten:
        try:
            d = ringkas(*seri(r["kode"] + ".JK")[:5])
            d.pop("turunHarianTerbesar", None)
            d.update(kode=r["kode"], waktu_data=waktu)
            hasil.append(d)
        except Exception as e:
            gagal.append(f"{r['kode']}: {e}")
        time.sleep(0.15)
    kol = ["kode", "harga", "ma50", "ma200", "ma50v200", "rsi", "macd", "volr", "atr", "chg20", "likuid",
           "jarakHigh52wPersen", "jarakLow52wPersen", "hargaSwingTinggi", "hargaSwingRendah", "waktu_data"]
    if hasil:
        tulis_csv("emiten_live.csv", kol, hasil)
    catat_status("harga_emiten", bool(hasil), f"{len(hasil)}/{len(emiten)} emiten diperbarui" + (f"; gagal: {'; '.join(gagal[:3])}" if gagal else ""), len(hasil))

    pasar, makro, kondisi, err = [], [], {}, []
    akhir2025 = next((float(m["nilai"]) for m in baca_csv(os.path.join(DATA, "makro.csv")) if m["id"] == "Makro_IHSG_Akhir2025"), None)
    for kel, sim, nama, mid in PASAR:
        try:
            o, h, l, c, v, meta = seri(sim, "1y")
            last = c[-1]
            p1 = pct(last, c[-2]) if len(c) > 1 else None
            p20 = pct(last, c[-21]) if len(c) > 20 else None
            pasar.append(dict(kelompok=kel, simbol=sim, nama=nama, harga=round(last, 4), perubahan1HariPersen=None if p1 is None else round(p1, 2),
                              perubahan1BulanPersen=None if p20 is None else round(p20, 2), mata_uang=meta.get("currency", ""), waktu=waktu))
            if mid:
                makro.append(dict(id=mid, nilai=round(last, 4), tanggal=sekarang().strftime("%Y-%m-%d"), url=f"https://finance.yahoo.com/quote/{sim}"))
            if sim == "^JKSE":
                kondisi["perubahanIHSG1BulanPersen"] = p20
                kondisi["penurunanHarianTerbesarPersen"] = min(pct(c[i], c[i - 1]) for i in range(len(c) - 20, len(c)))
                if akhir2025:
                    kondisi["drawdownIHSGPersen"] = pct(last, akhir2025)
            elif sim == "IDR=X":
                kondisi["kursUSDIDR"] = last
                kondisi["trenRupiah1Bulan"] = 0 if p20 is None or abs(p20) < 0.5 else (1 if p20 > 0 else -1)
            elif sim == "BZ=F": kondisi["brentUSD"] = last
            elif sim == "GC=F": kondisi["emasUSD"] = last
            elif sim == "^VIX": kondisi["vixLevel"] = last
            elif sim == "DX-Y.NYB": kondisi["dxyLevel"] = last
            elif sim == "EEM": kondisi["perubahanMSCIEM1BulanPersen"] = p20
            elif sim == "^IXIC": kondisi["perubahanNasdaq1BulanPersen"] = p20
            elif sim == "HG=F": kondisi["perubahanTembaga1BulanPersen"] = p20
        except Exception as e:
            err.append(f"{sim}: {e}")
        time.sleep(0.15)
    if pasar:
        tulis_csv("pasar_live.csv", ["kelompok", "simbol", "nama", "harga", "perubahan1HariPersen", "perubahan1BulanPersen", "mata_uang", "waktu"], pasar)
    if makro:
        tulis_csv("makro_live.csv", ["id", "nilai", "tanggal", "url"], makro)
    perbarui_kondisi({k: (round(v, 4) if isinstance(v, float) else v) for k, v in kondisi.items()}, "Yahoo Finance")
    catat_status("pasar_global", bool(pasar), f"{len(pasar)}/{len(PASAR)} indeks/komoditas/kurs; {time.time() - t0:.0f} detik" + (f"; gagal: {'; '.join(err[:3])}" if err else ""), len(pasar))
    return bool(hasil or pasar)


if __name__ == "__main__":
    sys.exit(0 if main() else 1)
