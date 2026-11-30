# -*- coding: utf-8 -*-
"""UJI PIPELINE REAL-TIME TANPA INTERNET (respons tiruan).

Memastikan: (1) indikator teknikal dihitung benar, (2) setiap pengambil data mem-parsing format respons
Yahoo / Google News / GDELT / ACLED / GPR, (3) data live masuk ke ontologi (valuasi diskalakan ulang),
(4) aturan pakar bereaksi terhadap input live (VIX, GPR, ACLED, 52 minggu).
    python3 tools/live/uji_offline.py
"""
import importlib, json, math, os, shutil, subprocess, sys, tempfile, datetime

HERE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
TMP = tempfile.mkdtemp(prefix="kbr_live_")
os.environ["KBR_LIVE_DIR"] = TMP
sys.path.insert(0, os.path.join(HERE, "tools", "live"))
import umum, indikator  # noqa: E402

GAGAL = []


def cek(nama, kondisi, info=""):
    print(("  LULUS " if kondisi else "  GAGAL ") + nama + (f"  ({info})" if info else ""))
    if not kondisi:
        GAGAL.append(nama)


# ------------------------------------------------------------ 1. indikator
print("1. Indikator teknikal baku")
naik = [100 + i for i in range(260)]
cek("RSI seri naik terus = 100", indikator.rsi_wilder(naik) == 100.0)
zig = [100 + (1 if i % 2 else -1) for i in range(100)]
cek("RSI seri bolak-balik ≈ 50", abs(indikator.rsi_wilder(zig) - 50) < 5, f"{indikator.rsi_wilder(zig):.1f}")
cek("ATR rentang konstan = 2", abs(indikator.atr_wilder([x + 1 for x in naik], [x - 1 for x in naik], naik) - 2) < 1e-9)
cek("MACD histogram tren naik > 0", indikator.macd_hist([100 * 1.01 ** i for i in range(120)]) > 0)
r = indikator.ringkas(naik, [x + 1 for x in naik], [x - 1 for x in naik], naik, [1e6] * 260)
cek("ringkas: harga > MA50 > MA200", r["ma50"] > 0 and r["ma50v200"] > 0, f"ma50 {r['ma50']:.2f}%, ma50v200 {r['ma50v200']:.2f}%")
cek("ringkas: 52 minggu dihitung", r["jarakHigh52wPersen"] <= 0 and r["jarakLow52wPersen"] > 0)

# ------------------------------------------------------------ 2. respons tiruan
def yahoo_json(sym):
    n, base = 300, 1000.0 if sym.endswith(".JK") else 100.0
    c = [base * (1 + 0.3 * math.sin(i / 25)) * (1 + 0.0008 * i) for i in range(n)]
    if sym == "^VIX": c = [35.0] * n
    if sym == "EEM": c = [50.0] * (n - 20) + [45.0] * 20
    if sym == "^JKSE": c = [5000.0] * (n - 1) + [5100.0]
    if sym == "IDR=X": c = [16500.0] * (n - 20) + [17000.0] * 20
    return json.dumps({"chart": {"result": [{"meta": {"currency": "IDR"}, "timestamp": list(range(n)), "indicators": {"quote": [
        {"open": c, "high": [x * 1.01 for x in c], "low": [x * 0.99 for x in c], "close": c, "volume": [1e6 + (5e5 if i == n - 1 else 0) for i in range(n)]}]}}], "error": None}}).encode()


RSS = b"""<?xml version="1.0"?><rss><channel>
<item><title>Harga minyak melonjak, Iran ancam tutup Selat Hormuz - Kontan</title><link>https://news.google.com/x1</link>
<pubDate>%s</pubDate><source url="https://www.kontan.co.id">Kontan</source></item>
<item><title>Laba ANTM tumbuh 30 persen - Bisnis.com</title><link>https://news.google.com/x2</link>
<pubDate>%s</pubDate><source url="https://bisnis.com">Bisnis.com</source></item>
<item><title>Resep kue lebaran - Detik</title><link>https://news.google.com/x3</link>
<pubDate>%s</pubDate><source url="https://detik.com">Detik</source></item></channel></rss>"""
tgl = umum.sekarang().strftime("%a, %d %b %Y 08:00:00 GMT").encode()
RSS = RSS % (tgl, tgl, tgl)
GDELT = json.dumps({"articles": [{"title": "Houthi attack ships in Red Sea", "url": "https://www.reuters.com/a", "domain": "reuters.com",
                                  "seendate": umum.sekarang().strftime("%Y%m%dT080000Z")}]}).encode()
hari = umum.sekarang().date()
ACLED_TOKEN = json.dumps({"access_token": "T", "refresh_token": "R", "expires_in": 86400}).encode()
def acled_read(url):
    # 60 kejadian 30 hari terakhir, 20 per bulan sebelumnya → lonjakan 3×
    d = [{"event_date": (hari - datetime.timedelta(days=i % 29)).isoformat()} for i in range(60)]
    d += [{"event_date": (hari - datetime.timedelta(days=31 + i * 365 // 244)).isoformat()} for i in range(244)]
    return json.dumps({"status": 200, "data": d}).encode()


def palsu(url, params=None, headers=None, data=None, **kw):
    if "query1.finance.yahoo.com" in url:
        return yahoo_json(url.rsplit("/", 1)[-1])
    if "news.google.com" in url:
        return RSS
    if "gdeltproject" in url:
        return GDELT
    if "oauth/token" in url:
        return ACLED_TOKEN
    if "acleddata.com/api" in url:
        return acled_read(url)
    raise RuntimeError("URL tak terduga: " + url)


umum.ambil = palsu
for m in ("ambil_pasar", "ambil_berita", "ambil_acled", "ambil_gpr"):
    mod = importlib.import_module(m)
    mod.ambil = palsu
    if hasattr(mod, "ambil_json"):
        mod.ambil_json = lambda url, **kw: json.loads(palsu(url, **kw))
open(os.path.join(TMP, "kunci_api.env"), "w").write("ACLED_EMAIL=uji@contoh.id\nACLED_PASSWORD=rahasia\n")

print("2. Pengambil data (respons tiruan)")
import ambil_pasar, ambil_berita, ambil_acled, ambil_gpr  # noqa: E402
ambil_pasar.yf = None  # uji jalur chart API tiruan, tanpa jaringan
cek("ambil_pasar berjalan", ambil_pasar.main())
_seri = json.load(open(os.path.join(TMP, "seri_harga.json"), encoding="utf-8"))
cek("riwayat harga tersimpan untuk grafik (emiten + indeks)", "ANTM" in _seri and "^JKSE" in _seri and len(_seri["ANTM"]["c"]) == len(_seri["ANTM"]["t"]) > 20,
    f"{len(_seri)} seri; ANTM {len(_seri.get('ANTM', {}).get('c', []))} hari, terakhir {(_seri.get('ANTM', {}).get('t') or ['-'])[-1]}")
em = umum.baca_csv(os.path.join(TMP, "emiten_live.csv"))
cek("emiten_live.csv berisi 64 emiten", len(em) == 64, f"{len(em)} baris")
kond = {r["variabel"]: float(r["nilai"]) for r in umum.baca_csv(os.path.join(TMP, "kondisi_live.csv"))}
cek("VIX & MSCI EM & kurs masuk kondisi_live", kond.get("vixLevel") == 35 and kond.get("perubahanMSCIEM1BulanPersen") < -5 and kond.get("trenRupiah1Bulan") == 1,
    f"VIX {kond.get('vixLevel')}, EM {kond.get('perubahanMSCIEM1BulanPersen'):.1f}%")
cek("drawdown IHSG dihitung vs akhir 2025", kond.get("drawdownIHSGPersen", 0) < -40, f"{kond.get('drawdownIHSGPersen'):.1f}%")
cek("ambil_berita berjalan", ambil_berita.main())
br = umum.baca_csv(os.path.join(TMP, "berita_live.csv"))
cek("berita tak relevan dibuang, relevan dipetakan", len(br) >= 2 and not any("kue" in b["judul"] for b in br),
    "; ".join(f"{b['judul'][:30]} → ev {b['peristiwa'] or '-'}, emiten {b['emiten'] or '-'}, kred {b['kredibilitas']}" for b in br[:3]))
cek("kredibilitas media dari tabel (Reuters 0.95)", any(b["kredibilitas"] == "0.95" for b in br))
ambil_gpr.baca_xls = lambda url: (["DATE", "GPRD", "GPRD_THREAT"], [[i, 150.0, 190.0] for i in range(60)])
ambil_gpr.tautan = lambda: (["https://x/daily.xls"], ["https://x/export.xls"])
cek("ambil_gpr berjalan", ambil_gpr.main())
cek("ambil_acled berjalan (OAuth + paging)", ambil_acled.main())
ac = umum.baca_csv(os.path.join(TMP, "acled_live.csv"))
cek("ACLED: jumlah 30 hari & rata-rata 12 bulan", ac and float(ac[0]["jumlah30"]) == 60 and float(ac[0]["rata30"]) < 25, f"{ac[0]['jumlah30']} vs {ac[0]['rata30']}" if ac else "")

# ------------------------------------------------------------ 3-4. masuk ke ontologi & aturan bereaksi
print("3. Data live masuk ontologi & aturan pakar bereaksi (Pellet)")
code = r'''
import os, sys, json
sys.path.insert(0, sys.argv[1]); sys.path.insert(0, os.path.join(sys.argv[1], "lib")); os.chdir(sys.argv[1])
import kb_market as M
antm = next(r for r in M.EMITEN if r["kode"] == "ANTM")
import build_ontology as B
from owlready2 import sync_reasoner_pellet
with B.onto: sync_reasoner_pellet(B.world, infer_property_values=True, infer_data_property_values=True, debug=0)
o = B.onto
inst = lambda c: sorted(i.name for i in getattr(o, c).instances())
k = o.Pasar_ID_Okt2026
print("@@" + json.dumps(dict(harga=antm["harga"], per=antm["per"], live=antm["live"], vix=k.vixLevel, gpr=k.gprGlobal,
  takut=inst("PasarGlobalTakut"), geo=inst("RisikoGeopolitikTinggi"), eskalasi=inst("EskalasiKonflikTerukur"),
  aktif=[m for m in ("Mv_RiskOffGlobal", "Mv_AliranAsingKeluarEM") if m in inst("PergerakanAktif")],
  minervini=len(inst("TrendTemplateMinervini")) + len(inst("FallenAngelMinervini")), rek=len(inst("RekomendasiSekarang")))))
'''
p = os.path.join(TMP, "_cek.py"); open(p, "w").write(code)
out = subprocess.run([sys.executable, "-W", "ignore", p, HERE], capture_output=True, text=True, env=dict(os.environ, PYTHONPATH=os.path.join(HERE, "lib")))
baris = [ln for ln in out.stdout.splitlines() if ln.startswith("@@")]
if not baris:
    cek("build ontologi dengan data live", False, out.stderr[-500:])
else:
    d = json.loads(baris[0][2:])
    cek("harga live menimpa emiten.csv & PER diskalakan ulang", d["harga"] != 2900 and d["per"] != 0, f"ANTM harga {d['harga']:.0f}, PER {d['per']:.2f}")
    cek("input 52 minggu masuk", "jarakHigh52wPersen" in d["live"])
    cek("VIX 35 → PasarGlobalTakut (Whaley)", d["takut"] == ["Pasar_ID_Okt2026"])
    cek("GPR 150 → RisikoGeopolitikTinggi (Caldara-Iacoviello)", d["geo"] == ["Pasar_ID_Okt2026"])
    cek("ACLED lonjakan 3× → EskalasiKonflikTerukur", len(d["eskalasi"]) >= 1, ", ".join(d["eskalasi"]))
    cek("MSCI EM −10% → arus asing keluar EM aktif (Murphy)", "Mv_AliranAsingKeluarEM" in d["aktif"])
    cek("aturan Minervini terpicu oleh data 52 minggu", d["minervini"] > 0, f"{d['minervini']} emiten")
shutil.rmtree(TMP, ignore_errors=True)
print(f"\nHASIL: {'SEMUA LULUS' if not GAGAL else 'GAGAL: ' + ', '.join(GAGAL)}")
sys.exit(1 if GAGAL else 0)
