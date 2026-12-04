# -*- coding: utf-8 -*-
"""Utilitas bersama pipeline data real-time (hanya pustaka bawaan Python)."""
import csv, datetime, gzip, json, os, time, urllib.error, urllib.parse, urllib.request

HERE = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA = os.path.join(HERE, "data")
LIVE = os.environ.get("KBR_LIVE_DIR") or os.path.join(DATA, "live")
os.makedirs(LIVE, exist_ok=True)
WIB = datetime.timezone(datetime.timedelta(hours=7))
UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36"


def sekarang():
    return datetime.datetime.now(WIB)


def kunci(nama, default=""):
    """Baca API key dari variabel lingkungan atau data/live/kunci_api.env (KEY=VALUE, tidak ikut di-commit)."""
    if os.environ.get(nama):
        return os.environ[nama]
    p = os.path.join(LIVE, "kunci_api.env")
    if os.path.exists(p):
        for ln in open(p, encoding="utf-8"):
            ln = ln.strip()
            if ln and not ln.startswith("#") and "=" in ln:
                k, v = ln.split("=", 1)
                if k.strip() == nama:
                    return v.strip().strip('"').strip("'")
    return default


def ambil(url, params=None, headers=None, data=None, timeout=25, ulang=2, jeda=1.5):
    """GET/POST sederhana dengan User-Agent, dekompresi gzip, dan percobaan ulang."""
    if params:
        url += ("&" if "?" in url else "?") + urllib.parse.urlencode(params, safe="|:,")
    h = {"User-Agent": UA, "Accept": "*/*", "Accept-Encoding": "gzip"}
    h.update(headers or {})
    body = urllib.parse.urlencode(data).encode() if isinstance(data, dict) else data
    err = None
    for i in range(ulang + 1):
        try:
            req = urllib.request.Request(url, data=body, headers=h)
            with urllib.request.urlopen(req, timeout=timeout) as r:
                raw = r.read()
                if r.headers.get("Content-Encoding") == "gzip":
                    raw = gzip.decompress(raw)
                return raw
        except urllib.error.HTTPError as e:
            try:
                isi = e.read().decode("utf-8", "replace").strip().replace("\n", " ")[:300]
            except Exception:
                isi = ""
            err = f"HTTP {e.code} {e.reason}" + (f" — {isi}" if isi else "")
            if e.code in (400, 401, 403, 404, 429):  # 429 = dibatasi; mencoba ulang hanya memperlambat
                break
        except Exception as e:  # jaringan putus, timeout
            err = e
        time.sleep(jeda * (i + 1))
    raise RuntimeError(f"Gagal mengambil {url.split('?')[0]}: {err}")


def ambil_json(url, **kw):
    return json.loads(ambil(url, **kw).decode("utf-8", "replace"))


def tulis_csv(nama, kolom, baris):
    p = os.path.join(LIVE, nama)
    tmp = p + ".tmp"
    with open(tmp, "w", encoding="utf-8", newline="") as f:
        w = csv.DictWriter(f, fieldnames=kolom, extrasaction="ignore")
        w.writeheader()
        for b in baris:
            w.writerow(b)
    os.replace(tmp, p)
    return p


def baca_csv(path):
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8-sig", newline="") as f:
        return [{k: (v or "").strip() for k, v in r.items() if k} for r in csv.DictReader(f)]


def perbarui_kondisi(nilai, sumber):
    """Gabungkan variabel kondisi pasar ke data/live/kondisi_live.csv (beberapa pengambil menulis file yang sama)."""
    p = os.path.join(LIVE, "kondisi_live.csv")
    ada = {r["variabel"]: r for r in baca_csv(p)}
    t = sekarang().strftime("%Y-%m-%d %H:%M")
    for k, v in nilai.items():
        if v is None:
            continue
        ada[k] = dict(variabel=k, nilai=f"{v:.4f}".rstrip("0").rstrip(".") if isinstance(v, float) else str(v), sumber=sumber, waktu=t)
    tulis_csv("kondisi_live.csv", ["variabel", "nilai", "sumber", "waktu"], sorted(ada.values(), key=lambda r: r["variabel"]))


def catat_status(sumber, ok, pesan, jumlah=0):
    p = os.path.join(LIVE, "status_live.json")
    st = json.load(open(p, encoding="utf-8")) if os.path.exists(p) else {}
    st[sumber] = dict(ok=ok, pesan=pesan, jumlah=jumlah, waktu=sekarang().isoformat(timespec="seconds"))
    json.dump(st, open(p, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"[{sumber}] {'OK' if ok else 'GAGAL'} — {pesan}", flush=True)
