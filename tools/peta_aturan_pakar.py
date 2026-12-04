# -*- coding: utf-8 -*-
"""Membangkitkan output/PETA_ATURAN_PAKAR.md + .csv: pakar → prinsip → aturan SWRL → parameter (angka acuan).
Menjawab pertanyaan dosen: "aturan SWRL mana berasal dari expert siapa, dan dipakai untuk keputusan apa?"."""
import csv, os, re, sys
from collections import Counter, defaultdict
HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, HERE)
import kb_market as M, rules_swrl as RS, kb_pakar as KP

RS.define_rules(M.FAKTOR)
params = KP._csv_params()
per_prinsip = defaultdict(list)
for code, pilar, desc, body in RS.RULES:
    for p in RS.PRINSIP_ATURAN[code]:
        per_prinsip[p].append((code, desc, body))
jenis = Counter()
for code in RS.PRINSIP_ATURAN:
    jenis[sorted({KP.jenis_prinsip(p) for p in RS.PRINSIP_ATURAN[code]})[0] if len({KP.jenis_prinsip(p) for p in RS.PRINSIP_ATURAN[code]}) == 1 else "Pakar"] += 1
total = len(RS.RULES)
L = ["# Peta Aturan SWRL → Pakar (dibangkitkan otomatis)", "",
     f"Jumlah aturan: **{total}**. Jenis pengetahuan: " + ", ".join(f"{k} {v} ({100 * v / total:.1f}%)" for k, v in jenis.most_common()) + ".",
     "", "Setiap aturan **tidak berisi angka**: angka dibaca dari individu `Param_*` (kolom *nilai* di `data/parameter_pakar.csv`).",
     "Status validasi menunjukkan apakah angka berasal langsung dari sumber pakar atau masih ambang awal tim yang perlu divalidasi saat wawancara pakar.", ""]
rows_csv = []
pakar_urut = sorted(KP.PAKAR, key=lambda x: -sum(len(per_prinsip[p]) for p in KP.PRINSIP if KP.PRINSIP[p]["pakar"] == x))
for pk in pakar_urut:
    prs = [p for p in KP.PRINSIP if KP.PRINSIP[p]["pakar"] == pk and per_prinsip[p]]
    if not prs:
        continue
    info = KP.PAKAR[pk]
    L += [f"## {info['nama']} — {info['area']}", f"*{info['kelompok']}.* {info['catatan']}", ""]
    for p in prs:
        r = KP.PRINSIP[p]
        L += [f"### {p} ({r['jenis']}, {r['area']})", f"**Prinsip:** {r['prinsip']}  ", f"**Beda dari pengetahuan umum:** {r['beda_dari_umum']}  ",
              f"**Sumber:** {r['sumber']} {r['url']}", "", "| Kode aturan | Keputusan | Parameter (nilai · status) |", "|---|---|---|"]
        for code, desc, body in per_prinsip[p]:
            ps = sorted(set(re.findall(r"Param_[A-Za-z0-9_]+", body)))
            pt = "<br>".join(f"`{x[6:]}` = {params.get(x, {}).get('nilai', '?')} · {params.get(x, {}).get('status_validasi', '')}" for x in ps
                             if not params.get(x, {}).get("status_validasi", "").startswith("Konstanta"))
            L.append(f"| {code} | {desc.replace('|', '/')} | {pt or '-'} |")
            rows_csv.append(dict(kode_aturan=code, pakar=info["nama"], prinsip=p, jenis=r["jenis"], area=r["area"], keputusan=desc,
                                 parameter=";".join(ps), aturan_swrl=body))
        L.append("")
os.makedirs(os.path.join(HERE, "output"), exist_ok=True)
open(os.path.join(HERE, "output", "PETA_ATURAN_PAKAR.md"), "w", encoding="utf-8").write("\n".join(L))
with open(os.path.join(HERE, "output", "PETA_ATURAN_PAKAR.csv"), "w", encoding="utf-8", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(rows_csv[0])); w.writeheader(); w.writerows(rows_csv)
print(f"output/PETA_ATURAN_PAKAR.md ({total} aturan, {len(rows_csv)} baris pemetaan)")

# ---- Formulir validasi untuk wawancara pakar (diseminasi): parameter bernama & batas interval yang belum bersumber langsung
form = []
for pid, r in params.items():
    st = r.get("status_validasi", "")
    if "perlu validasi" not in st:
        continue
    nm = pid[len("Param_"):]
    if nm.startswith("R_") and "_BATAS" not in nm:
        continue          # poin/ambang otomatis di aturan lama: diwakili oleh batas interval & parameter bernama
    form.append(dict(parameter=nm, arti=r["deskripsi"], nilai_sekarang=r["nilai"], pakar_acuan=r["pakar"].replace("Pakar_", ""),
                     dipakai_aturan=r["aturan"], setuju_ya_tidak="", nilai_usulan_pakar="", alasan_pakar=""))
form.sort(key=lambda x: (x["pakar_acuan"], x["parameter"]))
with open(os.path.join(HERE, "output", "FORMULIR_VALIDASI_PAKAR.csv"), "w", encoding="utf-8-sig", newline="") as f:
    w = csv.DictWriter(f, fieldnames=list(form[0])); w.writeheader(); w.writerows(form)
print(f"output/FORMULIR_VALIDASI_PAKAR.csv ({len(form)} angka acuan untuk divalidasi pakar)")
