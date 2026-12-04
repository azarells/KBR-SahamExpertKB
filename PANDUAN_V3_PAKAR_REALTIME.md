# SahamExpertKB v3: Expert Knowledge, Data Real-Time, Dashboard Berbasis Tugas

Dokumen ini menjawab satu per satu teguran dosen pada konsultasi 29 November 2026 dan menjelaskan pipeline dari sumber data sampai rekomendasi.

---

## 0. Ringkasan: teguran dan perbaikannya

| # | Teguran dosen | Perbaikan | Bukti / file |
|---|---|---|---|
| 1 | Website "too good to be true", terlalu AI & statis, terlalu penuh UI, sulit dipahami pemula | Dashboard diganti total. Isinya **16 tugas** dalam bahasa sehari-hari ("Saham apa yang bagus dibeli hari ini?", "Saham saya turun: jual atau tahan?"). Tanpa grafik; yang tampil hanya jawaban atas tugas. | `dashboard/` |
| 2 | SWRL tidak boleh hardcode; ~90% dari expert knowledge | **0 angka di 379 aturan SWRL.** Semua angka dibaca dari 445 individu `Param_*` (input). **91,6% aturan expert knowledge**, sisanya regulasi OJK/BEI (18), teknikal baku (9), sistem (5). 37 pakar beserta sumbernya. | `data/parameter_pakar.csv`, `data/pakar.csv`, `data/prinsip_pakar.csv`, uji P01–P03 |
| 3 | Harus ada input awal (sentimen, teknikal, geopolitik, fundamental) yang mengubah hasil | Kelas `InputAwal` dengan 5 kelompok: Fundamental, Teknikal, Sentimen, Geopolitik, Makro. Setiap data property diberi anotasi `kelompokInput`. Mengubah input → kesimpulan & peringkat berubah. | uji P13, W06–W10; tugas "Simulasi" |
| 4 | Bu Dewi ingin melihat SWRL dari expert area mana yang mengambil keputusan | Setiap aturan diberi label `R-xxx [Nama Pakar]`, anotasi `dirumuskanOlehPakar`/`prinsipPakar`/`jenisPengetahuan`, dan atom `menerapkanPrinsip(?x, PR_...)` di badan aturannya. Setiap kelas kesimpulan diberi anotasi `prinsipPenentu`. | `output/PETA_ATURAN_PAKAR.md`, uji P05, tugas "Apakah saham ini layak dibeli?" |
| 5 | Jelaskan pipeline dari sumber sampai akhir, termasuk pembobotan berita sentimen & geopolitik; banyak sumber, real-time | Bagian 2–3 dokumen ini. Bobot berita berasal dari jurnal (Heston & Sinha 2016; Tetlock 2007). Geopolitik diukur dengan GPR (Caldara & Iacoviello, AER 2022) dan ACLED. | `tools/live/`, `data/bobot_sentimen.csv`, `data/kredibilitas_media.csv` |
| 6 | Dashboard dinamis: lapkeu per kuartal (batch), stream berita, geopolitik, ≥10 indeks, emas, kurs, komoditas; rekomendasi Sekarang/Bulanan/Tahunan 10 emiten | Batch: `ambil_fundamental.py`. Stream: 16 indeks, 8 komoditas, 5 kurs, yield UST, 64 saham, berita (Google News + GDELT + NewsAPI), GPR, ACLED. Diperbarui otomatis tiap 30 menit. Tiga daftar rekomendasi @10 emiten. | tugas 1–3 dashboard, uji P10–P12 |
| 8 | Kurangi visualisasi, perbanyak task | 16 tugas, 0 grafik | `dashboard/assets/app.js` |
| 9 | Sumber "acd gpra" | Kemungkinan besar maksudnya **ACLED** (Armed Conflict Location & Event Data) dan **GPR** (Geopolitical Risk Index Caldara-Iacoviello). Keduanya sudah dipakai. | `tools/live/ambil_acled.py`, `ambil_gpr.py` |
| 10 | Wawancara 1 expert untuk validasi + competency question | Kit wawancara di bagian 9: kriteria pakar, alur, 12 CQ, dan formulir 120 angka acuan. | `output/FORMULIR_VALIDASI_PAKAR.csv` |

---

## 1. Menjalankan di Mac

```bash
cd ~/Downloads/KBR-SahamExpertKB
python3 -m pip install xlrd            # wajib untuk GPR (file .xls)
python3 -m pip install yfinance        # opsional: batch laporan keuangan kuartalan
cp data/live/kunci_api.env.contoh data/live/kunci_api.env   # lalu isi ACLED_EMAIL, ACLED_PASSWORD, NEWSAPI_KEY

python3 run_all.py                     # bangun ontologi + Pellet + semua uji (offline)
./dashboard/start_demo.sh ~/Downloads/apache-jena-fuseki-6.3.0        # Fuseki + dashboard + data live tiap 30 menit
./dashboard/start_demo.sh ~/Downloads/apache-jena-fuseki-6.3.0 15     # tiap 15 menit
./dashboard/start_demo.sh ~/Downloads/apache-jena-fuseki-6.3.0 0      # tanpa data live (presentasi offline)
```

Mengambil data manual tanpa dashboard:

```bash
python3 tools/live/perbarui.py                            # pasar, gpr, berita, acled
python3 tools/live/perbarui.py --sumber fundamental       # batch laporan keuangan (setelah musim rilis kuartal)
python3 tools/live/perbarui.py --bangun                   # + bangun ulang ontologi & file Fuseki
python3 tools/live/uji_offline.py                         # uji pipeline tanpa internet
```

Cara mendapatkan API key:

- **ACLED:** daftar gratis di https://acleddata.com/register/, lalu pakai email dan password akun myACLED. Autentikasinya OAuth; token berlaku 24 jam dan diperbarui otomatis.
- **NewsAPI:** daftar di https://newsapi.org/register (opsional).

Tanpa key apa pun, harga, indeks, komoditas, kurs, GPR, Google News, dan GDELT tetap berjalan.

---

## 2. Pipeline dari sumber sampai rekomendasi

```
SUMBER                        AMBIL (tools/live/)          OLAH                                   INPUT ONTOLOGI (InputAwal)
───────────────────────────── ──────────────────────────── ────────────────────────────────────── ──────────────────────────
Yahoo Finance: 64 saham .JK   ambil_pasar.py (stream)      indikator baku: MA50/200, RSI Wilder,   InputTeknikal: hargaPenutupan, rsi14,
                                                           MACD Appel, ATR, volume, 52 minggu      jarakMA50/200, rasioVolume, atr, 52w...
                                                           PER/PBV/yield diskalakan ulang ke harga InputFundamental (ikut bergerak)
Yahoo: 16 indeks, 8 komoditas ambil_pasar.py (stream)      drawdown IHSG, perubahan 1 bulan,       InputMakro: kurs, emas, Brent, VIX,
5 kurs, yield UST 10Y                                      VIX, DXY, MSCI EM, tembaga, NASDAQ      DXY, MSCI EM, drawdown...
Laporan keuangan (Yahoo)      ambil_fundamental.py (batch  PER, PBV, ROE, DER, NPM, EPS growth,    InputFundamental
                              kuartalan)                   dividen, payout
Google News RSS, GDELT,       ambil_berita.py (stream)     petakan ke emiten/peristiwa/sektor;      InputSentimen: Berita + skorSentimen
NewsAPI                                                    kredibilitas media; nada (leksikon)     Emiten/Sektor, pesimismeMediaPersen
GPR (Federal Reserve)         ambil_gpr.py (mingguan)      rata-rata 30 hari GPR & Threats         InputGeopolitik: gprGlobal, gprAncaman
ACLED                         ambil_acled.py (harian)      kejadian 30 hari vs rata-rata 12 bulan  InputGeopolitik: jumlahKejadianACLED30Hari
Pakar (buku, jurnal, media)   data/parameter_pakar.csv     —                                       ParameterPakar: 445 Param_*

        ↓ build_ontology.py (owlready2)  →  Pellet (OWL 2 DL + 379 SWRL pakar)  →  kesimpulan + provenans pakar
        ↓ ExportInferred (OWLAPI) → /saham-pellet ;  swrl2jena → /saham (Jena rules, untuk simulasi)
        ↓ Fuseki dimuat ulang tanpa restart (Graph Store PUT)  →  dashboard berbasis tugas (SPARQL)
```

| Sumber | Jenis | Frekuensi | Key | File keluaran |
|---|---|---|---|---|
| Harga 64 saham BEI | stream | tiap siklus (default 30 menit; Yahoo tertunda ±15 menit) | – | `data/live/emiten_live.csv` |
| 16 indeks global (IHSG, LQ45, NASDAQ, S&P 500, Dow, Nikkei, Hang Seng, Shanghai, KOSPI, STI, FTSE, DAX, Sensex, MSCI EM, VIX, DXY) | stream | tiap siklus | – | `data/live/pasar_live.csv` |
| Emas, perak, Brent, WTI, gas, tembaga, aluminium, batu bara; USD/EUR/CNY/JPY/SGD-IDR; UST 10Y | stream | tiap siklus | – | `pasar_live.csv`, `makro_live.csv` |
| Berita (Google News 80 kueri, GDELT, NewsAPI) | stream | tiap siklus | NewsAPI opsional | `data/live/berita_live.csv` |
| GPR harian & Threats | stream | data dirilis tiap Senin | – | `data/live/kondisi_live.csv` |
| ACLED (5 peristiwa, negara di `data/peta_acled.csv`) | stream | tiap siklus | **ACLED** | `data/live/acled_live.csv` |
| Laporan keuangan | **batch** | per kuartal | – (yfinance) | `data/live/fundamental_batch.csv` |
| Broker summary, NPL/NIM/CAR bank, CDS, BI-Rate | manual | saat ada rilis | – | `data/emiten.csv`, `data/kondisi_pasar.csv` |

Prinsip penggabungan: data live **menimpa** data CSV dasar tanpa menghapusnya. Jika sumber gagal, data terakhir yang berhasil tetap dipakai, dan statusnya tampil di pojok kanan atas dashboard.

Saat harga berubah, PER, PBV, kapitalisasi, dan dividend yield **diskalakan ulang** terhadap harga acuan laporan keuangan (laba, ekuitas, dan dividen per saham tetap). Dengan begitu valuasi ikut bergerak real-time.

---

## 3. Pembobotan berita sentimen dan geopolitik

### 3.1 Sentimen berita (`sentiment_scorer.py`, parameter di `data/bobot_sentimen.csv`)

1. **Nada** setiap judul (−1…+1) dihitung dengan leksikon keuangan Bahasa Indonesia & Inggris, plus penanda negasi. Bila arah dampak pada variabel makro tercatat (misalnya "minyak naik"), nada dihitung lewat matriks sensitivitas sektor terhadap variabel itu.
2. **Kredibilitas media** dari `data/kredibilitas_media.csv`:
   - 1,0 untuk sumber resmi (IDX, OJK, BI, BPS).
   - 0,95 untuk Reuters dan Bloomberg.
   - 0,9 untuk Kontan, Bisnis, dan CNBC.
   - 0,6 untuk media umum.
   - 0,5 default.
   Berita dengan kredibilitas di bawah 0,7 tidak dihitung.
3. **Peluruhan waktu asimetris** (Heston & Sinha, FEDS 2016-048: berita negatif direspons pasar lebih lambat):

   bobot = kredibilitas × e^(−umur/τ), dengan **τ = 30 hari untuk berita positif** dan **τ = 90 hari untuk berita negatif**. Berita yang lebih tua dari 180 hari diabaikan.
4. **Agregasi:**
   - Skor sentimen sektor = Σ(bobot × nada) / Σ bobot.
   - Skor sentimen emiten = 0,6 × skor berita emiten itu sendiri + 0,4 × skor sentimen sektornya.
   - Pesimisme media pasar = porsi berita bernada negatif dalam 30 hari terakhir (Tetlock, JF 2007). Bila ≥ 60%, aturan R-TET menyimpulkan `TekananPesimismeMedia`, dan saham berfundamental kuat yang murah mendapat **poin kontrarian** (prinsip Tetlock + Buffett "greedy when others are fearful").

### 3.2 Geopolitik (tiga lapis, dari yang terukur ke yang naratif)

| Lapis | Ukuran | Aturan | Pakar |
|---|---|---|---|
| Indeks | GPR global (rata-rata 1985–2019 = 100); GPR ≥ 130 → `RisikoGeopolitikTinggi`; ≥ 200 → ekstrem; Threats ≥ 150 → ancaman tinggi | R-GPR-01..03 | Caldara & Iacoviello (AER 2022): risiko geopolitik menekan investasi & harga saham bahkan sebelum perang terjadi |
| Kejadian | Jumlah kejadian ACLED 30 hari ≥ 1,5 × rata-rata 12 bulan → `EskalasiKonflikTerukur` + peristiwa aktif; ≤ 0,5 × → mereda | R-ACL-01..02 | Raleigh dkk. (JPR 2010) |
| Berita | Peristiwa aktif bila ada berita kredibel (≥ 0,7) berumur ≤ 180 hari | R-GEO-01 | Heston & Sinha (2016) |
| Transmisi | Peristiwa → pergerakan makro (multi-hop) → sektor diuntungkan/dirugikan → emiten lewat eksposur komoditas | R-GEO-02..14 | Ray Dalio, *How the Economic Machine Works* |
| Global | VIX ≥ 30 → risk-off (Whaley 2000); MSCI EM −5%/bulan → arus asing keluar; DXY ≥ 105; tembaga −8%; NASDAQ −8% | R-GLB-01..05 | Whaley; John Murphy (*Intermarket Analysis*) |

Semua angka di tabel ini adalah parameter yang bisa diubah, bukan angka di dalam aturan.

---

## 4. SWRL tanpa hardcode

Sebelum (v2):

```
Emiten(?e), roe(?e, ?v), greaterThanOrEqual(?v, 15.0) -> poinROE(?e, 2)
```

Sesudah (v3, seperti terlihat di SWRLTab Protégé):

```
nilaiParameter(Param_R_FUND_01_BATAS2, ?prm1), nilaiParameter(Param_R_FUND_01a_1, ?prm2),
Emiten(?e), roe(?e, ?v), greaterThanOrEqual(?v, ?prm1) -> poinROE(?e, ?prm2)
```

Parameter bisa diubah lewat tiga jalan. Aturannya tidak pernah disentuh.

1. **Permanen:** kolom `nilai` di `data/parameter_pakar.csv`, lalu `python3 run_all.py`.
2. **Protégé:** individu `Param_LKH_PER_MAKS` → `nilaiParameter` → *Synchronize reasoner*.
3. **Dashboard:** tugas "Ubah angka acuan pakar" (SPARQL Update ke Fuseki `/saham`), lalu "Kembalikan".

Batas interval yang dipakai dua aturan bersebelahan adalah **satu parameter yang sama**, misalnya `R_REG_BATAS3` dipakai regime krisis dan prinsip krisis Lo Kheng Hong. Mengubahnya tidak akan membuat interval tumpang tindih.

Status setiap angka tercatat di kolom `status_validasi`:

| Status | Jumlah | Arti |
|---|---|---|
| Nilai dari sumber pakar | 27 | angka tercantum di buku/jurnal/wawancara (PER 9 & PBV 1 LKH, Altman 1,81/2,99, Beneish −1,78, RSI 70 Wilder, O'Neil 8% & EPS 25%, Graham 22,5, dll.) |
| Konstanta matematis / status / skor / Fibonacci | 65 | 0, 100, 1, rasio Fibonacci |
| Ambang, poin skor, dan bobot awal tim mengikuti prinsip pakar | 353 | angka adaptasi untuk BEI → **divalidasi saat wawancara pakar** |

---

## 5. Pakar mana yang memutuskan

37 pakar dan lembaga, 56 prinsip. Jumlah aturan per pakar (satu aturan bisa memakai lebih dari satu prinsip):

Gema Goeyardi 43 · Lo Kheng Hong 36 · Ray Dalio 32 · Ryan Filbert 24 · Warren Buffett 23 · Paul Tetlock 20 · OJK & BEI 18 · William O'Neil 18 · Peter Lynch 17 · Howard Marks 15 · Caldara & Iacoviello 14 · William Hartanto 14 · George Soros 12 · Mark Minervini 10 · Benjamin Graham 9 · Ellen May 9 · Lukas Setia Atmaja 8 · Wyckoff 8 · Altman 7 · Wilder 7 · Greenblatt 7 · John Murphy 7 · Andy Senjaya 6 · Damodaran 5 · John Taylor 5 · Sloan 5 · Stovall 5 · Tim sistem 5 · Templeton 4 · Timothy Ronald 3 · ACLED 2 · Albert Gunawan 2 · Appel 2 · Beneish 2 · Heston & Sinha 2 · Whaley 1 · Van Tharp 1.

Cara menunjukkannya ke Bu Dewi:

- **Protégé SWRLTab:** setiap aturan memuat atom `menerapkanPrinsip(?e, PR_LKH_VALUASI)` yang menyebut prinsip pakarnya. Tab Individuals → `Aturan_R_LKH_01` → anotasi `dirumuskanOlehPakar`.
- **Protégé individu `ANTM`:** object property `menerapkanPrinsip` (kuning = hasil inferensi) → klik prinsip → `dikemukakanOleh`, `ringkasanPrinsip`, `bedaDariPengetahuanUmum`.
- **SPARQL** (uji P05):
  ```sparql
  SELECT ?pakar ?prinsip WHERE { ex:ANTM ex:menerapkanPrinsip ?p . ?p ex:dikemukakanOleh ?pk ; ex:ringkasanPrinsip ?prinsip . ?pk rdfs:label ?pakar }
  ```
- **Dashboard:** tugas "Apakah saham ini layak dibeli?" menampilkan setiap alasan beserta nama pakarnya.
- **Dokumen:** `output/PETA_ATURAN_PAKAR.md` (pakar → prinsip → aturan → angka acuan).

**Keputusan pakar yang berbeda dari pengetahuan umum** (contoh untuk presentasi):

| Pakar | Pengetahuan umum | Keputusan pakar (aturan) |
|---|---|---|
| Peter Lynch | PER tinggi = mahal | PEG ≤ 1 → `PertumbuhanWajarLynch` (R-LYN-07) |
| William Hartanto | pola bullish = beli | pola bullish saat bandar distribusi → `BullTrapBahaya` → hindari (R-HRT-01, uji W09) |
| Andy Senjaya | breakout = beli | breakout tanpa volume → `FalseBreakoutBahaya` (R-AND-02) |
| Lo Kheng Hong | krisis = jual | krisis + saham murah berkualitas → `PeluangKrisisLKH` (R-LKH-06) |
| Ellen May | harga turun = jual | blue chip kuat turun → `JanganPanicSellEllenMay` (R-ELM-01) |
| Buffett / Tetlock | berita buruk = jual | berita buruk pada bisnis berkualitas & murah → peluang kontrarian (R-BUF-03/04, R-TET-02) |
| Minervini vs LKH | – | saham jatuh jauh dari puncak: murah bagi LKH, berbahaya bagi Minervini → `KonflikAntarPakar` (R-MIN-03) |
| Astronacci | level Fibonacci saja | Fibonacci 61,8% + zona waktu siklus → `SinyalReversalAstronacci` (R-AST-05, uji W10) |

Catatan tentang tiga pakar yang disebut dosen:

- **Gema Goeyardi:** pendekatan 4 dimensi dan Astronacci berasal dari disertasi beliau (IJEBR 2021). Komponen astrologi finansial masih diperdebatkan; sistem memakai bagian yang terukur (Fibonacci + tanggal siklus sebagai input yang diisi pengguna).
- **Andy Senjaya:** ternyata trader teknikal, bukan pakar bandarmology. Prinsip bandarmology diambil dari buku Ryan Filbert dan William Hartanto.
- **Timothy Ronald:** sempat dilaporkan ke Polda Metro Jaya soal kripto (Januari 2026); penyelidikannya dihentikan September 2026. Hanya 3 aturan yang memakai prinsipnya (pemilihan industri, margin of safety).

---

## 6. Input awal yang menggerakkan prediksi (bukti uji)

| Uji | Input yang diubah | Perubahan kesimpulan |
|---|---|---|
| W06 | parameter PER Lo Kheng Hong 9 → 5 | kandidat value LKH 25 → 14; DSNG keluar & CPIN masuk rekomendasi tahunan |
| W07 | GPR 137 → 95, ancaman 183 → 100 | `RisikoGeopolitikTinggi` & `AncamanGeopolitikTinggi` hilang |
| W08 | berita negatif 42% → 70% | `TekananPesimismeMedia`; 17 peluang reversi Tetlock, 11 peluang kontrarian Buffett |
| W09 | Acc/Dist ANTM 45 → −30 | pola BullFlag ANTM jadi `BullTrapBahaya` + `SinyalHindari` |
| W10 | swing high/low ANTM + tanggal siklus Astronacci = 1 | `SinyalReversalAstronacci` + `Konfluensi4DimensiGema` |
| Dashboard | GPR 220, VIX 40, berita negatif 75%, emas 3.500 | rekomendasi Sekarang: JPFA, UNTR, CPIN masuk; DSNG, IMPC keluar |

---

## 7. Rekomendasi tiga horizon (aturan R-HOR, semua bobot = parameter)

- **Sekarang (hari–minggu)** = 1,0·teknikal + 1,0·bandar + 1,0·sentimen + 0,5·likuiditas + 1,0·penalti risiko + 2,0·poin kontrarian. Rekomendasi bila ≥ 9.
  Pakar: Andy Senjaya, Ryan Filbert, Heston-Sinha, Ellen May.
- **Bulanan** = 0,5·fundamental + 0,8·teknikal + 0,8·bandar + 0,5·sentimen + 1,0·outlook sektor + 1,0·risiko + 2,0·poin CAN SLIM. Rekomendasi bila ≥ 12.
  Pakar: O'Neil, Minervini.
- **Tahunan** = 1,0·fundamental + 1,0·valuasi + 1,0·outlook sektor + 1,5·risiko + 2,0·dividen > SBN + 1,0·(poin LKH + Graham + Lynch) + 2,0·poin kontrarian. Rekomendasi bila ≥ 12.
  Pakar: Lo Kheng Hong, Buffett, Lukas Setia Atmaja.

Dashboard menampilkan 10 skor tertinggi per horizon, setelah membuang saham yang diberi `SinyalHindari`. Saham yang lolos ambang ditandai *Rekomendasi*; sisanya *Pantau*.

---

## 8. Dashboard: 16 tugas

- **Mencari:**
  - Saham terbaik dibeli hari ini
  - Saham untuk 1 bulan ke depan
  - Saham untuk disimpan 1 tahun
  - Cocok dengan profil risiko saya
  - Saham dividen
  - Pilihan menurut pakar tertentu
- **Mengecek:**
  - Layak dibeli?
  - Berapa lot & kapan cut loss?
  - Saham saya turun: jual atau tahan? (menampilkan pandangan pakar yang berbeda)
  - Saham yang sebaiknya dihindari
- **Memahami:**
  - Kondisi pasar hari ini
  - Dampak geopolitik & berita
  - Sektor yang sedang bagus
  - Apa kata para pakar?
- **Mencoba:**
  - Simulasi "bagaimana jika…"
  - Ubah angka acuan pakar

Setiap halaman punya bagian "Dasar jawaban" yang berisi query SPARQL yang dijalankan, untuk ditunjukkan ke dosen.

---

## 9. Persiapan wawancara expert (diseminasi)

**Kriteria memilih pakar.** Pilih yang punya rekam jejak yang bisa diverifikasi:

- Analis sekuritas bersertifikat (WPPE/WMI/CFA).
- Dosen keuangan/pasar modal.
- Pengelola Galeri Investasi BEI di kampus.
- Manajer investasi.

Pilih satu yang areanya paling banyak dipakai aturan: **value/fundamental** (pengganti Lo Kheng Hong & Buffett) atau **teknikal-bandarmology** (pengganti Andy Senjaya, Filbert, Hartanto). Hindari figur yang reputasinya sedang dipersoalkan.

**Alur 60 menit:**
1. Penjelasan sistem (10 menit): demo 3 tugas di dashboard.
2. Validasi prinsip (15 menit): tunjukkan `PETA_ATURAN_PAKAR.md` pada area beliau. Apakah prinsip dan aturannya benar?
3. Validasi angka (20 menit): isi `output/FORMULIR_VALIDASI_PAKAR.csv` (120 angka acuan: setuju / nilai usulan / alasan).
4. Uji kasus (10 menit): ajukan 12 CQ di bawah. Bandingkan jawaban beliau dengan jawaban sistem.
5. Pendapat akhir (5 menit): apakah rekomendasi masuk akal? Apa yang kurang?

**12 competency question untuk divalidasi pakar** (semua sudah bisa dijawab sistem; nomor = soal uji):

1. Saham apa yang layak dibeli hari ini dan mengapa? (P10, tugas 1)
2. Saham apa yang layak disimpan satu tahun? (P12)
3. Apakah ANTM layak dibeli, dan pakar siapa yang mendasarinya? (P05)
4. Saham mana yang murah menurut kriteria PER ≤ 9 & PBV ≤ 1? Apakah batas itu masih tepat untuk BEI 2026? (P06, W06)
5. Pola chart apa yang tampak bagus tetapi berbahaya saat ini? (P09, W09)
6. Bila bandar distribusi padahal pola bullish, apa keputusannya? (W09)
7. Saham saya turun 10%: jual (O'Neil) atau tahan (Ellen May)? (tugas "Saham saya turun")
8. Regime pasar apa yang sedang terjadi, dan bagaimana bobot analisis berubah? (K01–K02)
9. Seberapa tinggi risiko geopolitik saat ini dan sektor mana yang terdampak? (P14)
10. Bila media sangat pesimis, saham apa yang justru menjadi peluang? (W08)
11. Sektor mana yang unggul 1–3 tahun ke depan? (J01, tugas Sektor)
12. Berapa ukuran posisi & batas cut loss yang wajar untuk pemula bermodal Rp10 juta? (tugas Rencana)

Hasil wawancara dimasukkan ke kolom `nilai`, `status_validasi` ("Divalidasi pakar: <nama>, <tanggal>"), dan `sumber_nilai` di `data/parameter_pakar.csv`, lalu jalankan `python3 run_all.py`.

---

## 10. Keterbatasan (disampaikan jujur saat presentasi)

- **Data bandarmology** (broker summary, net asing per saham, bid/offer, VWAP) tidak tersedia gratis secara real-time. Data ini masih nilai indikatif di `data/emiten.csv` dan ditandai `DataIndikatif`.
- **Rasio bank** (NPL, NIM, CAR), **CDS**, **BI-Rate**, dan **yield SBN** diperbarui manual.
- **Yahoo Finance** tertunda ±15 menit. **GPR** dirilis mingguan. Tingkat akses akun **ACLED** tertentu hanya membuka data dengan jeda waktu.
- **Pengambil data real-time belum dicoba ke internet sungguhan.** Kodenya diuji dengan respons tiruan berformat asli (`tools/live/uji_offline.py`). Jalankan `python3 tools/live/perbarui.py` sekali di Mac dan periksa `data/live/status_live.json`.
- Sebanyak 353 angka acuan masih ambang, poin, atau bobot awal tim. Itulah alasan wawancara pakar diperlukan.
