# -*- coding: utf-8 -*-
"""BATCH kuartalan: rasio laporan keuangan (PER, PBV, ROE, DER, NPM, pertumbuhan EPS, dividen) via yfinance.

Laporan keuangan terbit per kuartal, jadi cukup dijalankan sekali setelah musim rilis (akhir Apr, Jul, Okt, Mar):
    python3 -m pip install yfinance
    python3 tools/live/perbarui.py --sumber fundamental
Keluaran: data/live/fundamental_batch.csv. Nilai kosong tidak menimpa data/emiten.csv.
Harga acuan disimpan agar PER/PBV/yield bisa diskalakan ulang secara real-time saat harga berubah.
Rasio bank (NPL, NIM, CAR) tidak tersedia di Yahoo → tetap diisi manual dari laporan keuangan bank.
"""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from umum import DATA, baca_csv, catat_status, sekarang, tulis_csv


def pctv(x):
    if x is None:
        return None
    x = float(x)
    return x * 100 if abs(x) <= 1.5 else x


def yield_dividen(i, harga):
    """Dividend yield dalam persen. Sejak yfinance 0.2.5x, `dividendYield` sudah berupa persen (0,66 = 0,66%),
    jadi tidak boleh dikali 100 lagi. Urutan: dividendRate/harga → trailingAnnualDividendYield (pecahan) → dividendYield (persen)."""
    rate = i.get("dividendRate") or i.get("trailingAnnualDividendRate")
    if rate and harga:
        return float(rate) / float(harga) * 100
    if i.get("trailingAnnualDividendYield") is not None:
        return float(i["trailingAnnualDividendYield"]) * 100
    return None if i.get("dividendYield") is None else float(i["dividendYield"])


def main():
    try:
        import yfinance as yf
    except ImportError:
        catat_status("fundamental", False, "yfinance belum terpasang: python3 -m pip install yfinance"); return False
    emiten = [r for r in baca_csv(os.path.join(DATA, "emiten.csv")) if r.get("kode") and not r["kode"].startswith("UJI_")]
    out, err = [], []
    for r in emiten:
        try:
            i = yf.Ticker(r["kode"] + ".JK").info
            bank = r.get("bank") == "1"
            harga = i.get("currentPrice") or i.get("regularMarketPrice")
            d = dict(kode=r["kode"], harga_acuan=harga,
                     per=i.get("trailingPE"), pbv=i.get("priceToBook"), roe=pctv(i.get("returnOnEquity")),
                     epsg=pctv(i.get("earningsGrowth")), dy=yield_dividen(i, harga), dpr=pctv(i.get("payoutRatio")),
                     mcap=(i.get("marketCap") or 0) / 1e12 or None, waktu=sekarang().strftime("%Y-%m-%d"))
            if not bank:
                de = i.get("debtToEquity")
                d["f2"] = None if de is None else float(de) / 100.0       # Yahoo memberi DER dalam persen
                d["f3"] = pctv(i.get("profitMargins"))
            out.append({k: (round(v, 4) if isinstance(v, float) else v) for k, v in d.items()})
        except Exception as e:
            err.append(f"{r['kode']}: {e}")
        time.sleep(0.6)
    if out:
        tulis_csv("fundamental_batch.csv", ["kode", "harga_acuan", "per", "pbv", "roe", "f2", "f3", "epsg", "dy", "dpr", "mcap", "waktu"], out)
    catat_status("fundamental", bool(out), f"{len(out)}/{len(emiten)} emiten" + (f"; gagal: {'; '.join(err[:3])}" if err else ""), len(out))
    return bool(out)


if __name__ == "__main__":
    sys.exit(0 if main() else 1)
