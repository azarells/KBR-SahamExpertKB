# -*- coding: utf-8 -*-
"""STREAM geopolitik: Geopolitical Risk Index (Caldara & Iacoviello, Federal Reserve).
Data harian diperbarui tiap Senin, bulanan tiap awal bulan. Tautan file dibaca dari halaman resmi
(nama file berubah tiap rilis), lalu dibaca dengan xlrd (pip install xlrd).

Keluaran (data/live/kondisi_live.csv): gprGlobal = rata-rata 30 hari indeks GPR harian (skala rata-rata 1985-2019 = 100),
gprAncaman = rata-rata 30 hari subindeks Threats. Bila data harian tidak tersedia dipakai data bulanan terakhir.
"""
import os, re, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from umum import ambil, catat_status, perbarui_kondisi, LIVE

HALAMAN = "https://www.matteoiacoviello.com/gpr.htm"
CADANGAN = ["https://www.matteoiacoviello.com/gpr_files/data_gpr_daily_recent.xls", "https://www.matteoiacoviello.com/gpr_files/data_gpr_export.xls"]


def tautan():
    html = ambil(HALAMAN).decode("utf-8", "replace")
    hrefs = re.findall(r'href="([^"]+\.xls)"', html, flags=re.I)
    absol = [h if h.startswith("http") else "https://www.matteoiacoviello.com/" + h.lstrip("/") for h in hrefs]
    harian = [h for h in absol if "daily" in h.lower()]
    bulanan = [h for h in absol if "export" in h.lower() and "daily" not in h.lower()]
    return (harian[:1] or CADANGAN[:1]), (bulanan[:1] or CADANGAN[1:])


def baca_xls(url):
    import xlrd
    raw = ambil(url, timeout=60)
    p = os.path.join(LIVE, "_gpr_tmp.xls"); open(p, "wb").write(raw)
    sh = xlrd.open_workbook(p).sheet_by_index(0)
    head = [str(x).strip().upper() for x in sh.row_values(0)]
    rows = [sh.row_values(i) for i in range(1, sh.nrows)]
    os.remove(p)
    return head, rows


def kolom(head, *nama):
    for n in nama:
        if n in head:
            return head.index(n)
    return None


def rata_akhir(rows, i, n=30):
    v = [r[i] for r in rows if isinstance(r[i], (int, float)) and r[i] != ""]
    v = v[-n:]
    return round(sum(v) / len(v), 2) if v else None


def main():
    try:
        harian, bulanan = tautan()
    except Exception as e:
        harian, bulanan = CADANGAN[:1], CADANGAN[1:]
    pesan = []
    try:
        head, rows = baca_xls(harian[0])
        ig, it = kolom(head, "GPRD", "GPR"), kolom(head, "GPRD_THREAT", "GPRT", "GPRD_THREATS")
        g, t = rata_akhir(rows, ig) if ig is not None else None, rata_akhir(rows, it) if it is not None else None
        if g is None:
            raise RuntimeError(f"kolom GPRD tidak ditemukan ({head[:8]})")
        perbarui_kondisi({"gprGlobal": g, "gprAncaman": t}, "GPR harian Caldara-Iacoviello (rata-rata 30 hari)")
        catat_status("gpr", True, f"GPR 30 hari = {g}, ancaman = {t} ({harian[0].rsplit('/', 1)[-1]})", 1)
        return True
    except ImportError:
        pesan.append("modul xlrd belum terpasang: jalankan  python3 -m pip install xlrd")
    except Exception as e:
        pesan.append(f"harian: {e}")
    try:
        head, rows = baca_xls(bulanan[0])
        ig, it = kolom(head, "GPR"), kolom(head, "GPRT")
        g = [r[ig] for r in rows if isinstance(r[ig], float)][-1]
        t = [r[it] for r in rows if isinstance(r[it], float)][-1] if it is not None else None
        perbarui_kondisi({"gprGlobal": round(g, 2), "gprAncaman": round(t, 2) if t else None}, "GPR bulanan Caldara-Iacoviello")
        catat_status("gpr", True, f"GPR bulanan terakhir = {g:.2f} (data harian gagal: {'; '.join(pesan)})", 1)
        return True
    except Exception as e:
        pesan.append(f"bulanan: {e}")
    catat_status("gpr", False, "; ".join(pesan))
    return False


if __name__ == "__main__":
    sys.exit(0 if main() else 1)
