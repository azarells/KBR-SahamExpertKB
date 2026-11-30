# -*- coding: utf-8 -*-
"""Server dashboard SahamExpertKB (hanya Python standar).

Tugas:
  1. Menyajikan dashboard (dashboard/index.html) di http://localhost:8765
  2. Meneruskan /fuseki/... ke Fuseki (default http://localhost:3030) → browser bebas masalah CORS
  3. API kecil:
       GET  /api/status    status data live (waktu, sumber yang berhasil/gagal)
       GET  /api/pasar     indeks global, komoditas, kurs terbaru (data/live/pasar_live.csv)
       GET  /api/seri      riwayat harga penutupan ±1 tahun (emiten + indeks) untuk grafik & running ticker
       GET  /api/aturan    peta 379 aturan SWRL → pakar → prinsip → parameter (output/PETA_ATURAN_PAKAR.csv)
       POST /api/perbarui  ambil data real-time → bangun ulang KB (Pellet) → muat ulang Fuseki (di latar belakang)
       POST /api/reset     kembalikan dataset /saham ke data asli (setelah simulasi/what-if)
  4. Penjadwal: memperbarui data otomatis tiap --interval menit (0 = mati)

Pakai:
    python3 dashboard/server.py                         # interval default 30 menit
    python3 dashboard/server.py --interval 15 --no-browser
    python3 dashboard/server.py --interval 0            # tanpa pembaruan otomatis
"""
import urllib.parse
import argparse, csv, http.server, json, os, socketserver, subprocess, sys, threading, time, urllib.error, urllib.request, webbrowser

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
LIVE = os.path.join(ROOT, "data", "live")
KUNCI = threading.Lock()
STATE = {"sedang_berjalan": False, "terakhir_mulai": None, "interval_menit": 0, "log": ""}


def jalankan_pembaruan(fuseki):
    if not KUNCI.acquire(blocking=False):
        return False
    STATE.update(sedang_berjalan=True, terakhir_mulai=time.strftime("%Y-%m-%d %H:%M"))

    def kerja():
        try:
            r = subprocess.run([sys.executable, os.path.join(ROOT, "tools", "live", "perbarui.py"), "--bangun", "--fuseki", fuseki],
                               cwd=ROOT, capture_output=True, text=True, encoding="utf-8", timeout=1800)
            STATE["log"] = (r.stdout + r.stderr)[-3000:]
            sys.stderr.write("  [LIVE] pembaruan selesai (kode %s)\n" % r.returncode)
        except Exception as e:
            STATE["log"] = str(e)
        finally:
            STATE["sedang_berjalan"] = False
            KUNCI.release()
    threading.Thread(target=kerja, daemon=True).start()
    return True


def reset_fuseki(fuseki):
    data = open(os.path.join(ROOT, "output", "fuseki", "saham_data.ttl"), "rb").read()
    req = urllib.request.Request(fuseki.rstrip("/") + "/saham/data?default", data=data, method="PUT", headers={"Content-Type": "text/turtle; charset=utf-8"})
    with urllib.request.urlopen(req, timeout=180) as r:
        return r.status


def status_json():
    p = os.path.join(LIVE, "status_live.json")
    sumber = json.load(open(p, encoding="utf-8")) if os.path.exists(p) else {}
    tgl = open(os.path.join(ROOT, "data", "tanggal_acuan.txt"), encoding="utf-8").read().strip()
    waktu = max([v.get("waktu", "") for k, v in sumber.items() if v.get("ok") and k in ("harga_emiten", "pasar_global", "berita")] or [""])
    return dict(tanggal_acuan=tgl, waktu_data=(waktu[:16].replace("T", " ") + " WIB") if waktu else tgl, sumber=sumber,
                sedang_berjalan=STATE["sedang_berjalan"], terakhir_mulai=STATE["terakhir_mulai"], interval_menit=STATE["interval_menit"])


def pasar_json():
    p = os.path.join(LIVE, "pasar_live.csv")
    if not os.path.exists(p):
        return {"data": []}
    with open(p, encoding="utf-8") as f:
        return {"data": list(csv.DictReader(f))}


def seri_json():
    p = os.path.join(LIVE, "seri_harga.json")
    if not os.path.exists(p):
        return {}
    with open(p, encoding="utf-8") as f:
        return json.load(f)


def aturan_json():
    p = os.path.join(ROOT, "output", "PETA_ATURAN_PAKAR.csv")
    if not os.path.exists(p):
        return {"data": []}
    with open(p, encoding="utf-8") as f:
        return {"data": list(csv.DictReader(f))}


def buat_handler(fuseki):
    class Handler(http.server.SimpleHTTPRequestHandler):
        def __init__(self, *a, **kw):
            super().__init__(*a, directory=HERE, **kw)

        def log_message(self, fmt, *args):
            if "/fuseki/" in self.path or "/api/" in self.path:
                sys.stderr.write("  [%s] %s %s -> %s\n" % ("SPARQL" if "/fuseki/" in self.path else "API", self.command, self.path.split("?")[0], args[1] if len(args) > 1 else ""))

        def _kirim(self, status, ctype, data):
            self.send_response(status)
            self.send_header("Content-Type", ctype)
            self.send_header("Content-Length", str(len(data)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            self.wfile.write(data)

        def _json(self, obj, status=200):
            self._kirim(status, "application/json; charset=utf-8", json.dumps(obj, ensure_ascii=False).encode("utf-8"))

        def _proxy(self):
            target = fuseki.rstrip("/") + self.path[len("/fuseki"):]
            body = self.rfile.read(int(self.headers.get("Content-Length", 0) or 0)) if self.command == "POST" else None
            req = urllib.request.Request(target, data=body, method=self.command)
            for h in ("Content-Type", "Accept"):
                if self.headers.get(h):
                    req.add_header(h, self.headers[h])
            try:
                with urllib.request.urlopen(req, timeout=180) as r:
                    data, status, ctype = r.read(), r.status, r.headers.get("Content-Type", "text/plain")
            except urllib.error.HTTPError as e:
                data, status, ctype = e.read(), e.code, e.headers.get("Content-Type", "text/plain")
            except Exception as e:
                data, status, ctype = ("Fuseki tidak bisa dihubungi di %s (%s). Sudah menjalankan start_demo.sh?" % (fuseki, e)).encode(), 502, "text/plain; charset=utf-8"
            self._kirim(status, ctype, data)

        def do_GET(self):
            if self.path.startswith("/fuseki/"):
                return self._proxy()
            if self.path.startswith("/api/status"):
                return self._json(status_json())
            if self.path.startswith("/api/pasar"):
                return self._json(pasar_json())
            if self.path.startswith("/api/seri"):
                return self._json(seri_json())
            if self.path.startswith("/api/aset"):
                ls = lambda d: sorted(os.listdir(os.path.join(HERE, d))) if os.path.isdir(os.path.join(HERE, d)) else []
                return self._json({"logo": ls("logo"), "pakar": ls("pakar")})
            if self.path.startswith("/api/aturan"):
                return self._json(aturan_json())
            return super().do_GET()

        def do_POST(self):
            if self.path.startswith("/fuseki/"):
                return self._proxy()
            if self.path.startswith("/api/perbarui"):
                return self._json({"dimulai": jalankan_pembaruan(fuseki)})
            if self.path.startswith("/api/foto"):
                # unggah foto pakar milik pengguna sendiri → dashboard/pakar/<ID>.jpg (hanya berkas gambar, maks 5 MB)
                import re as _re
                pid = urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query).get("id", [""])[0]
                n = int(self.headers.get("Content-Length") or 0)
                if not _re.fullmatch(r"Pakar_\w+", pid) or not 0 < n <= 5_000_000:
                    return self._json({"ok": False, "galat": "id atau ukuran berkas tidak valid"}, 400)
                data = self.rfile.read(n)
                if not (data[:3] == b"\xff\xd8\xff" or data[:8] == b"\x89PNG\r\n\x1a\n" or data[8:12] == b"WEBP"):
                    return self._json({"ok": False, "galat": "berkas harus JPG, PNG, atau WEBP"}, 400)
                os.makedirs(os.path.join(HERE, "pakar"), exist_ok=True)
                open(os.path.join(HERE, "pakar", pid + ".jpg"), "wb").write(data)
                return self._json({"ok": True})
            if self.path.startswith("/api/reset"):
                try:
                    return self._json({"ok": True, "status": reset_fuseki(fuseki)})
                except Exception as e:
                    return self._json({"ok": False, "galat": str(e)}, 500)
            self.send_error(405)
    return Handler


def penjadwal(fuseki, menit):
    while True:
        time.sleep(menit * 60)
        jalankan_pembaruan(fuseki)


def port_terpakai(port):
    """True bila ada aplikasi lain yang sudah mendengarkan port ini (IPv4 atau IPv6, mis. proyek web lain)."""
    import socket
    for host, fam in (("127.0.0.1", socket.AF_INET), ("::1", socket.AF_INET6)):
        try:
            with socket.socket(fam, socket.SOCK_STREAM) as s:
                s.settimeout(0.3)
                if s.connect_ex((host, port)) == 0:
                    return True
        except OSError:
            pass
    return False


def cari_port(awal):
    for p in range(awal, awal + 50):
        if not port_terpakai(p):
            return p
    raise SystemExit(f"Tidak ada port kosong di {awal}..{awal + 49}")


def main():
    ap = argparse.ArgumentParser(description="Server dashboard SahamExpertKB")
    ap.add_argument("--port", type=int, default=8765, help="port dashboard (bila terpakai, otomatis pakai port kosong berikutnya)")
    ap.add_argument("--fuseki", default="http://localhost:3030", help="alamat server Fuseki")
    ap.add_argument("--interval", type=int, default=30, help="pembaruan data real-time otomatis tiap N menit (0 = mati)")
    ap.add_argument("--perbarui-awal", action="store_true", help="langsung ambil data real-time saat server menyala")
    ap.add_argument("--no-browser", action="store_true", help="jangan buka browser otomatis")
    a = ap.parse_args()
    STATE["interval_menit"] = a.interval
    port = cari_port(a.port)
    if port != a.port:
        print(f"Port {a.port} sudah dipakai aplikasi lain → dashboard memakai port {port}")
    a.port = port
    socketserver.ThreadingTCPServer.allow_reuse_address = True
    with socketserver.ThreadingTCPServer(("127.0.0.1", a.port), buat_handler(a.fuseki)) as srv:
        url = "http://127.0.0.1:%d" % a.port
        print("Dashboard SahamExpertKB berjalan di  %s" % url)
        print("SPARQL diteruskan ke                 %s  (dataset /saham dan /saham-pellet)" % a.fuseki)
        print("Pembaruan data real-time otomatis    %s" % (f"tiap {a.interval} menit" if a.interval else "mati (klik ↻ Perbarui data)"))
        print("Tekan Ctrl+C untuk berhenti.\n")
        if a.interval:
            threading.Thread(target=penjadwal, args=(a.fuseki, a.interval), daemon=True).start()
        if a.perbarui_awal:
            jalankan_pembaruan(a.fuseki)
        if not a.no_browser:
            webbrowser.open(url)
        try:
            srv.serve_forever()
        except KeyboardInterrupt:
            print("\nDashboard dihentikan.")


if __name__ == "__main__":
    main()
