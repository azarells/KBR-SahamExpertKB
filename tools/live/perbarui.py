# -*- coding: utf-8 -*-
"""ORKESTRATOR PIPELINE DATA: ambil data → bangun ulang KB (Pellet) → kirim ke Fuseki.

    python3 tools/live/perbarui.py                         # stream: pasar, gpr, berita, acled
    python3 tools/live/perbarui.py --sumber pasar,berita   # sebagian sumber saja
    python3 tools/live/perbarui.py --sumber fundamental    # batch laporan keuangan (kuartalan)
    python3 tools/live/perbarui.py --bangun                # + bangun ulang ontologi & file Fuseki
    python3 tools/live/perbarui.py --bangun --fuseki http://localhost:3030   # + muat ulang dataset Fuseki yang sedang jalan

Sumber yang gagal (tanpa internet / key belum diisi) dilewati; data terakhir yang berhasil tetap dipakai.
Status tiap sumber: data/live/status_live.json (ditampilkan di dashboard).
"""
import argparse, glob, os, shutil, subprocess, sys, time, urllib.request
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from umum import DATA, HERE, catat_status, sekarang

STREAM = ["pasar", "gpr", "berita", "acled"]


def jalankan_sumber(nama):
    mod = {"pasar": "ambil_pasar", "gpr": "ambil_gpr", "berita": "ambil_berita", "acled": "ambil_acled", "fundamental": "ambil_fundamental"}[nama]
    try:
        return __import__(mod).main()
    except Exception as e:
        catat_status(nama, False, f"error tak terduga: {e}")
        return False


def bangun():
    env = dict(os.environ, PYTHONPATH=os.path.join(HERE, "lib"), PYTHONIOENCODING="utf-8")
    cp = os.pathsep.join(sorted(glob.glob(os.path.join(HERE, "lib", "owlready2", "pellet", "*.jar"))) + [os.path.join(HERE, "tools", "java")])
    java = shutil.which("java")
    langkah = [
        ([sys.executable, "validasi_data.py"], None),
        ([sys.executable, "-W", "ignore", "build_ontology.py", "--reason"], None),
        ([java, "-Xmx3g", "-cp", cp, "ExportInferred", "output/SahamExpertKB_v2.owl", "output/SahamExpertKB_v2_inferred.owl"], None),
        ([sys.executable, "-W", "ignore", "tools/swrl2jena.py", "output/fuseki/saham_rules.rules"], None),
        ([java, "-cp", cp, "ToDouble", "output/SahamExpertKB_v2.owl", "output/fuseki/saham_data.ttl"], None),
    ]
    t = time.time()
    for cmd, _ in langkah:
        r = subprocess.run(cmd, cwd=HERE, env=env, capture_output=True, text=True, encoding="utf-8")
        if r.returncode != 0:
            catat_status("bangun_kb", False, f"gagal di {os.path.basename(cmd[1] if cmd[0] != java else cmd[-3])}: {(r.stderr or r.stdout)[-300:]}")
            return False
    shutil.copy(os.path.join(HERE, "output", "SahamExpertKB_v2_inferred.owl"), os.path.join(HERE, "output", "fuseki"))
    catat_status("bangun_kb", True, f"ontologi + Pellet + file Fuseki dibangun ulang dalam {time.time() - t:.0f} detik", 1)
    return True


def muat_fuseki(url):
    """Ganti isi dataset Fuseki yang sedang berjalan (Graph Store Protocol), tanpa restart."""
    ok = []
    for ds, f, ctype in [("saham", "output/fuseki/saham_data.ttl", "text/turtle; charset=utf-8"),
                         ("saham-pellet", "output/fuseki/SahamExpertKB_v2_inferred.owl", "application/rdf+xml")]:
        data = open(os.path.join(HERE, f), "rb").read()
        req = urllib.request.Request(f"{url.rstrip('/')}/{ds}/data?default", data=data, method="PUT", headers={"Content-Type": ctype})
        try:
            with urllib.request.urlopen(req, timeout=180) as r:
                ok.append(f"/{ds} {r.status}")
        except Exception as e:
            catat_status("muat_fuseki", False, f"/{ds}: {e}")
            return False
    catat_status("muat_fuseki", True, "dataset diperbarui: " + ", ".join(ok), 2)
    return True


def tandai_tanggal():
    open(os.path.join(DATA, "tanggal_acuan.txt"), "w", encoding="utf-8").write(sekarang().strftime("%Y-%m-%d") + "\n")


def main(argv=None):
    ap = argparse.ArgumentParser(description="Perbarui data real-time SahamExpertKB")
    ap.add_argument("--sumber", default=",".join(STREAM), help="daftar sumber: pasar,gpr,berita,acled,fundamental")
    ap.add_argument("--bangun", action="store_true", help="bangun ulang KB setelah mengambil data")
    ap.add_argument("--fuseki", default="", help="alamat Fuseki yang sedang berjalan untuk dimuat ulang (mis. http://localhost:3030)")
    a = ap.parse_args(argv)
    hasil = {s: jalankan_sumber(s) for s in [x.strip() for x in a.sumber.split(",") if x.strip()]}
    if any(hasil.get(s) for s in ("pasar", "berita")):
        tandai_tanggal()
    if a.bangun and bangun() and a.fuseki:
        muat_fuseki(a.fuseki)
    return 0 if any(hasil.values()) else 1


if __name__ == "__main__":
    sys.exit(main())
