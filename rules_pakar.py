# -*- coding: utf-8 -*-
"""
RBox v3 — ATURAN KEPUTUSAN PAKAR (expert judgement & decision).

Setiap aturan di sini menerjemahkan satu prinsip pakar yang tercatat di data/prinsip_pakar.csv.
Angka TIDAK ditulis di aturan: placeholder {NAMA} diganti individu Param_NAMA yang nilainya diambil dari
data/parameter_pakar.csv (kolom nilai). Ubah nilainya → kesimpulan ikut berubah, aturannya tidak disentuh.

Bagian yang paling menunjukkan "keputusan pakar berbeda dari pengetahuan umum":
  * Lo Kheng Hong     — perusahaan bagus yang mahal ditolak; krisis justru waktu membeli.
  * Peter Lynch       — PER tinggi tidak otomatis mahal bila PEG ≤ 1.
  * Minervini vs LKH  — saham jatuh jauh dari puncak: murah bagi value investor, berbahaya bagi momentum trader.
  * Hartanto & Andy   — pola bullish bisa berbahaya (bull trap / false breakout); pola bearish bisa peluang.
  * Ellen May         — blue chip berfundamental kuat yang turun bukan alasan panic sell.
  * Caldara-Iacoviello & ACLED — risiko geopolitik diukur dari indeks & jumlah kejadian, bukan judul berita.
  * Astronacci (Gema) — zona harga Fibonacci baru bermakna bila bertemu zona waktu siklus.
"""
import kb_pakar as KP


def P(nama, nilai, deskripsi, prinsip, status="Nilai dari sumber pakar", sumber=""):
    KP.NAMED[nama] = dict(nilai=nilai, tipe="float" if isinstance(nilai, float) else "int", deskripsi=deskripsi,
                          prinsip=prinsip if isinstance(prinsip, list) else [prinsip], status=status, sumber=sumber)


ADAPT = "Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)"

# ------------------------------------------------------------------ PARAMETER BERNAMA (nilai awal; sumber kebenaran = CSV)
P("NOL", 0.0, "batas nol (laba/PER/pertumbuhan positif)", "PR_SISTEM_DATA", "Konstanta matematis")
P("SERATUS", 100.0, "konversi rasio ke persen", "PR_SISTEM_DATA", "Konstanta matematis")
P("SATU", 1, "nilai poin bila prinsip pakar terpenuhi", "PR_SISTEM_DATA", "Konstanta skor")
P("NOLPOIN", 0, "nilai poin bila prinsip pakar tidak terpenuhi", "PR_SISTEM_DATA", "Konstanta skor")
# Lo Kheng Hong
P("LKH_PER_MAKS", 9.0, "PER maksimum (x) Lo Kheng Hong", "PR_LKH_VALUASI", sumber="https://investortrust.id/market/25715/")
P("LKH_PBV_MAKS", 1.0, "PBV maksimum (x) Lo Kheng Hong", "PR_LKH_VALUASI", sumber="https://investortrust.id/market/25715/")
P("LKH_TOLERANSI", 1.2, "toleransi 'lewat sedikit' untuk perusahaan sangat bagus (× batas)", "PR_LKH_VALUASI", ADAPT,
  "Kutipan: 'kalau perusahaan itu bagus sekali, lewat-lewat sedikit nggak apa-apa'")
P("LKH_LABA_MIN", 1.0, "laba bersih minimum (Rp triliun) agar dianggap 'laba besar'", "PR_LKH_LABA", ADAPT)
P("LKH_PBV_BANK", 1.0, "PBV maksimum bank incaran LKH", "PR_LKH_BANK", sumber="https://www.kabarbursa.com/makro/jurus-ampuh-dari-lo-kheng-hong-raih-cuan-di-pasar-modal")
P("BENEISH_AMBANG", -1.78, "batas Beneish M-Score indikasi manipulasi", "PR_BENEISH_M", sumber="https://doi.org/10.2469/faj.v55.n5.2296")
P("BEI_FREEFLOAT_MIN", 15.0, "free float minimum (%)", "PR_BEI_FREEFLOAT", "Ketentuan regulator (verifikasi aturan terbaru BEI)")
# Graham, Buffett, Lynch, O'Neil, Minervini
P("GRAHAM_PERxPBV", 22.5, "batas PER × PBV investor defensif", "PR_GRAHAM_DEFENSIF", sumber="The Intelligent Investor, bab 14")
P("BUF_ROE_MIN", 15.0, "ROE minimum (%) bisnis berkualitas", "PR_BUFFETT_KUALITAS", ADAPT)
P("BUF_DER_MAKS", 0.5, "DER maksimum (x) bisnis berkualitas non-bank", "PR_BUFFETT_KUALITAS", ADAPT)
P("BUF_NPM_MIN", 10.0, "NPM minimum (%) bisnis berkualitas non-bank", "PR_BUFFETT_KUALITAS", ADAPT)
P("BUF_NPL_MAKS", 2.5, "NPL maksimum (%) bank berkualitas", "PR_BUFFETT_KUALITAS", ADAPT)
P("LYNCH_PEG_MENARIK", 1.0, "PEG maksimum yang menarik", "PR_LYNCH_PEG", sumber="One Up on Wall Street (1989)")
P("LYNCH_PEG_MAHAL", 2.0, "PEG minimum yang dianggap mahal", "PR_LYNCH_PEG", sumber="One Up on Wall Street (1989)")
P("ONEIL_EPS_MIN", 25.0, "pertumbuhan EPS minimum (%) CAN SLIM", "PR_ONEIL_CANSLIM", sumber="How to Make Money in Stocks")
P("ONEIL_VOL_MIN", 1.4, "volume breakout minimum (× rata-rata; 40% di atas normal)", "PR_ONEIL_CANSLIM", sumber="How to Make Money in Stocks")
P("ONEIL_CUTLOSS", 8.0, "batas cut loss (% dari harga beli)", "PR_ONEIL_CUTLOSS", sumber="How to Make Money in Stocks (7-8%)")
P("MIN_JARAK_HIGH", -25.0, "jarak maksimum di bawah tertinggi 52 minggu (%)", "PR_MINERVINI_TREND", sumber="Trade Like a Stock Market Wizard")
P("MIN_JARAK_LOW", 30.0, "jarak minimum di atas terendah 52 minggu (%)", "PR_MINERVINI_TREND", sumber="Trade Like a Stock Market Wizard")
# Andy Senjaya, Hartanto, Ellen May, Timothy, Lukas
P("ANDY_VOL_KONFIRMASI", 1.5, "volume konfirmasi breakout (× rata-rata)", "PR_ANDY_TEKNIKAL", ADAPT)
P("ANDY_VOL_LEMAH", 1.0, "volume di bawah ini = breakout tanpa tenaga", "PR_ANDY_TEKNIKAL", ADAPT)
P("ELLEN_BLUECHIP_MCAP", 100.0, "kapitalisasi pasar minimum blue chip (Rp triliun)", "PR_ELLEN_BLUECHIP", ADAPT)
P("ELLEN_TURUN", -10.0, "penurunan harga 20 hari (%) yang memicu godaan panic sell", "PR_ELLEN_BLUECHIP", ADAPT)
P("ELLEN_START_SMALL", 0.5, "porsi ukuran posisi untuk pemula (× ukuran maksimum)", "PR_ELLEN_RISIKO", ADAPT, "Five golden rules: start small")
P("TIM_MOS_MIN", 30.0, "margin of safety minimum (% upside ke nilai wajar)", "PR_TIMOTHY_MOS", ADAPT)
P("LUKAS_DPR_MAKS", 80.0, "payout ratio maksimum agar dividen berkelanjutan (%)", "PR_LUKAS_DIVIDEN", ADAPT)
# Astronacci
P("FIB_382", 0.382, "rasio retracement Fibonacci 38,2%", "PR_GEMA_ASTRONACCI", "Konstanta Fibonacci")
P("FIB_500", 0.5, "rasio retracement 50%", "PR_GEMA_ASTRONACCI", "Konstanta Fibonacci")
P("FIB_618", 0.618, "rasio retracement Fibonacci 61,8% (golden ratio)", "PR_GEMA_ASTRONACCI", "Konstanta Fibonacci")
P("AST_TOL_HARGA", 3.0, "toleransi jarak ke level Fibonacci (%)", "PR_GEMA_ASTRONACCI", ADAPT)
P("AST_TOL_HARI", 3.0, "toleransi hari terhadap tanggal pembalikan Astronacci", "PR_GEMA_ASTRONACCI", ADAPT)
# Geopolitik & sentimen
P("CI_GPR_TINGGI", 130.0, "GPR global dianggap tinggi (rata-rata 1985-2019 = 100)", "PR_CI_GPR", ADAPT, "https://www.matteoiacoviello.com/gpr.htm")
P("CI_GPR_EKSTREM", 200.0, "GPR global ekstrem (setara perang terbuka)", "PR_CI_GPR", ADAPT)
P("CI_GPR_ANCAMAN", 150.0, "subindeks GPR Threats dianggap tinggi", "PR_CI_GPR", ADAPT)
P("ACLED_LONJAKAN", 1.5, "kelipatan kejadian 30 hari vs rata-rata = eskalasi", "PR_ACLED_KONFLIK", ADAPT)
P("ACLED_REDA", 0.5, "kelipatan kejadian 30 hari vs rata-rata = mereda", "PR_ACLED_KONFLIK", ADAPT)
P("WHALEY_VIX_TAKUT", 30.0, "VIX di atas nilai ini = pasar global ketakutan", "PR_WHALEY_VIX", sumber="Whaley (2000), The Investor Fear Gauge")
P("MURPHY_EM_TURUN", -5.0, "penurunan MSCI EM 1 bulan (%) yang menandai arus keluar dari emerging market", "PR_MURPHY_INTERMARKET", ADAPT)
P("MURPHY_DXY_KUAT", 105.0, "indeks dolar AS di atas nilai ini = dolar kuat", "PR_MURPHY_INTERMARKET", ADAPT)
P("MURPHY_TEMBAGA_TURUN", -8.0, "penurunan harga tembaga 1 bulan (%) = sinyal perlambatan industri", "PR_MURPHY_INTERMARKET", ADAPT)
P("MURPHY_NASDAQ_TURUN", -8.0, "penurunan NASDAQ 1 bulan (%) = risk-off saham teknologi global", "PR_MURPHY_INTERMARKET", ADAPT)
P("TETLOCK_PESIMIS", 60.0, "porsi berita negatif 30 hari (%) = pesimisme media tinggi", "PR_TETLOCK_MEDIA", ADAPT)
# Bobot horizon rekomendasi
for k, v, d, pr in [
    ("W_S_TEK", 1.0, "bobot teknikal — rekomendasi SEKARANG", "PR_ANDY_TEKNIKAL"),
    ("W_S_BDR", 1.0, "bobot bandarmology — rekomendasi SEKARANG", "PR_FILBERT_BROKER"),
    ("W_S_SEN", 1.0, "bobot sentimen berita — rekomendasi SEKARANG", "PR_HESTONSINHA_DECAY"),
    ("W_S_LIK", 0.5, "bobot likuiditas — rekomendasi SEKARANG", "PR_ALBERTG_MARKETFLOW"),
    ("W_S_RISK", 1.0, "bobot penalti risiko — rekomendasi SEKARANG", "PR_ELLEN_RISIKO"),
    ("W_B_FUN", 0.5, "bobot fundamental — rekomendasi BULANAN", "PR_ONEIL_CANSLIM"),
    ("W_B_TEK", 0.8, "bobot teknikal — rekomendasi BULANAN", "PR_MINERVINI_TREND"),
    ("W_B_BDR", 0.8, "bobot bandarmology — rekomendasi BULANAN", "PR_WYCKOFF_FASE"),
    ("W_B_SEN", 0.5, "bobot sentimen — rekomendasi BULANAN", "PR_HESTONSINHA_DECAY"),
    ("W_B_SEK", 1.0, "bobot outlook sektor — rekomendasi BULANAN", "PR_STOVALL_ROTASI"),
    ("W_B_RISK", 1.0, "bobot penalti risiko — rekomendasi BULANAN", "PR_ONEIL_CUTLOSS"),
    ("W_B_CAN", 2.0, "bobot poin CAN SLIM — rekomendasi BULANAN", "PR_ONEIL_CANSLIM"),
    ("W_T_FUN", 1.0, "bobot fundamental — rekomendasi TAHUNAN", "PR_BUFFETT_KUALITAS"),
    ("W_T_VAL", 1.0, "bobot valuasi — rekomendasi TAHUNAN", "PR_LKH_VALUASI"),
    ("W_T_SEK", 1.0, "bobot outlook sektor — rekomendasi TAHUNAN", "PR_TIMOTHY_INDUSTRI"),
    ("W_T_RISK", 1.5, "bobot penalti risiko — rekomendasi TAHUNAN", "PR_ALTMAN_Z"),
    ("W_T_DIV", 2.0, "bobot dividen mengalahkan SBN — rekomendasi TAHUNAN", "PR_LUKAS_DIVIDEN"),
    ("W_T_PKR", 1.0, "bobot poin pakar nilai (LKH + Graham + Lynch) — rekomendasi TAHUNAN", "PR_LKH_VALUASI"),
]:
    P(k, v, d, pr, ADAPT)
P("KON_FUND_MIN", 7, "skor fundamental minimum agar tekanan media dianggap peluang kontrarian", ["PR_BUFFETT_KONTRARIAN", "PR_TETLOCK_MEDIA"], ADAPT)
P("KON_VAL_MIN", 2, "skor valuasi minimum (murah) agar tekanan media dianggap peluang kontrarian", ["PR_BUFFETT_KONTRARIAN", "PR_TETLOCK_MEDIA"], ADAPT)
P("W_S_KON", 2.0, "bobot poin kontrarian saat media pesimis — rekomendasi SEKARANG", "PR_TETLOCK_MEDIA", ADAPT)
P("W_T_KON", 2.0, "bobot poin kontrarian saat media pesimis — rekomendasi TAHUNAN", "PR_BUFFETT_KONTRARIAN", ADAPT)
P("AMBANG_SEKARANG", 9.0, "skor minimum masuk daftar rekomendasi SEKARANG (maks ±15)", "PR_ANDY_TEKNIKAL", ADAPT)
P("AMBANG_BULANAN", 12.0, "skor minimum masuk daftar rekomendasi BULANAN (maks ±21)", "PR_ONEIL_CANSLIM", ADAPT)
P("AMBANG_TAHUNAN", 12.0, "skor minimum masuk daftar rekomendasi TAHUNAN (maks ±22)", "PR_LKH_VALUASI", ADAPT)

# ------------------------------------------------------------------ ATRIBUSI ATURAN BARU
KP.ATRIBUSI.extend([
    ("R-LKH-07", ["PR_LKH_BANK"]), ("R-LKH-03", ["PR_LKH_TATAKELOLA", "PR_BENEISH_M", "PR_BEI_FREEFLOAT"]),
    ("R-LKH-04", ["PR_LKH_LABA"]), ("R-LKH-06", ["PR_LKH_KRISIS"]), ("R-LKH", ["PR_LKH_VALUASI"]),
    ("R-GRA", ["PR_GRAHAM_DEFENSIF"]), ("R-LYN", ["PR_LYNCH_PEG"]),
    ("R-BUF-03", ["PR_BUFFETT_KONTRARIAN"]), ("R-BUF-04", ["PR_BUFFETT_KONTRARIAN", "PR_TETLOCK_MEDIA"]), ("R-BUF", ["PR_BUFFETT_KUALITAS"]),
    ("R-ONL-04", ["PR_ONEIL_CUTLOSS"]), ("R-ONL", ["PR_ONEIL_CANSLIM"]),
    ("R-MIN-03", ["PR_MINERVINI_TREND", "PR_LKH_VALUASI"]), ("R-MIN", ["PR_MINERVINI_TREND"]),
    ("R-AND", ["PR_ANDY_TEKNIKAL"]), ("R-HRT", ["PR_HARTANTO_BANDARTEKNIKAL"]),
    ("R-ELM-02", ["PR_ELLEN_RISIKO"]), ("R-ELM", ["PR_ELLEN_BLUECHIP"]),
    ("R-TIM", ["PR_TIMOTHY_MOS"]), ("R-LUK", ["PR_LUKAS_DIVIDEN"]),
    ("R-AST-06", ["PR_GEMA_4DIMENSI"]), ("R-AST", ["PR_GEMA_ASTRONACCI"]),
    ("R-GPR", ["PR_CI_GPR"]), ("R-GLB-01", ["PR_WHALEY_VIX"]), ("R-GLB", ["PR_MURPHY_INTERMARKET"]), ("R-ACL", ["PR_ACLED_KONFLIK"]), ("R-TET", ["PR_TETLOCK_MEDIA"]),
    ("R-HOR-K", ["PR_TETLOCK_MEDIA", "PR_BUFFETT_KONTRARIAN"]),
    ("R-HOR-S", ["PR_ANDY_TEKNIKAL", "PR_FILBERT_BROKER", "PR_ELLEN_RISIKO"]),
    ("R-HOR-B", ["PR_ONEIL_CANSLIM", "PR_MINERVINI_TREND"]),
    ("R-HOR-T", ["PR_LKH_VALUASI", "PR_BUFFETT_KUALITAS", "PR_LUKAS_DIVIDEN"]),
    ("R-HOR-00", ["PR_LKH_VALUASI", "PR_GRAHAM_DEFENSIF", "PR_LYNCH_PEG"]),
])
KP._ATR[:] = sorted(KP.ATRIBUSI, key=lambda x: -len(x[0]))


def add_pakar(R):
    E = "Emiten(?e), "
    # ============================================================ LO KHENG HONG
    R("R-LKH-01", "Pakar: Lo Kheng Hong", "Mercy harga Bajaj: laba positif, PER ≤ batas LKH, PBV ≤ batas LKH",
      E + "per(?e, ?p), greaterThan(?p, {NOL}), lessThanOrEqual(?p, {LKH_PER_MAKS}), pbv(?e, ?b), lessThanOrEqual(?b, {LKH_PBV_MAKS}) -> MercyHargaBajajLKH(?e)")
    R("R-LKH-02", "Pakar: Lo Kheng Hong", "Perusahaan sangat bagus boleh 'lewat sedikit' dari batas PER/PBV",
      "FundamentalKuat(?e), per(?e, ?p), greaterThan(?p, {NOL}), multiply(?bp, {LKH_PER_MAKS}, {LKH_TOLERANSI}), lessThanOrEqual(?p, ?bp), "
      "pbv(?e, ?b), multiply(?bb, {LKH_PBV_MAKS}, {LKH_TOLERANSI}), lessThanOrEqual(?b, ?bb) -> MercyHargaBajajLKH(?e)")
    R("R-LKH-03", "Pakar: Lo Kheng Hong", "Tata kelola nomor satu: tanpa indikasi manipulasi laba & free float memenuhi ketentuan",
      E + "beneishM(?e, ?m), lessThanOrEqual(?m, {BENEISH_AMBANG}), freeFloatPersen(?e, ?f), greaterThanOrEqual(?f, {BEI_FREEFLOAT_MIN}) -> TataKelolaBaikLKH(?e)")
    R("R-LKH-04", "Pakar: Lo Kheng Hong", "Laba besar: laba bersih (kapitalisasi ÷ PER) ≥ batas",
      E + "per(?e, ?p), greaterThan(?p, {NOL}), kapitalisasiPasarT(?e, ?c), divide(?l, ?c, ?p), greaterThanOrEqual(?l, {LKH_LABA_MIN}) -> labaBersihEstimasiT(?e, ?l), LabaBesarLKH(?e)")
    R("R-LKH-05", "Pakar: Lo Kheng Hong", "Kandidat value LKH: murah + tata kelola baik + laba besar",
      "MercyHargaBajajLKH(?e), TataKelolaBaikLKH(?e), LabaBesarLKH(?e) -> KandidatValueLKH(?e)")
    R("R-LKH-06", "Pakar: Lo Kheng Hong", "Krisis adalah berkah: kandidat value LKH saat skor stres pasar ≥ batas regime krisis (parameter yang sama dengan R-REG)",
      "KandidatValueLKH(?e), KondisiPasarAktif(?k), skorStresPasar(?k, ?s), greaterThanOrEqual(?s, {R_REG_BATAS3}) -> PeluangKrisisLKH(?e)")
    R("R-LKH-07", "Pakar: Lo Kheng Hong", "Bank incaran LKH: bank berlaba dengan PBV di bawah batas",
      "EmitenPerbankan(?e), per(?e, ?p), greaterThan(?p, {NOL}), pbv(?e, ?b), lessThan(?b, {LKH_PBV_BANK}) -> BankMurahLKH(?e)")
    R("R-LKH-08a", "Pakar: Lo Kheng Hong", "Poin LKH = 1 bila PER & PBV memenuhi rumus 9 × 1",
      E + "per(?e, ?p), greaterThan(?p, {NOL}), lessThanOrEqual(?p, {LKH_PER_MAKS}), pbv(?e, ?b), lessThanOrEqual(?b, {LKH_PBV_MAKS}) -> poinLKH(?e, {SATU})")
    R("R-LKH-08b", "Pakar: Lo Kheng Hong", "Poin LKH = 0 bila PER > batas", E + "per(?e, ?p), greaterThan(?p, {LKH_PER_MAKS}) -> poinLKH(?e, {NOLPOIN})")
    R("R-LKH-08c", "Pakar: Lo Kheng Hong", "Poin LKH = 0 bila PBV > batas", E + "pbv(?e, ?b), greaterThan(?b, {LKH_PBV_MAKS}) -> poinLKH(?e, {NOLPOIN})")
    R("R-LKH-08d", "Pakar: Lo Kheng Hong", "Poin LKH = 0 bila merugi", E + "per(?e, ?p), lessThanOrEqual(?p, {NOL}) -> poinLKH(?e, {NOLPOIN})")

    # ============================================================ GRAHAM
    R("R-GRA-01", "Pakar: Benjamin Graham", "PER × PBV", E + "per(?e, ?p), greaterThan(?p, {NOL}), pbv(?e, ?b), multiply(?x, ?p, ?b) -> perKaliPBV(?e, ?x)")
    R("R-GRA-02", "Pakar: Benjamin Graham", "Lolos Graham number: PER × PBV ≤ batas → poin 1",
      E + "perKaliPBV(?e, ?x), lessThanOrEqual(?x, {GRAHAM_PERxPBV}) -> LolosGrahamNumber(?e), poinGraham(?e, {SATU})")
    R("R-GRA-03", "Pakar: Benjamin Graham", "PER × PBV > batas → poin 0", E + "perKaliPBV(?e, ?x), greaterThan(?x, {GRAHAM_PERxPBV}) -> poinGraham(?e, {NOLPOIN})")
    R("R-GRA-04", "Pakar: Benjamin Graham", "Merugi → poin 0", E + "per(?e, ?p), lessThanOrEqual(?p, {NOL}) -> poinGraham(?e, {NOLPOIN})")

    # ============================================================ PETER LYNCH
    R("R-LYN-01", "Pakar: Peter Lynch", "PEG = PER ÷ pertumbuhan EPS (%)",
      E + "per(?e, ?p), greaterThan(?p, {NOL}), pertumbuhanEPS(?e, ?g), greaterThan(?g, {NOL}), divide(?r, ?p, ?g) -> pegRatio(?e, ?r)")
    R("R-LYN-02", "Pakar: Peter Lynch", "PEG ≤ batas menarik → poin 1", E + "pegRatio(?e, ?r), lessThanOrEqual(?r, {LYNCH_PEG_MENARIK}) -> PEGMenarik(?e), poinLynch(?e, {SATU})")
    R("R-LYN-03", "Pakar: Peter Lynch", "PEG > batas menarik → poin 0", E + "pegRatio(?e, ?r), greaterThan(?r, {LYNCH_PEG_MENARIK}) -> poinLynch(?e, {NOLPOIN})")
    R("R-LYN-04", "Pakar: Peter Lynch", "PEG ≥ batas mahal", E + "pegRatio(?e, ?r), greaterThanOrEqual(?r, {LYNCH_PEG_MAHAL}) -> PEGMahal(?e)")
    R("R-LYN-05", "Pakar: Peter Lynch", "Laba tidak tumbuh → poin 0", E + "pertumbuhanEPS(?e, ?g), lessThanOrEqual(?g, {NOL}) -> poinLynch(?e, {NOLPOIN})")
    R("R-LYN-06", "Pakar: Peter Lynch", "Merugi → poin 0", E + "per(?e, ?p), lessThanOrEqual(?p, {NOL}) -> poinLynch(?e, {NOLPOIN})")
    R("R-LYN-07", "Pakar: Peter Lynch", "BEDA DARI UMUM: mahal menurut PER band, tetapi wajar menurut pertumbuhan (PEG)",
      "Overvalued(?e), PEGMenarik(?e) -> PertumbuhanWajarLynch(?e)")

    # ============================================================ WARREN BUFFETT
    R("R-BUF-01", "Pakar: Warren Buffett", "Bisnis berkualitas (non-bank): ROE tinggi, utang kecil, margin tinggi",
      "EmitenNonKeuangan(?e), roe(?e, ?r), greaterThanOrEqual(?r, {BUF_ROE_MIN}), der(?e, ?d), lessThanOrEqual(?d, {BUF_DER_MAKS}), npm(?e, ?n), greaterThanOrEqual(?n, {BUF_NPM_MIN}) -> BisnisBerkualitasBuffett(?e)")
    R("R-BUF-02", "Pakar: Warren Buffett", "Bank berkualitas: ROE tinggi & kredit macet rendah",
      "EmitenPerbankan(?e), roe(?e, ?r), greaterThanOrEqual(?r, {BUF_ROE_MIN}), npl(?e, ?n), lessThanOrEqual(?n, {BUF_NPL_MAKS}) -> BisnisBerkualitasBuffett(?e)")
    R("R-BUF-03", "Pakar: Warren Buffett", "Greedy when others are fearful: bisnis berkualitas yang diberitakan negatif",
      "BisnisBerkualitasBuffett(?e), SentimenNegatif(?e) -> PeluangKontrarianBuffett(?e)")
    R("R-BUF-04", "Pakar: Warren Buffett", "Greedy when others are fearful: bisnis berkualitas & murah saat pesimisme media pasar tinggi",
      "BisnisBerkualitasBuffett(?e), Undervalued(?e), TekananPesimismeMedia(?k) -> PeluangKontrarianBuffett(?e)")

    # ============================================================ WILLIAM O'NEIL
    R("R-ONL-01", "Pakar: William O'Neil", "Poin CAN SLIM = 1 bila pertumbuhan EPS ≥ batas", E + "pertumbuhanEPS(?e, ?g), greaterThanOrEqual(?g, {ONEIL_EPS_MIN}) -> poinCANSLIM(?e, {SATU})")
    R("R-ONL-02", "Pakar: William O'Neil", "Poin CAN SLIM = 0 bila pertumbuhan EPS < batas", E + "pertumbuhanEPS(?e, ?g), lessThan(?g, {ONEIL_EPS_MIN}) -> poinCANSLIM(?e, {NOLPOIN})")
    R("R-ONL-03", "Pakar: William O'Neil", "Kandidat CAN SLIM: EPS tumbuh tinggi + volume breakout + tren naik + mengungguli pasar",
      E + "pertumbuhanEPS(?e, ?g), greaterThanOrEqual(?g, {ONEIL_EPS_MIN}), rasioVolume(?e, ?v), greaterThanOrEqual(?v, {ONEIL_VOL_MIN}), TrenNaik(?e), OutperformPasar(?e) -> KandidatCANSLIM(?e)")
    R("R-ONL-04", "Pakar: William O'Neil", "Batas cut loss O'Neil = harga × (1 − batas %)",
      E + "hargaPenutupan(?e, ?h), subtract(?q, {SERATUS}, {ONEIL_CUTLOSS}), multiply(?x, ?h, ?q), divide(?c, ?x, {SERATUS}) -> hargaCutLossONeil(?e, ?c)")

    # ============================================================ MARK MINERVINI
    R("R-MIN-01", "Pakar: Mark Minervini", "Trend template: tren naik + dekat puncak 52 minggu + jauh dari dasar 52 minggu",
      "TrenNaik(?e), jarakHigh52wPersen(?e, ?h), greaterThanOrEqual(?h, {MIN_JARAK_HIGH}), jarakLow52wPersen(?e, ?l), greaterThanOrEqual(?l, {MIN_JARAK_LOW}) -> TrendTemplateMinervini(?e)")
    R("R-MIN-02", "Pakar: Mark Minervini", "Fallen angel: harga jauh di bawah puncak 52 minggu → dihindari trader momentum",
      E + "jarakHigh52wPersen(?e, ?h), lessThan(?h, {MIN_JARAK_HIGH}) -> FallenAngelMinervini(?e)")
    R("R-MIN-03", "Pakar: Minervini vs Lo Kheng Hong", "KONFLIK ANTAR-PAKAR: murah bagi value investor, berbahaya bagi momentum trader",
      "FallenAngelMinervini(?e), KandidatValueLKH(?e) -> KonflikAntarPakar(?e)")

    # ============================================================ ANDY SENJAYA & WILLIAM HARTANTO (pola berbahaya)
    R("R-AND-01", "Pakar: Andy Senjaya", "Breakout valid: pola bullish + volume konfirmasi + tren naik",
      "terdeteksiPola(?e, ?p), PolaBullish(?p), rasioVolume(?e, ?v), greaterThanOrEqual(?v, {ANDY_VOL_KONFIRMASI}), TrenNaik(?e) -> BreakoutValidAndy(?e)")
    R("R-AND-02", "Pakar: Andy Senjaya", "POLA BERBAHAYA: pola bullish tanpa volume = false breakout",
      "terdeteksiPola(?e, ?p), PolaBullish(?p), rasioVolume(?e, ?v), lessThan(?v, {ANDY_VOL_LEMAH}) -> FalseBreakoutBahaya(?e)")
    R("R-HRT-01", "Pakar: William Hartanto", "POLA BERBAHAYA: pola bullish saat bandar distribusi = bull trap", "terdeteksiPola(?e, ?p), PolaBullish(?p), DistribusiBandar(?e) -> BullTrapBahaya(?e)")
    R("R-HRT-02", "Pakar: William Hartanto", "BEDA DARI UMUM: pola bearish saat bandar akumulasi = bear trap (peluang)", "terdeteksiPola(?e, ?p), PolaBearish(?p), AkumulasiBandar(?e) -> BearTrapPeluang(?e)")
    R("R-HRT-03", "Pakar: William Hartanto", "Bull trap → hindari", "BullTrapBahaya(?e) -> SinyalHindari(?e)")

    # ============================================================ ELLEN MAY, TIMOTHY RONALD, LUKAS SETIA ATMAJA
    R("R-ELM-01", "Pakar: Ellen May", "Jangan panic sell: blue chip berfundamental kuat yang sedang turun",
      "FundamentalKuat(?e), kapitalisasiPasarT(?e, ?c), greaterThanOrEqual(?c, {ELLEN_BLUECHIP_MCAP}), perubahanHarga20HariPersen(?e, ?d), lessThanOrEqual(?d, {ELLEN_TURUN}) -> JanganPanicSellEllenMay(?e)")
    R("R-ELM-02", "Pakar: Ellen May", "Start small: ukuran posisi pemula = ukuran maksimum × porsi pemula",
      E + "ukuranPosisiMaksPersen(?e, ?u), multiply(?x, ?u, {ELLEN_START_SMALL}) -> ukuranPosisiPemulaPersen(?e, ?x)")
    R("R-TIM-01", "Pakar: Timothy Ronald", "Margin of safety: fundamental kuat dengan upside ke nilai wajar ≥ batas",
      "FundamentalKuat(?e), potensiUpsidePersen(?e, ?u), greaterThanOrEqual(?u, {TIM_MOS_MIN}) -> MarginOfSafetyTimothy(?e)")
    R("R-LUK-01", "Pakar: Lukas Setia Atmaja", "Dividen mengalahkan SBN & berkelanjutan → poin 1",
      E + "dividendYield(?e, ?y), KondisiPasarAktif(?k), yieldSBN10Y(?k, ?s), greaterThanOrEqual(?y, ?s), dpr(?e, ?d), lessThanOrEqual(?d, {LUKAS_DPR_MAKS}) -> DividenMengalahkanSBN(?e), poinDividenLukas(?e, {SATU})")
    R("R-LUK-02", "Pakar: Lukas Setia Atmaja", "Dividen di bawah yield SBN → poin 0",
      E + "dividendYield(?e, ?y), KondisiPasarAktif(?k), yieldSBN10Y(?k, ?s), lessThan(?y, ?s) -> poinDividenLukas(?e, {NOLPOIN})")
    R("R-LUK-03", "Pakar: Lukas Setia Atmaja", "Payout terlalu tinggi → dividen tidak berkelanjutan, poin 0",
      E + "dpr(?e, ?d), greaterThan(?d, {LUKAS_DPR_MAKS}) -> DividenTidakBerkelanjutan(?e), poinDividenLukas(?e, {NOLPOIN})")

    # ============================================================ ASTRONACCI (Gema Goeyardi)
    for kode, rasio, prop in [("R-AST-01a", "FIB_382", "hargaFib382"), ("R-AST-01b", "FIB_500", "hargaFib500"), ("R-AST-01c", "FIB_618", "hargaFib618")]:
        R(kode, "Pakar: Gema Goeyardi (Astronacci)", f"Level retracement {rasio}: tertinggi − rasio × (tertinggi − terendah)",
          E + f"hargaSwingTinggi(?e, ?h), hargaSwingRendah(?e, ?l), subtract(?r, ?h, ?l), multiply(?x, ?r, {{{rasio}}}), subtract(?f, ?h, ?x) -> {prop}(?e, ?f)")
    R("R-AST-02", "Pakar: Gema Goeyardi (Astronacci)", "Jarak harga ke level 61,8% (%)",
      E + "hargaPenutupan(?e, ?c), hargaFib618(?e, ?f), subtract(?d, ?c, ?f), divide(?q, ?d, ?f), multiply(?p, ?q, {SERATUS}) -> jarakFib618Persen(?e, ?p)")
    R("R-AST-03", "Pakar: Gema Goeyardi (Astronacci)", "Zona harga Fibonacci beli: dekat 61,8% dan masih di atas MA200",
      E + "jarakFib618Persen(?e, ?p), subtract(?lo, {NOL}, {AST_TOL_HARGA}), greaterThanOrEqual(?p, ?lo), lessThanOrEqual(?p, {AST_TOL_HARGA}), jarakMA200Persen(?e, ?m), greaterThanOrEqual(?m, {NOL}) -> ZonaFibonacciBeli(?e)")
    R("R-AST-04", "Pakar: Gema Goeyardi (Astronacci)", "Zona waktu pembalikan: tanggal siklus Astronacci dalam toleransi hari",
      "KondisiPasarAktif(?k), hariMenujuPembalikanAstronacci(?k, ?d), subtract(?lo, {NOL}, {AST_TOL_HARI}), greaterThanOrEqual(?d, ?lo), lessThanOrEqual(?d, {AST_TOL_HARI}) -> ZonaWaktuPembalikan(?k)")
    R("R-AST-05", "Pakar: Gema Goeyardi (Astronacci)", "Sinyal Astronacci: zona harga Fibonacci bertemu zona waktu",
      "ZonaFibonacciBeli(?e), ZonaWaktuPembalikan(?k) -> SinyalReversalAstronacci(?e)")
    R("R-AST-06", "Pakar: Gema Goeyardi (4 dimensi)", "Konfluensi 4 dimensi: waktu + teknikal + fundamental + makro-sektor",
      "SinyalReversalAstronacci(?e), FundamentalKuat(?e), termasukSektor(?e, ?s), SektorBullish(?s) -> Konfluensi4DimensiGema(?e)")

    # ============================================================ GEOPOLITIK TERUKUR (GPR & ACLED) dan PESIMISME MEDIA
    R("R-GPR-01", "Pakar: Caldara & Iacoviello", "GPR global tinggi → risk-off global & permintaan safe haven emas aktif",
      "KondisiPasarAktif(?k), gprGlobal(?k, ?g), greaterThanOrEqual(?g, {CI_GPR_TINGGI}) -> RisikoGeopolitikTinggi(?k), PergerakanAktif(Mv_RiskOffGlobal), PergerakanAktif(Mv_SafeHavenEmas)")
    R("R-GPR-02", "Pakar: Caldara & Iacoviello", "GPR global ekstrem → premi risiko minyak aktif",
      "KondisiPasarAktif(?k), gprGlobal(?k, ?g), greaterThanOrEqual(?g, {CI_GPR_EKSTREM}) -> RisikoGeopolitikEkstrem(?k), PergerakanAktif(Mv_HargaMinyakNaik)")
    R("R-GPR-03", "Pakar: Caldara & Iacoviello", "Subindeks ancaman tinggi: dampak terjadi sebelum perang (threats)",
      "KondisiPasarAktif(?k), gprAncaman(?k, ?g), greaterThanOrEqual(?g, {CI_GPR_ANCAMAN}) -> AncamanGeopolitikTinggi(?k), PergerakanAktif(Mv_RiskOffGlobal)")
    R("R-GLB-01", "Pakar: Robert Whaley", "VIX tinggi = ketakutan global → risk-off global aktif",
      "KondisiPasarAktif(?k), vixLevel(?k, ?v), greaterThanOrEqual(?v, {WHALEY_VIX_TAKUT}) -> PasarGlobalTakut(?k), PergerakanAktif(Mv_RiskOffGlobal)")
    R("R-GLB-02", "Pakar: John Murphy (intermarket)", "MSCI EM turun tajam → arus dana asing keluar dari emerging market",
      "KondisiPasarAktif(?k), perubahanMSCIEM1BulanPersen(?k, ?c), lessThanOrEqual(?c, {MURPHY_EM_TURUN}) -> PergerakanAktif(Mv_AliranAsingKeluarEM)")
    R("R-GLB-03", "Pakar: John Murphy (intermarket)", "Indeks dolar AS kuat → tekanan pada rupiah & emerging market",
      "KondisiPasarAktif(?k), dxyLevel(?k, ?d), greaterThanOrEqual(?d, {MURPHY_DXY_KUAT}) -> PergerakanAktif(Mv_DolarMenguat)")
    R("R-GLB-04", "Pakar: John Murphy (intermarket)", "Harga tembaga anjlok → logam industri melemah (sinyal perlambatan)",
      "KondisiPasarAktif(?k), perubahanTembaga1BulanPersen(?k, ?c), lessThanOrEqual(?c, {MURPHY_TEMBAGA_TURUN}) -> PergerakanAktif(Mv_HargaLogamIndustriTurun)")
    R("R-GLB-05", "Pakar: John Murphy (intermarket)", "NASDAQ terkoreksi dalam → risk-off global",
      "KondisiPasarAktif(?k), perubahanNasdaq1BulanPersen(?k, ?c), lessThanOrEqual(?c, {MURPHY_NASDAQ_TURUN}) -> PergerakanAktif(Mv_RiskOffGlobal)")
    R("R-ACL-01", "Pakar: ACLED", "Eskalasi terukur: ada kejadian konflik 30 hari (> 0) dan ≥ kelipatan rata-rata → peristiwa aktif",
      "PeristiwaGeopolitik(?ev), jumlahKejadianACLED30Hari(?ev, ?n), greaterThan(?n, {NOL}), rataKejadianACLED30Hari(?ev, ?b), multiply(?t, ?b, {ACLED_LONJAKAN}), greaterThanOrEqual(?n, ?t) -> EskalasiKonflikTerukur(?ev), PeristiwaAktif(?ev)")
    R("R-ACL-02", "Pakar: ACLED", "Konflik mereda: kejadian 30 hari ≤ kelipatan rata-rata",
      "PeristiwaGeopolitik(?ev), jumlahKejadianACLED30Hari(?ev, ?n), rataKejadianACLED30Hari(?ev, ?b), multiply(?t, ?b, {ACLED_REDA}), lessThanOrEqual(?n, ?t) -> KonflikMereda(?ev)")
    R("R-TET-01", "Pakar: Paul Tetlock", "Pesimisme media pasar tinggi (porsi berita negatif 30 hari)",
      "KondisiPasarAktif(?k), pesimismeMediaPersen(?k, ?p), greaterThanOrEqual(?p, {TETLOCK_PESIMIS}) -> TekananPesimismeMedia(?k)")
    R("R-TET-02", "Pakar: Paul Tetlock", "Reversi ke fundamental: tekanan media pada emiten berkualitas & murah = peluang jangka pendek",
      "TekananPesimismeMedia(?k), FundamentalKuat(?e), Undervalued(?e) -> PeluangReversiTetlock(?e)")

    # ============================================================ REKOMENDASI 3 HORIZON
    R("R-HOR-00", "Rekomendasi Horizon", "Poin pakar nilai = poin LKH + poin Graham + poin Lynch",
      E + "poinLKH(?e, ?a), poinGraham(?e, ?b), poinLynch(?e, ?c), add(?s, ?a, ?b, ?c) -> poinPakarNilai(?e, ?s)")
    # Poin kontrarian (Tetlock + Buffett): input sentimen pasar ikut menggerakkan peringkat rekomendasi
    R("R-HOR-K0a", "Rekomendasi Horizon", "Poin pasar pesimis = 1 bila porsi berita negatif ≥ batas Tetlock",
      "KondisiPasarAktif(?k), pesimismeMediaPersen(?k, ?p), greaterThanOrEqual(?p, {TETLOCK_PESIMIS}) -> poinPasarPesimis(?k, {SATU})")
    R("R-HOR-K0b", "Rekomendasi Horizon", "Poin pasar pesimis = 0 bila di bawah batas",
      "KondisiPasarAktif(?k), pesimismeMediaPersen(?k, ?p), lessThan(?p, {TETLOCK_PESIMIS}) -> poinPasarPesimis(?k, {NOLPOIN})")
    R("R-HOR-K1", "Rekomendasi Horizon", "Poin kontrarian emiten = poin pasar pesimis bila fundamental kuat & murah",
      E + "skorFundamental(?e, ?f), greaterThanOrEqual(?f, {KON_FUND_MIN}), skorValuasi(?e, ?v), greaterThanOrEqual(?v, {KON_VAL_MIN}), KondisiPasarAktif(?k), poinPasarPesimis(?k, ?x) -> poinKontrarian(?e, ?x)")
    R("R-HOR-K2", "Rekomendasi Horizon", "Poin kontrarian = 0 bila fundamental di bawah batas", E + "skorFundamental(?e, ?f), lessThan(?f, {KON_FUND_MIN}) -> poinKontrarian(?e, {NOLPOIN})")
    R("R-HOR-K3", "Rekomendasi Horizon", "Poin kontrarian = 0 bila valuasi di bawah batas", E + "skorValuasi(?e, ?v), lessThan(?v, {KON_VAL_MIN}) -> poinKontrarian(?e, {NOLPOIN})")
    R("R-HOR-S1", "Rekomendasi Horizon", "Skor SEKARANG = Σ bobot × (teknikal, bandar, sentimen, likuiditas, risiko, kontrarian)",
      E + "skorTeknikal(?e, ?a), skorBandar(?e, ?b), skorSentimen(?e, ?c), poinLikuiditas(?e, ?d), penaltiRisiko(?e, ?f), poinKontrarian(?e, ?g), "
      "multiply(?x1, ?a, {W_S_TEK}), multiply(?x2, ?b, {W_S_BDR}), multiply(?x3, ?c, {W_S_SEN}), multiply(?x4, ?d, {W_S_LIK}), multiply(?x5, ?f, {W_S_RISK}), multiply(?x6, ?g, {W_S_KON}), "
      "add(?s, ?x1, ?x2, ?x3, ?x4, ?x5, ?x6) -> skorHorizonSekarang(?e, ?s)")
    R("R-HOR-S2", "Rekomendasi Horizon", "Masuk rekomendasi SEKARANG bila skor ≥ ambang",
      E + "skorHorizonSekarang(?e, ?s), greaterThanOrEqual(?s, {AMBANG_SEKARANG}) -> RekomendasiSekarang(?e)")
    R("R-HOR-B1", "Rekomendasi Horizon", "Skor BULANAN = Σ bobot × (fundamental, teknikal, bandar, sentimen, sektor EV, risiko, CAN SLIM)",
      E + "skorFundamental(?e, ?a), skorTeknikal(?e, ?b), skorBandar(?e, ?c), skorSentimen(?e, ?d), skorKontribusiSektorEV(?e, ?f), penaltiRisiko(?e, ?g), poinCANSLIM(?e, ?h), "
      "multiply(?x1, ?a, {W_B_FUN}), multiply(?x2, ?b, {W_B_TEK}), multiply(?x3, ?c, {W_B_BDR}), multiply(?x4, ?d, {W_B_SEN}), multiply(?x5, ?f, {W_B_SEK}), multiply(?x6, ?g, {W_B_RISK}), multiply(?x7, ?h, {W_B_CAN}), "
      "add(?s, ?x1, ?x2, ?x3, ?x4, ?x5, ?x6, ?x7) -> skorHorizonBulanan(?e, ?s)")
    R("R-HOR-B2", "Rekomendasi Horizon", "Masuk rekomendasi BULANAN bila skor ≥ ambang",
      E + "skorHorizonBulanan(?e, ?s), greaterThanOrEqual(?s, {AMBANG_BULANAN}) -> RekomendasiBulanan(?e)")
    R("R-HOR-T1", "Rekomendasi Horizon", "Skor TAHUNAN = Σ bobot × (fundamental, valuasi, sektor EV, risiko, dividen, poin pakar nilai)",
      E + "skorFundamental(?e, ?a), skorValuasi(?e, ?b), skorKontribusiSektorEV(?e, ?c), penaltiRisiko(?e, ?d), poinDividenLukas(?e, ?f), poinPakarNilai(?e, ?g), poinKontrarian(?e, ?h), "
      "multiply(?x1, ?a, {W_T_FUN}), multiply(?x2, ?b, {W_T_VAL}), multiply(?x3, ?c, {W_T_SEK}), multiply(?x4, ?d, {W_T_RISK}), multiply(?x5, ?f, {W_T_DIV}), multiply(?x6, ?g, {W_T_PKR}), multiply(?x7, ?h, {W_T_KON}), "
      "add(?s, ?x1, ?x2, ?x3, ?x4, ?x5, ?x6, ?x7) -> skorHorizonTahunan(?e, ?s)")
    R("R-HOR-T2", "Rekomendasi Horizon", "Masuk rekomendasi TAHUNAN bila skor ≥ ambang",
      E + "skorHorizonTahunan(?e, ?s), greaterThanOrEqual(?s, {AMBANG_TAHUNAN}) -> RekomendasiTahunan(?e)")


# ------------------------------------------------------------------ DEKLARASI ONTOLOGI UNTUK ATURAN PAKAR
TAXONOMY_PAKAR = """
SumberPengetahuanPakar | Thing | Sumber Pengetahuan Pakar | Pakar, prinsip, dan parameter yang menjadi dasar setiap aturan SWRL.
Pakar | SumberPengetahuanPakar | Pakar | Orang/lembaga yang pengetahuannya dimodelkan.
PrinsipPakar | SumberPengetahuanPakar | Prinsip Pakar | Satu kaidah keputusan dari seorang pakar beserta sumbernya.
PrinsipKeahlianPakar | PrinsipPakar | Prinsip Keahlian Pakar (expert knowledge) | Kaidah dari pengalaman/riset pakar; bisa berbeda dari pengetahuan umum.
PrinsipTeknikalBaku | PrinsipPakar | Prinsip Teknikal Baku | Definisi indikator teknikal standar.
PrinsipRegulasi | PrinsipPakar | Prinsip Regulasi | Ketentuan resmi OJK/BEI.
PrinsipSistem | PrinsipPakar | Prinsip Sistem | Aturan teknis sistem (kualitas data, status aktif).
ParameterPakar | SumberPengetahuanPakar | Parameter Pakar (input) | Angka ambang/poin/bobot yang dibaca aturan SWRL. Diubah lewat data/parameter_pakar.csv atau SPARQL Update.
InputAwal | Thing | Input Awal | Kelompok input yang menggerakkan penalaran; perubahan nilainya mengubah kesimpulan.
InputFundamental | InputAwal | Input Fundamental | Laporan keuangan per kuartal (batch).
InputTeknikal | InputAwal | Input Teknikal | Harga, volume, indikator (stream harian/real-time).
InputSentimen | InputAwal | Input Sentimen | Berita hasil scraping beserta skor sentimennya (stream).
InputGeopolitik | InputAwal | Input Geopolitik | Indeks GPR, data konflik ACLED, peristiwa (stream).
InputMakro | InputAwal | Input Makro & Pasar | Suku bunga, kurs, komoditas, indeks global (stream).
MercyHargaBajajLKH | InferensiEmiten | Mercy Harga Bajaj (LKH) | (Inferensi) laba positif, PER ≤ 9x, PBV ≤ 1x (atau sedikit lewat bila sangat bagus).
TataKelolaBaikLKH | InferensiEmiten | Tata Kelola Baik (LKH) | (Inferensi) tanpa indikasi manipulasi laba & free float memenuhi ketentuan.
LabaBesarLKH | InferensiEmiten | Laba Besar (LKH) | (Inferensi) laba bersih ≥ batas.
KandidatValueLKH | InferensiEmiten | Kandidat Value Lo Kheng Hong | (Inferensi) murah + tata kelola baik + laba besar.
PeluangKrisisLKH | InferensiEmiten | Peluang Krisis (LKH) | (Inferensi) kandidat value saat pasar krisis.
BankMurahLKH | InferensiEmiten | Bank Murah (LKH) | (Inferensi) bank berlaba dengan PBV < 1x.
LolosGrahamNumber | InferensiEmiten | Lolos Graham Number | (Inferensi) PER × PBV ≤ 22,5.
PEGMenarik | InferensiEmiten | PEG Menarik (Lynch) | (Inferensi) PEG ≤ 1.
PEGMahal | InferensiEmiten | PEG Mahal (Lynch) | (Inferensi) PEG ≥ 2.
PertumbuhanWajarLynch | InferensiEmiten | Pertumbuhan Wajar (Lynch) | (Inferensi) mahal menurut PER band tetapi wajar menurut PEG.
BisnisBerkualitasBuffett | InferensiEmiten | Bisnis Berkualitas (Buffett) | (Inferensi) ROE tinggi, utang kecil, margin tinggi.
PeluangKontrarianBuffett | InferensiEmiten | Peluang Kontrarian (Buffett) | (Inferensi) bisnis berkualitas saat orang lain takut.
KandidatCANSLIM | InferensiEmiten | Kandidat CAN SLIM (O'Neil) | (Inferensi) EPS tumbuh tinggi + breakout bervolume + kuat relatif.
TrendTemplateMinervini | InferensiEmiten | Trend Template (Minervini) | (Inferensi) tahap 2 uptrend.
FallenAngelMinervini | InferensiEmiten | Fallen Angel (Minervini) | (Inferensi) jauh di bawah puncak 52 minggu.
KonflikAntarPakar | InferensiEmiten | Konflik Antar-Pakar | (Inferensi) pakar berbeda kesimpulan; perlu keputusan pengguna.
BreakoutValidAndy | InferensiEmiten | Breakout Valid (Andy Senjaya) | (Inferensi) pola bullish dikonfirmasi volume & tren.
FalseBreakoutBahaya | InferensiEmiten | Pola Berbahaya: False Breakout | (Inferensi) pola bullish tanpa volume.
BullTrapBahaya | InferensiEmiten | Pola Berbahaya: Bull Trap | (Inferensi) pola bullish saat bandar distribusi.
BearTrapPeluang | InferensiEmiten | Bear Trap = Peluang | (Inferensi) pola bearish saat bandar akumulasi.
JanganPanicSellEllenMay | InferensiEmiten | Jangan Panic Sell (Ellen May) | (Inferensi) blue chip kuat yang sedang turun.
MarginOfSafetyTimothy | InferensiEmiten | Margin of Safety (Timothy Ronald) | (Inferensi) fundamental kuat dengan upside ≥ batas.
DividenMengalahkanSBN | InferensiEmiten | Dividen Mengalahkan SBN (Lukas) | (Inferensi) yield dividen ≥ yield SBN & payout berkelanjutan.
DividenTidakBerkelanjutan | InferensiEmiten | Dividen Tidak Berkelanjutan | (Inferensi) payout ratio terlalu tinggi.
ZonaFibonacciBeli | InferensiEmiten | Zona Fibonacci Beli (Astronacci) | (Inferensi) dekat retracement 61,8% di atas MA200.
SinyalReversalAstronacci | InferensiEmiten | Sinyal Reversal Astronacci | (Inferensi) zona harga bertemu zona waktu.
Konfluensi4DimensiGema | InferensiEmiten | Konfluensi 4 Dimensi (Gema) | (Inferensi) waktu + teknikal + fundamental + sektor selaras.
PeluangReversiTetlock | InferensiEmiten | Peluang Reversi (Tetlock) | (Inferensi) tekanan media pada emiten berkualitas & murah.
RekomendasiHorizon | InferensiEmiten | Rekomendasi per Horizon | Daftar rekomendasi menurut jangka waktu.
RekomendasiSekarang | RekomendasiHorizon | Rekomendasi Sekarang (real-time) | (Inferensi) skor SEKARANG ≥ ambang.
RekomendasiBulanan | RekomendasiHorizon | Rekomendasi Bulanan | (Inferensi) skor BULANAN ≥ ambang.
RekomendasiTahunan | RekomendasiHorizon | Rekomendasi Tahunan | (Inferensi) skor TAHUNAN ≥ ambang.
RisikoGeopolitikTinggi | InferensiPasar | Risiko Geopolitik Tinggi (GPR) | (Inferensi) GPR global ≥ batas.
RisikoGeopolitikEkstrem | InferensiPasar | Risiko Geopolitik Ekstrem (GPR) | (Inferensi) GPR global ≥ batas ekstrem.
AncamanGeopolitikTinggi | InferensiPasar | Ancaman Geopolitik Tinggi | (Inferensi) subindeks GPR Threats ≥ batas.
ZonaWaktuPembalikan | InferensiPasar | Zona Waktu Pembalikan (Astronacci) | (Inferensi) tanggal siklus dalam toleransi.
PasarGlobalTakut | InferensiPasar | Pasar Global Takut (VIX) | (Inferensi) VIX ≥ batas Whaley.
TekananPesimismeMedia | InferensiPasar | Tekanan Pesimisme Media (Tetlock) | (Inferensi) porsi berita negatif ≥ batas.
EskalasiKonflikTerukur | KategoriInferensi | Eskalasi Konflik Terukur (ACLED) | (Inferensi) lonjakan kejadian konflik.
KonflikMereda | KategoriInferensi | Konflik Mereda (ACLED) | (Inferensi) kejadian konflik turun.
"""

DP_INPUT = [  # (nama, domain, label, kelompok input)
    ("jarakHigh52wPersen", "Emiten", "jarak harga ke tertinggi 52 minggu (%, ≤ 0)", "InputTeknikal"),
    ("jarakLow52wPersen", "Emiten", "jarak harga ke terendah 52 minggu (%, ≥ 0)", "InputTeknikal"),
    ("hargaSwingTinggi", "Emiten", "harga tertinggi swing 6 bulan (Rp)", "InputTeknikal"),
    ("hargaSwingRendah", "Emiten", "harga terendah swing 6 bulan (Rp)", "InputTeknikal"),
    ("gprGlobal", "KondisiPasar", "Geopolitical Risk Index global (Caldara-Iacoviello)", "InputGeopolitik"),
    ("gprAncaman", "KondisiPasar", "GPR subindeks Threats", "InputGeopolitik"),
    ("pesimismeMediaPersen", "KondisiPasar", "porsi berita negatif 30 hari (%)", "InputSentimen"),
    ("hariMenujuPembalikanAstronacci", "KondisiPasar", "hari menuju tanggal pembalikan Astronacci (negatif = sudah lewat)", "InputTeknikal"),
    ("vixLevel", "KondisiPasar", "VIX (indeks ketakutan pasar AS)", "InputMakro"),
    ("dxyLevel", "KondisiPasar", "indeks dolar AS (DXY)", "InputMakro"),
    ("perubahanMSCIEM1BulanPersen", "KondisiPasar", "perubahan MSCI Emerging Markets 1 bulan (%)", "InputMakro"),
    ("perubahanNasdaq1BulanPersen", "KondisiPasar", "perubahan NASDAQ 1 bulan (%)", "InputMakro"),
    ("perubahanTembaga1BulanPersen", "KondisiPasar", "perubahan harga tembaga 1 bulan (%)", "InputMakro"),
    ("jumlahKejadianACLED30Hari", "PeristiwaGeopolitik", "jumlah kejadian konflik ACLED 30 hari", "InputGeopolitik"),
    ("rataKejadianACLED30Hari", "PeristiwaGeopolitik", "rata-rata kejadian ACLED per 30 hari (12 bulan)", "InputGeopolitik"),
]
DP_INFER_FLOAT = ["labaBersihEstimasiT", "perKaliPBV", "pegRatio", "hargaCutLossONeil", "ukuranPosisiPemulaPersen",
                  "hargaFib382", "hargaFib500", "hargaFib618", "jarakFib618Persen",
                  "skorHorizonSekarang", "skorHorizonBulanan", "skorHorizonTahunan"]
DP_INFER_INT_PASAR = ["poinPasarPesimis"]
DP_INFER_INT = ["poinKontrarian", "poinLKH", "poinGraham", "poinLynch", "poinCANSLIM", "poinDividenLukas", "poinPakarNilai"]
