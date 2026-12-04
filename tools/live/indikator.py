# -*- coding: utf-8 -*-
"""Indikator teknikal baku dari data harian OHLCV (fungsi murni, mudah diuji).
Definisi: SMA, EMA, RSI Wilder (1978), ATR Wilder (1978), MACD Appel (12, 26, 9)."""


def sma(x, n):
    return sum(x[-n:]) / n if len(x) >= n else None


def ema_seri(x, n):
    if len(x) < n:
        return []
    k = 2.0 / (n + 1)
    e = [sum(x[:n]) / n]
    for v in x[n:]:
        e.append(v * k + e[-1] * (1 - k))
    return e


def rsi_wilder(c, n=14):
    if len(c) <= n:
        return None
    d = [c[i] - c[i - 1] for i in range(1, len(c))]
    g = sum(max(x, 0) for x in d[:n]) / n
    l = sum(max(-x, 0) for x in d[:n]) / n
    for x in d[n:]:
        g = (g * (n - 1) + max(x, 0)) / n
        l = (l * (n - 1) + max(-x, 0)) / n
    return 100.0 if l == 0 else 100 - 100 / (1 + g / l)


def atr_wilder(h, l, c, n=14):
    if len(c) <= n:
        return None
    tr = [max(h[i] - l[i], abs(h[i] - c[i - 1]), abs(l[i] - c[i - 1])) for i in range(1, len(c))]
    a = sum(tr[:n]) / n
    for x in tr[n:]:
        a = (a * (n - 1) + x) / n
    return a


def macd_hist(c, cepat=12, lambat=26, sinyal=9):
    ef, el = ema_seri(c, cepat), ema_seri(c, lambat)
    if not el:
        return None
    ef = ef[len(ef) - len(el):]
    m = [a - b for a, b in zip(ef, el)]
    s = ema_seri(m, sinyal)
    return (m[-1] - s[-1]) if s else None


def pct(a, b):
    return None if (a is None or b in (None, 0)) else (a / b - 1) * 100


def ringkas(o, h, l, c, v):
    """Hitung kolom emiten.csv (teknikal) + input pakar baru dari seri harian. Semua dalam persen bila relevan."""
    c = [x for x in c]
    if len(c) < 30:
        return {}
    last = c[-1]
    out = dict(harga=last)
    s50, s200 = sma(c, 50), sma(c, 200)
    out["ma50"] = pct(last, s50)
    out["ma200"] = pct(last, s200)
    out["ma50v200"] = pct(s50, s200)
    out["rsi"] = rsi_wilder(c)
    mh = macd_hist(c)
    out["macd"] = None if mh is None else (1 if mh > 0 else -1)
    if len(v) >= 21 and sma(v[:-1], 20):
        out["volr"] = v[-1] / sma(v[:-1], 20)
    a = atr_wilder(h, l, c)
    out["atr"] = None if a is None else a / last * 100
    if len(c) > 20:
        out["chg20"] = pct(last, c[-21])
    nilai = [ci * vi for ci, vi in zip(c[-20:], v[-20:])]
    out["likuid"] = sum(nilai) / len(nilai) / 1e9 if nilai else None          # Rp miliar per hari
    hh, ll = max(h[-252:]), min(l[-252:])
    out["jarakHigh52wPersen"] = pct(last, hh)
    out["jarakLow52wPersen"] = pct(last, ll)
    out["hargaSwingTinggi"] = max(h[-126:])
    out["hargaSwingRendah"] = min(l[-126:])
    harian = [pct(c[i], c[i - 1]) for i in range(len(c) - 20, len(c)) if i > 0]
    out["turunHarianTerbesar"] = min(harian) if harian else None
    return {k: (round(x, 4) if isinstance(x, float) else x) for k, x in out.items() if x is not None}
