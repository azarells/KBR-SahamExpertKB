# -*- coding: utf-8 -*-
"""STREAM geopolitik: jumlah kejadian konflik bersenjata dari ACLED (butuh akun myACLED gratis).

Isi data/live/kunci_api.env:
    ACLED_EMAIL=email-akun-myacled
    ACLED_PASSWORD=password-akun-myacled
Autentikasi OAuth: POST https://acleddata.com/oauth/token (token berlaku 24 jam, disimpan di data/live/_acled_token.json).

Untuk tiap peristiwa di data/peta_acled.csv dihitung:
  jumlahKejadianACLED30Hari  = jumlah kejadian 30 hari terakhir di negara terkait
  rataKejadianACLED30Hari    = rata-rata per 30 hari selama 12 bulan sebelumnya (pembanding)
Keluaran: data/live/acled_live.csv → dipakai aturan R-ACL-01/02 (lonjakan = eskalasi terukur).
Catatan: tingkat akses akun ACLED tertentu hanya membuka data dengan jeda waktu; status dicatat di status_live.json.
"""
import datetime, json, os, sys, time, urllib.parse
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from umum import DATA, LIVE, ambil, baca_csv, catat_status, kunci, sekarang, tulis_csv

TOKEN_URL = "https://acleddata.com/oauth/token"
READ_URL = "https://acleddata.com/api/acled/read"
TOKEN_FILE = os.path.join(LIVE, "_acled_token.json")


def token():
    if os.path.exists(TOKEN_FILE):
        t = json.load(open(TOKEN_FILE, encoding="utf-8"))
        if t.get("kedaluwarsa", 0) > time.time() + 300:
            return t["access_token"]
        if t.get("refresh_token"):
            try:
                r = json.loads(ambil(TOKEN_URL, data={"refresh_token": t["refresh_token"], "grant_type": "refresh_token", "client_id": "acled"},
                                     headers={"Content-Type": "application/x-www-form-urlencoded"}))
                return simpan_token(r)
            except Exception:
                pass
    email, pw = kunci("ACLED_EMAIL"), kunci("ACLED_PASSWORD")
    if not (email and pw):
        raise RuntimeError("ACLED_EMAIL / ACLED_PASSWORD belum diisi di data/live/kunci_api.env")
    r = json.loads(ambil(TOKEN_URL, data={"username": email, "password": pw, "grant_type": "password", "client_id": "acled", "scope": "authenticated"},
                         headers={"Content-Type": "application/x-www-form-urlencoded"}))
    return simpan_token(r)


def simpan_token(r):
    if "access_token" not in r:
        raise RuntimeError(f"login ACLED ditolak: {str(r)[:200]}")
    r["kedaluwarsa"] = time.time() + int(r.get("expires_in", 86400))
    json.dump(r, open(TOKEN_FILE, "w", encoding="utf-8"))
    return r["access_token"]


def tanggal_kejadian(tok, negara, mulai, akhir, maks_halaman=40):
    """Paging ACLED memakai cursor: permintaan pertama tanpa cursor; berikutnya kirim next_cursor dari respons sebelumnya."""
    tgl, cursor = [], None
    q = ":OR:".join("country=" + urllib.parse.quote(n) for n in negara)
    for _ in range(maks_halaman):
        url = f"{READ_URL}?_format=json&{q}&event_date={mulai}|{akhir}&event_date_where=BETWEEN&fields=event_date&limit=5000"
        if cursor:
            url += "&cursor=" + urllib.parse.quote(str(cursor))
        j = json.loads(ambil(url, headers={"Authorization": f"Bearer {tok}"}, timeout=90))
        if isinstance(j, dict) and j.get("status") not in (None, 200, "200", True) and not j.get("data"):
            raise RuntimeError(f"ACLED menolak permintaan: {str(j)[:200]}")
        data = j.get("data", []) if isinstance(j, dict) else []
        tgl += [d["event_date"] for d in data if d.get("event_date")]
        cursor = j.get("next_cursor") if isinstance(j, dict) else None
        if not cursor or not data:
            break
    return tgl


def main():
    try:
        tok = token()
    except Exception as e:
        catat_status("acled", False, str(e)); return False
    hari = sekarang().date()
    akhir, b30, mulai = hari, hari - datetime.timedelta(days=30), hari - datetime.timedelta(days=395)
    out, err = [], []
    for r in baca_csv(os.path.join(DATA, "peta_acled.csv")):
        neg = [n.strip() for n in r["negara"].split("|") if n.strip()]
        try:
            tg = [datetime.date.fromisoformat(t[:10]) for t in tanggal_kejadian(tok, neg, mulai.isoformat(), akhir.isoformat())]
            n30 = sum(1 for t in tg if t > b30)
            lalu = sum(1 for t in tg if mulai <= t <= b30)
            out.append(dict(peristiwa=r["peristiwa"], negara=r["negara"], jumlah30=n30, rata30=round(lalu / 12.2, 2),
                            terakhir=max(tg).isoformat() if tg else "", waktu=sekarang().strftime("%Y-%m-%d %H:%M")))
        except Exception as e:
            err.append(f"{r['peristiwa']}: {e}")
    if out:
        tulis_csv("acled_live.csv", ["peristiwa", "negara", "jumlah30", "rata30", "terakhir", "waktu"], out)
    catat_status("acled", bool(out), f"{len(out)} peristiwa diperbarui" + (f"; gagal: {'; '.join(err[:2])}" if err else ""), len(out))
    return bool(out)


if __name__ == "__main__":
    sys.exit(0 if main() else 1)
