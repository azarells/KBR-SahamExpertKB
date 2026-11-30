# -*- coding: utf-8 -*-
"""
Lapisan EXPERT KNOWLEDGE (v3).

1. Pakar dan prinsip pakar dibaca dari data/pakar.csv dan data/prinsip_pakar.csv.
2. Setiap aturan SWRL dipetakan ke satu atau lebih prinsip pakar (ATRIBUSI). Bu Dewi / dosen bisa melihat
   di Protégé pakar mana yang dipakai setiap aturan (anotasi dirumuskanOlehPakar, prinsipPakar, jenisPengetahuan)
   dan individu mana yang terkena prinsip itu (properti menerapkanPrinsip).
3. TIDAK ADA ANGKA DI DALAM SWRL. Setiap angka ambang, poin, dan bobot diganti variabel yang dibaca dari individu
   Param_* (nilaiParameter). Nilainya diisi dari data/parameter_pakar.csv, sehingga mengubah tabel itu
   (atau mengubah nilaiParameter lewat Protégé / SPARQL Update) langsung mengubah kesimpulan tanpa menyentuh aturan.
"""
import csv, os, re

HERE = os.path.dirname(os.path.abspath(__file__))
DATA = os.path.join(HERE, "data")
CSV_PAKAR = os.path.join(DATA, "pakar.csv")
CSV_PRINSIP = os.path.join(DATA, "prinsip_pakar.csv")
CSV_PARAM = os.path.join(DATA, "parameter_pakar.csv")


def _read(path):
    if not os.path.exists(path):
        return []
    with open(path, encoding="utf-8-sig", newline="") as f:
        return [{k: (v or "").strip() for k, v in r.items() if k} for r in csv.DictReader(f)]


PAKAR = {r["id"]: r for r in _read(CSV_PAKAR)}
PRINSIP = {r["id"]: r for r in _read(CSV_PRINSIP)}

# ------------------------------------------------------------------ ATRIBUSI ATURAN -> PRINSIP PAKAR
# Dicocokkan dengan awalan kode aturan terpanjang. Alasan setiap pemetaan ada di kolom 'prinsip' prinsip_pakar.csv.
ATRIBUSI = [
    # Fundamental
    ("R-FUND-01", ["PR_BUFFETT_KUALITAS"]), ("R-FUND-02", ["PR_BUFFETT_KUALITAS"]), ("R-FUND-03", ["PR_OJK_BANK"]),
    ("R-FUND-04", ["PR_BUFFETT_KUALITAS"]), ("R-FUND-05", ["PR_BUFFETT_KUALITAS"]), ("R-FUND-06", ["PR_LYNCH_LABA"]),
    ("R-FUND-07", ["PR_SLOAN_AKRUAL"]), ("R-FUND-08", ["PR_OJK_BANK"]), ("R-FUND-09", ["PR_GRAHAM_DEFENSIF"]),
    ("R-FUND-10", ["PR_GRAHAM_DEFENSIF"]), ("R-FUND-11", ["PR_SLOAN_AKRUAL"]), ("R-FUND-12", ["PR_LUKAS_DIVIDEN"]),
    ("R-VAL", ["PR_LKH_VALUASI"]),
    ("R-RISK-01", ["PR_ALTMAN_Z"]), ("R-RISK-02", ["PR_OJK_BANK"]), ("R-RISK-03", ["PR_OJK_BANK"]),
    ("R-RISK-04", ["PR_ALTMAN_Z"]), ("R-RISK-05", ["PR_ALTMAN_Z", "PR_SLOAN_AKRUAL"]), ("R-RISK-06", ["PR_ALTMAN_Z"]),
    ("R-RISK-07", ["PR_BENEISH_M"]),
    # Teknikal
    ("R-TEK-01", ["PR_MINERVINI_TREND"]), ("R-TEK-02", ["PR_WILDER_RSI"]), ("R-TEK-03", ["PR_APPEL_MACD"]),
    ("R-TEK-04", ["PR_ONEIL_CANSLIM"]), ("R-TEK-05", ["PR_ONEIL_CANSLIM"]), ("R-TEK-06", ["PR_TEKNIKAL_SKOR"]),
    ("R-TEK-07", ["PR_HARTANTO_BANDARTEKNIKAL"]), ("R-TEK-08", ["PR_HARTANTO_BANDARTEKNIKAL"]),
    ("R-TEK-09", ["PR_HARTANTO_BANDARTEKNIKAL"]), ("R-TEK-10", ["PR_HARTANTO_BANDARTEKNIKAL"]),
    # Bandarmology
    ("R-BDR-06", ["PR_WYCKOFF_FASE"]), ("R-BDR-08", ["PR_WYCKOFF_FASE"]), ("R-BDR-09", ["PR_WYCKOFF_FASE"]),
    ("R-BDR-10", ["PR_WYCKOFF_FASE"]), ("R-BDR-11", ["PR_WYCKOFF_FASE"]), ("R-BDR", ["PR_FILBERT_BROKER"]),
    # Sentimen & geopolitik
    ("R-SEN-04", ["PR_HESTONSINHA_DECAY"]), ("R-SEN", ["PR_TETLOCK_MEDIA"]),
    ("R-GEO-01", ["PR_HESTONSINHA_DECAY", "PR_CI_GPR"]), ("R-GEO-12", ["PR_DALIO_MESIN"]), ("R-GEO-13", ["PR_DALIO_MESIN"]),
    ("R-GEO-14", ["PR_DALIO_MESIN"]), ("R-GEO-15", ["PR_GREENBLATT_KATALIS"]), ("R-GEO", ["PR_CI_GPR"]),
    # Sektor & skenario
    ("R-SKN", ["PR_MARKS_SIKLUS"]), ("R-SEK-01", ["PR_DALIO_MESIN"]), ("R-SEK-02", ["PR_LKH_VALUASI"]),
    ("R-SEK-03", ["PR_LKH_VALUASI"]), ("R-SEK-04", ["PR_TIMOTHY_INDUSTRI"]), ("R-SEK-05", ["PR_TIMOTHY_INDUSTRI"]),
    ("R-SEK-06", ["PR_FILBERT_BROKER"]), ("R-ROT", ["PR_STOVALL_ROTASI"]), ("R-SEK-09", ["PR_MARKS_SIKLUS"]),
    ("R-SEK-10", ["PR_MARKS_SIKLUS"]), ("R-SEK-11", ["PR_STOVALL_ROTASI"]), ("R-SEK", ["PR_GEMA_4DIMENSI"]),
    ("R-CBR", ["PR_MARKS_SIKLUS"]),
    # Emiten & sinyal
    ("R-EMT-02", ["PR_ONEIL_CANSLIM"]), ("R-EMT-06", ["PR_HARTANTO_BANDARTEKNIKAL"]), ("R-EMT-07", ["PR_LKH_LABA"]),
    ("R-EMT-08", ["PR_LUKAS_DIVIDEN"]), ("R-EMT", ["PR_GEMA_4DIMENSI"]),
    ("R-SIG-01", ["PR_WILDER_ATR"]), ("R-SIG-02", ["PR_ANDY_TEKNIKAL"]), ("R-SIG-03", ["PR_ELLEN_BLUECHIP"]),
    ("R-SIG-04", ["PR_TEMPLETON_PESIMISME"]), ("R-SIG-05", ["PR_ELLEN_RISIKO"]), ("R-SIG-06", ["PR_ELLEN_RISIKO"]),
    ("R-SIG-07", ["PR_WYCKOFF_FASE"]), ("R-SIG-08", ["PR_WYCKOFF_FASE"]), ("R-SIG-09", ["PR_FILBERT_BROKER"]),
    ("R-SIG-10", ["PR_ALTMAN_Z"]), ("R-SIG-11", ["PR_ALBERTG_MARKETFLOW"]), ("R-SIG-12", ["PR_ALBERTG_MARKETFLOW"]),
    ("R-PRF-01", ["PR_LUKAS_DIVIDEN"]), ("R-PRF-02", ["PR_GEMA_4DIMENSI"]), ("R-PRF-03", ["PR_ANDY_TEKNIKAL"]),
    ("R-PRF", ["PR_OJK_SUITABILITY"]),
    # Meta-penalaran v2
    ("R-DAT", ["PR_SISTEM_DATA"]), ("R-PAS-00", ["PR_SISTEM_DATA"]),
    ("R-STR", ["PR_DALIO_REGIME"]), ("R-REG", ["PR_DALIO_REGIME"]),
    ("R-PAS-01", ["PR_DAMODARAN_ERP"]), ("R-PAS-02", ["PR_TEMPLETON_PESIMISME"]), ("R-PAS-03", ["PR_TEMPLETON_PESIMISME"]),
    ("R-PAS-04", ["PR_TEMPLETON_PESIMISME", "PR_LKH_KRISIS"]), ("R-PAS-05", ["PR_MURPHY_INTERMARKET"]),
    ("R-PAS-06", ["PR_MURPHY_INTERMARKET"]), ("R-PAS-07", ["PR_LKH_KRISIS", "PR_ELLEN_RISIKO"]),
    ("R-PAS-08", ["PR_LKH_KRISIS", "PR_MURPHY_INTERMARKET"]),
    ("R-ANT", ["PR_TAYLOR_REACTION"]), ("R-RS", ["PR_ONEIL_CANSLIM"]), ("R-REF", ["PR_SOROS_REFLEKSIVITAS"]),
    ("R-KAP-01", ["PR_WYCKOFF_KLIMAKS"]), ("R-KAP-04", ["PR_ELLEN_RISIKO"]), ("R-KAP", ["PR_LKH_KRISIS"]),
    ("R-REV", ["PR_LYNCH_LABA"]), ("R-ERP", ["PR_DAMODARAN_ERP"]),
    ("R-GOV-01", ["PR_BEI_FREEFLOAT"]), ("R-GOV-02", ["PR_LKH_TATAKELOLA"]), ("R-GOV-03", ["PR_LYNCH_ORANGDALAM"]),
    ("R-GOV-06", ["PR_BEI_FREEFLOAT"]), ("R-GOV-08", ["PR_LKH_TATAKELOLA"]), ("R-GOV", ["PR_HARTANTO_BANDARTEKNIKAL"]),
    ("R-ROB", ["PR_MARKS_SIKLUS"]), ("R-ADP-01", ["PR_FILBERT_BROKER", "PR_ONEIL_CANSLIM"]), ("R-ADP", ["PR_DALIO_REGIME"]),
    ("R-KON-10", ["PR_HARTANTO_BANDARTEKNIKAL"]), ("R-KON-11", ["PR_HARTANTO_BANDARTEKNIKAL"]),
    ("R-KON-12", ["PR_HARTANTO_BANDARTEKNIKAL"]), ("R-KON-13", ["PR_LYNCH_LABA"]), ("R-KON", ["PR_GEMA_4DIMENSI"]),
    ("R-POS-01", ["PR_THARP_POSISI"]), ("R-POS-02", ["PR_DALIO_DIVERSIFIKASI"]),
    ("R-KAT", ["PR_GREENBLATT_KATALIS"]), ("R-TES", ["PR_SOROS_TESIS"]),
]
_ATR = sorted(ATRIBUSI, key=lambda x: -len(x[0]))


def prinsip_aturan(code, override=None):
    if override:
        return list(override)
    for pre, ids in _ATR:
        if code.startswith(pre):
            return ids
    raise KeyError(f"Aturan {code} belum punya atribusi pakar")


def pakar_prinsip(pid):
    return PRINSIP[pid]["pakar"]


def jenis_prinsip(pid):
    return PRINSIP[pid]["jenis"]


# ------------------------------------------------------------------ PARAMETER (pengganti angka di SWRL)
ATOM = re.compile(r"([A-Za-z_][A-Za-z0-9_]*)\(([^()]*)\)")
NUM = re.compile(r"^-?\d+(\.\d+)?$")
PH = re.compile(r"^\{([A-Za-z0-9_]+)\}$")
CMP = {"greaterThan": ">", "lessThan": "<", "greaterThanOrEqual": "≥", "lessThanOrEqual": "≤", "equal": "=", "notEqual": "≠"}
ARITH = {"add", "subtract", "multiply", "divide", "abs"}

PARAMS = {}   # id -> dict(nilai, tipe, deskripsi, aturan:list, prinsip:list)
NAMED = {}    # parameter bernama dari rules_pakar: id -> dict(nilai, tipe, deskripsi, prinsip, status, sumber)


def _csv_params():
    return {r["id"]: r for r in _read(CSV_PARAM)}


def _sid(code):
    return code.replace("-", "_")


def _register(pid, nilai, tipe, desk, code, prinsip):
    p = PARAMS.setdefault(pid, dict(nilai=nilai, tipe=tipe, deskripsi=desk, aturan=[], prinsip=[]))
    if code not in p["aturan"]:
        p["aturan"].append(code)
    for x in prinsip:
        if x not in p["prinsip"]:
            p["prinsip"].append(x)


def paramize(code, body, prinsip):
    """Ganti setiap angka dan placeholder {NAMA} di aturan dengan variabel yang dibaca dari individu Param_*."""
    lhs, rhs = body.split("->")
    L = [(n, [a.strip() for a in args.split(",")]) for n, args in ATOM.findall(lhs)]
    R_ = [(n, [a.strip() for a in args.split(",")]) for n, args in ATOM.findall(rhs)]
    binding = {}
    for n, a in L:
        if n not in CMP and n not in ARITH and len(a) == 2 and a[1].startswith("?"):
            binding.setdefault(a[1], n)
    pre, varof, k = [], {}, [0]

    def rep(tok, ctx):
        m = PH.match(tok)
        if m:
            pid = "Param_" + m.group(1)
            if m.group(1) not in NAMED:
                raise KeyError(f"{code}: parameter {m.group(1)} belum didefinisikan")
            info = NAMED[m.group(1)]
            _register(pid, info["nilai"], info["tipe"], info["deskripsi"], code, info.get("prinsip") or prinsip)
        elif NUM.match(tok):
            k[0] += 1
            pid = f"Param_{_sid(code)}_{k[0]}"
            tipe = "float" if "." in tok else "int"
            nilai = float(tok) if tipe == "float" else int(tok)
            _register(pid, nilai, tipe, ctx, code, prinsip)
        else:
            return tok
        if pid not in varof:
            varof[pid] = f"?prm{len(varof) + 1}"
            pre.append(f"nilaiParameter({pid}, {varof[pid]})")
        return varof[pid]

    def ctx_of(n, a, i, head):
        if n in CMP:
            subj = binding.get(a[0], a[0])
            return f"ambang: {subj} {CMP[n]} nilai ini"
        if n in ARITH:
            return f"konstanta perhitungan {n} untuk {a[0]}"
        if head:
            return f"nilai {n} yang diberikan aturan"
        return f"nilai {n} yang disyaratkan"

    newL = [(n, [rep(x, ctx_of(n, a, i, False)) for i, x in enumerate(a)]) for n, a in L]
    newR = [(n, [rep(x, ctx_of(n, a, i, True)) for i, x in enumerate(a)]) for n, a in R_]
    # Provenans: individu pertama yang dikenai kesimpulan kelas (atom unary) menerapkan prinsip pakar aturan ini
    subj = next((a[0] for n, a in newR if len(a) == 1 and a[0].startswith("?")), None)
    if subj:
        for p in prinsip:
            if (("menerapkanPrinsip", [subj, p])) not in newR:
                newR.append(("menerapkanPrinsip", [subj, p]))
    fmt = lambda atoms: ", ".join(f"{n}({', '.join(a)})" for n, a in atoms)
    return ", ".join(pre + [fmt(newL)]) + " -> " + fmt(newR)


# Nilai yang memang tercantum di sumber pakar (prinsip, nilai) -> keterangan sumber
SUMBER_NILAI = {
    ("PR_ALTMAN_Z", 1.81): "Altman (1968): batas zona distress", ("PR_ALTMAN_Z", 2.99): "Altman (1968): batas zona aman",
    ("PR_BENEISH_M", -1.78): "Beneish (1999): batas manipulasi", ("PR_WILDER_RSI", 30.0): "Wilder (1978): RSI jenuh jual",
    ("PR_WILDER_RSI", 70.0): "Wilder (1978): RSI jenuh beli", ("PR_OJK_BANK", 5.0): "OJK: batas NPL 5%",
    ("PR_BEI_FREEFLOAT", 15.0): "BEI/OJK: ketentuan free float", ("PR_ONEIL_CANSLIM", 1.5): "O'Neil: volume breakout ≥ 40-50% di atas rata-rata",
    ("PR_ONEIL_CANSLIM", 25.0): "O'Neil: pertumbuhan EPS ≥ 25%", ("PR_LKH_VALUASI", 0.8): "Kriteria LKH: diskon > 20% vs rata-rata 5 tahun",
    ("PR_BUFFETT_KUALITAS", 15.0): "Ambang ROE 15% yang lazim dikaitkan dengan Buffett", ("PR_ELLEN_RISIKO", 2.0): "Stop 2×ATR (praktik trading plan)",
}


def _status_otomatis(p):
    d, v = p["deskripsi"], float(p["nilai"])
    for pr in p["prinsip"]:
        if (pr, round(v, 2)) in SUMBER_NILAI:
            return "Nilai dari sumber pakar", SUMBER_NILAI[(pr, round(v, 2))]
    if d.startswith("konstanta perhitungan") and v in (100.0, 1.0, -1.0, 0.0):
        return "Konstanta matematis", ""
    if d.startswith("ambang") and v == 0.0:
        return "Konstanta matematis", "batas nol (positif/negatif)"
    if d.startswith("nilai") and ("status" in d or "statusAktif" in d):
        return "Konstanta status", ""
    if d.startswith("nilai") and "yang diberikan" in d:
        return "Poin skor desain tim (perlu validasi pakar)", ""
    return "Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)", ""


def finalize_params():
    """Gabungkan dengan data/parameter_pakar.csv. Nilai di CSV adalah sumber kebenaran; baris baru ditambahkan
    otomatis dengan nilai awal agar tabel selalu lengkap. Mengembalikan daftar parameter siap dibangun."""
    rows = _csv_params()
    out, changed = [], False
    for pid, p in PARAMS.items():
        r = rows.get(pid)
        named = NAMED.get(pid[len("Param_"):], {})
        prinsip = ";".join(p["prinsip"])
        pakar = ";".join(sorted({pakar_prinsip(x) for x in p["prinsip"]}))
        if r is None:
            changed = True
            r = dict(id=pid, nilai=str(p["nilai"]), tipe=p["tipe"], deskripsi=p["deskripsi"],
                     aturan=";".join(p["aturan"]), prinsip=prinsip, pakar=pakar,
                     status_validasi=named.get("status") or _status_otomatis(p)[0],
                     sumber_nilai=named.get("sumber") if named else _status_otomatis(p)[1])
        else:
            # metadata turunan diperbarui otomatis; nilai, status & sumber tetap milik pengguna
            for key, val in (("aturan", ";".join(p["aturan"])), ("prinsip", prinsip), ("pakar", pakar), ("tipe", p["tipe"])):
                if r.get(key) != val:
                    r[key] = val; changed = True
            if not r.get("deskripsi"):
                r["deskripsi"] = p["deskripsi"]; changed = True
        v = r["nilai"].replace(",", ".")
        r["_nilai"] = int(round(float(v))) if r["tipe"] == "int" else float(v)
        out.append(r)
    if changed or len(rows) != len(out):
        cols = ["id", "nilai", "tipe", "deskripsi", "aturan", "prinsip", "pakar", "status_validasi", "sumber_nilai"]
        with open(CSV_PARAM, "w", encoding="utf-8", newline="") as f:
            w = csv.DictWriter(f, fieldnames=cols, extrasaction="ignore")
            w.writeheader()
            for r in out:
                w.writerow(r)
    return out
