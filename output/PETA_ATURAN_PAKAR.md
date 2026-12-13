# Peta Aturan SWRL → Pakar (dibangkitkan otomatis)

Jumlah aturan: **379**. Jenis pengetahuan: Pakar 348 (91.8%), Regulasi 17 (4.5%), TeknikalBaku 9 (2.4%), Sistem 5 (1.3%).

Setiap aturan **tidak berisi angka**: angka dibaca dari individu `Param_*` (kolom *nilai* di `data/parameter_pakar.csv`).
Status validasi menunjukkan apakah angka berasal langsung dari sumber pakar atau masih ambang awal tim yang perlu divalidasi saat wawancara pakar.

## Dr. Gema Merdeka Goeyardi — Astronacci: siklus waktu + Fibonacci + makro + fundamental
*Praktisi & akademisi Indonesia.* Pendiri Astronacci International, anggota AATI. Komponen astrologi finansial masih diperdebatkan secara ilmiah; disertasinya mengujinya pada IHSG dan emas 2008-2017.

### PR_GEMA_4DIMENSI (Pakar, Integrasi)
**Prinsip:** Keputusan memakai empat dimensi sekaligus: makroekonomi, fundamental, teknikal, dan time forecast.  
**Beda dari pengetahuan umum:** Analis biasa memakai satu dimensi; keputusan pakar menunggu dimensi-dimensi selaras.  
**Sumber:** Ajaib, Mengenal indikator Astronacci https://ajaib.co.id/belajar/saham/mengenal-indikator-astronacci-dalam-trading

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-SEK-07 | SKOR OUTLOOK = makro-geo + valuasi + tema×2 + sentimen + aliran asing + rotasi | - |
| R-SEK-08a | Kelas penilaian PenilaianBullishKuat | `R_OUTLOOK_BATAS3` = 12 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-SEK-08b | Kelas penilaian PenilaianBullishModerat | `R_OUTLOOK_BATAS2` = 7 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_OUTLOOK_BATAS3` = 12 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-SEK-08c | Kelas penilaian PenilaianNetral | `R_OUTLOOK_BATAS1` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_OUTLOOK_BATAS2` = 7 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-SEK-08d | Kelas penilaian PenilaianBearish | `R_OUTLOOK_BATAS1` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-SEK-12a | PREDIKSI 1-3 TH: SektorBullishKuat | `R_OUTLOOK_BATAS3` = 12 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-SEK-12b | PREDIKSI 1-3 TH: SektorBullishModerat | `R_OUTLOOK_BATAS2` = 7 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_OUTLOOK_BATAS3` = 12 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-SEK-12c | PREDIKSI 1-3 TH: SektorNetral | `R_OUTLOOK_BATAS1` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_OUTLOOK_BATAS2` = 7 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-SEK-12d | PREDIKSI 1-3 TH: SektorBearish | `R_OUTLOOK_BATAS1` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-SEK-13a | Bullish kuat ⊂ bullish | - |
| R-SEK-13b | Bullish moderat ⊂ bullish | - |
| R-SEK-14 | Keyakinan tinggi: bullish + preseden historis + tema struktural (konfluensi) | - |
| R-EMT-01a | Kontribusi outlook sektor ke emiten = 4 | `R_EMT_01a_1` = 4 · Poin skor desain tim (perlu validasi pakar)<br>`R_OUTLOOK_BATAS3` = 12 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-EMT-01b | Kontribusi outlook sektor ke emiten = 2 | `R_EMT_01b_1` = 2 · Poin skor desain tim (perlu validasi pakar)<br>`R_OUTLOOK_BATAS2` = 7 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_OUTLOOK_BATAS3` = 12 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-EMT-01c | Kontribusi outlook sektor ke emiten = 0 | `R_EMT_01c_1` = 0 · Poin skor desain tim (perlu validasi pakar)<br>`R_OUTLOOK_BATAS1` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_OUTLOOK_BATAS2` = 7 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-EMT-01d | Kontribusi outlook sektor ke emiten = -3 | `R_EMT_01d_1` = -3 · Poin skor desain tim (perlu validasi pakar)<br>`R_OUTLOOK_BATAS1` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-EMT-03 | SKOR TOTAL EMITEN = fundamental + valuasi + teknikal + bandar + sentimen + sektor + risiko + likuiditas | - |
| R-EMT-04 | Kandidat top pick: skor total ≥ 21 di sektor bullish | `R_EMT_04_1` = 21 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-EMT-05 | Watchlist: skor total 16-20 di sektor bullish | `R_EMT_05_1` = 16 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_EMT_05_2` = 21 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-PRF-02 | Cocok moderat: skor total ≥ 20, fundamental ≥ 5, penalti ≥ -1 | `R_PRF_02_1` = 20 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_PRF_02_2` = 5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_PRF_02_3` = -1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-KON-01a | Bendera pilar skorFundamental ≥ 7: skorFundamental ∈ [R_KON_01_BATAS1, +inf) → flagFundamental 1 | `R_KON_01_BATAS1` = 7 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_KON_01a_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-KON-01b | Bendera pilar skorFundamental ≥ 7: skorFundamental ∈ [-inf, R_KON_01_BATAS1) → flagFundamental 0 | `R_KON_01_BATAS1` = 7 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_KON_01b_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-KON-02a | Bendera pilar skorValuasi ≥ 2: skorValuasi ∈ [R_KON_02_BATAS1, +inf) → flagValuasi 1 | `R_KON_02_BATAS1` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_KON_02a_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-KON-02b | Bendera pilar skorValuasi ≥ 2: skorValuasi ∈ [-inf, R_KON_02_BATAS1) → flagValuasi 0 | `R_KON_02_BATAS1` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_KON_02b_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-KON-03a | Bendera pilar skorTeknikal ≥ 5: skorTeknikal ∈ [R_KON_03_BATAS1, +inf) → flagTeknikal 1 | `R_KON_03_BATAS1` = 5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_KON_03a_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-KON-03b | Bendera pilar skorTeknikal ≥ 5: skorTeknikal ∈ [-inf, R_KON_03_BATAS1) → flagTeknikal 0 | `R_KON_03_BATAS1` = 5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_KON_03b_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-KON-04a | Bendera pilar skorBandar ≥ 3: skorBandar ∈ [R_KON_04_BATAS1, +inf) → flagBandar 1 | `R_KON_04_BATAS1` = 3 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_KON_04a_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-KON-04b | Bendera pilar skorBandar ≥ 3: skorBandar ∈ [-inf, R_KON_04_BATAS1) → flagBandar 0 | `R_KON_04_BATAS1` = 3 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_KON_04b_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-KON-05a | Bendera pilar skorSentimen ≥ 1: skorSentimen ∈ [R_KON_05_BATAS1, +inf) → flagSentimen 1 | `R_KON_05_BATAS1` = 1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_KON_05a_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-KON-05b | Bendera pilar skorSentimen ≥ 1: skorSentimen ∈ [-inf, R_KON_05_BATAS1) → flagSentimen 0 | `R_KON_05_BATAS1` = 1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_KON_05b_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-KON-06a | Bendera pilar skorKontribusiSektorEV ≥ 2: skorKontribusiSektorEV ∈ [R_KON_06_BATAS1, +inf) → flagMakroSektor 1 | `R_KON_06_BATAS1` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_KON_06a_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-KON-06b | Bendera pilar skorKontribusiSektorEV ≥ 2: skorKontribusiSektorEV ∈ [-inf, R_KON_06_BATAS1) → flagMakroSektor 0 | `R_KON_06_BATAS1` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_KON_06b_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-KON-07 | Skor konfluensi = jumlah pilar bullish (0-6) | - |
| R-KON-08 | Konfluensi tinggi ≥ 5 | `R_KON_08_1` = 5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-KON-09 | Konfluensi rendah ≤ 2 | `R_KON_09_1` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-AST-06 | Konfluensi 4 dimensi: waktu + teknikal + fundamental + makro-sektor | - |

### PR_GEMA_ASTRONACCI (Pakar, Teknikal-waktu)
**Prinsip:** Peluang pembalikan arah lebih tinggi bila zona harga Fibonacci bertemu zona waktu siklus (Astronacci) dibanding Fibonacci saja.  
**Beda dari pengetahuan umum:** Teknikal umum hanya melihat level harga; Astronacci menambah dimensi waktu.  
**Sumber:** Goeyardi, Hady & Ghozali (2021), Int. J. Economics and Business Research 22(2/3) https://ideas.repec.org/a/ids/ijecbr/v22y2021i2-3p290-310.html

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-AST-01a | Level retracement FIB_382: tertinggi − rasio × (tertinggi − terendah) | - |
| R-AST-01b | Level retracement FIB_500: tertinggi − rasio × (tertinggi − terendah) | - |
| R-AST-01c | Level retracement FIB_618: tertinggi − rasio × (tertinggi − terendah) | - |
| R-AST-02 | Jarak harga ke level 61,8% (%) | - |
| R-AST-03 | Zona harga Fibonacci beli: dekat 61,8% dan masih di atas MA200 | `AST_TOL_HARGA` = 3.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-AST-04 | Zona waktu pembalikan: tanggal siklus Astronacci dalam toleransi hari | `AST_TOL_HARI` = 3.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-AST-05 | Sinyal Astronacci: zona harga Fibonacci bertemu zona waktu | - |

## Lo Kheng Hong — Value investing (valuasi murah + tata kelola)
*Praktisi Indonesia.* Investor ritel; dijuluki Warren Buffett Indonesia. Prinsip dari seminar dan wawancara media.

### PR_LKH_VALUASI (Pakar, Valuasi)
**Prinsip:** Beli perusahaan bagus dengan PER maksimal 9x dan PBV maksimal 1x; boleh lewat sedikit bila perusahaannya bagus sekali. PER/PBV juga dibandingkan dengan rata-rata 5 tahunnya.  
**Beda dari pengetahuan umum:** Umumnya investor mengejar saham yang sedang naik; LKH justru menolak perusahaan bagus yang sudah mahal.  
**Sumber:** Seminar pasar modal Jakarta, 4 Mei 2024 (investortrust.id); Katadata 6 Nov 2026 https://investortrust.id/market/25715/tips-memilih-saham-cuan-ala-lo-kheng-hong-per-dan-pbv-tak-boleh-di-atas-angka-ini

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-VAL-01 | Emiten merugi (PER ≤ 0) → skor valuasi 0 | `R_VAL_01_2` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-VAL-02 | Rasio PER terhadap rata-rata 5 tahun (PER band) | - |
| R-VAL-03a | Skor valuasi PER band: rasioPERvsHistoris ∈ [-inf, R_VAL_03_BATAS1) → skorValuasi 3 Undervalued | `R_VAL_03_BATAS1` = 0.6 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_VAL_03a_1` = 3 · Poin skor desain tim (perlu validasi pakar) |
| R-VAL-03b | Skor valuasi PER band: rasioPERvsHistoris ∈ [R_VAL_03_BATAS1, R_VAL_03_BATAS2) → skorValuasi 2 Undervalued | `R_VAL_03_BATAS1` = 0.6 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_VAL_03_BATAS2` = 0.8 · Nilai dari sumber pakar<br>`R_VAL_03b_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-VAL-03c | Skor valuasi PER band: rasioPERvsHistoris ∈ [R_VAL_03_BATAS2, R_VAL_03_BATAS3) → skorValuasi 1 FairValued | `R_VAL_03_BATAS2` = 0.8 · Nilai dari sumber pakar<br>`R_VAL_03_BATAS3` = 1.1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_VAL_03c_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-VAL-03d | Skor valuasi PER band: rasioPERvsHistoris ∈ [R_VAL_03_BATAS3, +inf) → skorValuasi 0 Overvalued | `R_VAL_03_BATAS3` = 1.1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_VAL_03d_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-VAL-04 | EPS estimasi = harga / PER | - |
| R-VAL-05 | Nilai wajar = EPS × PER rata-rata 5 tahun; upside = (NW/harga - 1) × 100 | - |
| R-SEK-02 | Rasio valuasi sektor = PER / PER 5 th | - |
| R-SEK-03a | Skor valuasi sektor: rasioValuasiSektor ∈ [-inf, R_SEK_03_BATAS1) → skorValuasiSektor 3 SektorMurahHistoris | `R_SEK_03_BATAS1` = 0.6 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEK_03a_1` = 3 · Poin skor desain tim (perlu validasi pakar) |
| R-SEK-03b | Skor valuasi sektor: rasioValuasiSektor ∈ [R_SEK_03_BATAS1, R_SEK_03_BATAS2) → skorValuasiSektor 2 SektorMurahHistoris | `R_SEK_03_BATAS1` = 0.6 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEK_03_BATAS2` = 0.85 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEK_03b_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-SEK-03c | Skor valuasi sektor: rasioValuasiSektor ∈ [R_SEK_03_BATAS2, R_SEK_03_BATAS3) → skorValuasiSektor 1 | `R_SEK_03_BATAS2` = 0.85 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEK_03_BATAS3` = 1.1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEK_03c_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-SEK-03d | Skor valuasi sektor: rasioValuasiSektor ∈ [R_SEK_03_BATAS3, +inf) → skorValuasiSektor 0 | `R_SEK_03_BATAS3` = 1.1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEK_03d_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-LKH-01 | Mercy harga Bajaj: laba positif, PER ≤ batas LKH, PBV ≤ batas LKH | `LKH_PBV_MAKS` = 1.0 · Nilai dari sumber pakar<br>`LKH_PER_MAKS` = 9.0 · Nilai dari sumber pakar |
| R-LKH-02 | Perusahaan sangat bagus boleh 'lewat sedikit' dari batas PER/PBV | `LKH_PBV_MAKS` = 1.0 · Nilai dari sumber pakar<br>`LKH_PER_MAKS` = 9.0 · Nilai dari sumber pakar<br>`LKH_TOLERANSI` = 1.2 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-LKH-05 | Kandidat value LKH: murah + tata kelola baik + laba besar | - |
| R-LKH-08a | Poin LKH = 1 bila PER & PBV memenuhi rumus 9 × 1 | `LKH_PBV_MAKS` = 1.0 · Nilai dari sumber pakar<br>`LKH_PER_MAKS` = 9.0 · Nilai dari sumber pakar |
| R-LKH-08b | Poin LKH = 0 bila PER > batas | `LKH_PER_MAKS` = 9.0 · Nilai dari sumber pakar |
| R-LKH-08c | Poin LKH = 0 bila PBV > batas | `LKH_PBV_MAKS` = 1.0 · Nilai dari sumber pakar |
| R-LKH-08d | Poin LKH = 0 bila merugi | - |
| R-MIN-03 | KONFLIK ANTAR-PAKAR: murah bagi value investor, berbahaya bagi momentum trader | - |
| R-HOR-00 | Poin pakar nilai = poin LKH + poin Graham + poin Lynch | - |
| R-HOR-T1 | Skor TAHUNAN = Σ bobot × (fundamental, valuasi, sektor EV, risiko, dividen, poin pakar nilai) | `W_T_DIV` = 2.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_FUN` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_KON` = 2.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_PKR` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_RISK` = 1.5 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_SEK` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_VAL` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-T2 | Masuk rekomendasi TAHUNAN bila skor ≥ ambang | `AMBANG_TAHUNAN` = 12.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |

### PR_LKH_TATAKELOLA (Pakar, Tata kelola)
**Prinsip:** Tata kelola dan karakter pengendali nomor satu; PER/PBV hanya pembuka.  
**Beda dari pengetahuan umum:** Valuasi murah tidak cukup bila pengendali bermasalah.  
**Sumber:** Indonesia Investor Summit 2021 (kumparan) https://kumparan.com/kumparanbisnis/kala-bitcoin-cs-rontok-simak-tips-cuan-di-saham-ala-warren-buffett-indonesia-1w1QEwlNsor

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-GOV-02 | Saham pengendali digadaikan ≥ 30% saat downtrend → risiko forced sell | `R_GOV_02_1` = 30.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-GOV-08 | Forced sell pengendali → hindari | - |
| R-LKH-03 | Tata kelola nomor satu: tanpa indikasi manipulasi laba & free float memenuhi ketentuan | `BEI_FREEFLOAT_MIN` = 15.0 · Ketentuan regulator (verifikasi aturan terbaru BEI)<br>`BENEISH_AMBANG` = -1.78 · Nilai dari sumber pakar |

### PR_LKH_LABA (Pakar, Fundamental)
**Prinsip:** Hanya membeli perusahaan yang labanya besar; menolak perusahaan berlaba kecil walau murah.  
**Beda dari pengetahuan umum:** Saham murah berlaba kecil dianggap jebakan (value trap).  
**Sumber:** Kontan, 6 kriteria saham layak beli https://investasi.kontan.co.id/news/6-kriteria-ideal-saham-layak-beli-ala-lo-kheng-hong

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-EMT-07 | Value trap: murah tetapi fundamental lemah & downtrend | `R_EMT_07_1` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-LKH-04 | Laba besar: laba bersih (kapitalisasi ÷ PER) ≥ batas | `LKH_LABA_MIN` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |

### PR_LKH_KRISIS (Pakar, Siklus pasar)
**Prinsip:** Gejolak dan krisis adalah berkah: makin banyak saham salah harga, dibeli bertahap setiap hari.  
**Beda dari pengetahuan umum:** Saat panik umumnya orang menjual; LKH menambah posisi.  
**Sumber:** Kontan Insight 20 Agu 2019; Katadata 6 Nov 2026 https://insight.kontan.co.id/news/temukan-makin-banyak-saham-salah-harga-lo-kheng-hong-beli-20-saham-setiap-hari

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-PAS-04 | Zona akumulasi generasional: kapitulasi + washout + premi risiko tinggi | - |
| R-PAS-07 | Zona akumulasi tetapi dasar belum terkonfirmasi → akumulasi bertahap | - |
| R-PAS-08 | Kapitulasi + divergensi intermarket → akumulasi bertahap | - |
| R-KAP-02 | Akumulasi bertahap: strategi pasar bertahap + kualitas + murah + tanpa penalti + kapitulasi emiten | - |
| R-KAP-03 | Akumulasi bertahap: strategi pasar bertahap + kualitas + murah + tanpa penalti + akumulasi bandar di bawah MA200 (beaten-down quality) | - |
| R-LKH-06 | Krisis adalah berkah: kandidat value LKH saat skor stres pasar ≥ batas regime krisis (parameter yang sama dengan R-REG) | `R_REG_BATAS3` = 8 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |

### PR_LKH_BANK (Pakar, Valuasi)
**Prinsip:** Untuk perbankan pilih bank dengan PBV di bawah 1x.  
**Beda dari pengetahuan umum:** Bank besar ber-PBV tinggi tidak otomatis lebih baik.  
**Sumber:** KabarBursa, Jurus ampuh Lo Kheng Hong https://www.kabarbursa.com/makro/jurus-ampuh-dari-lo-kheng-hong-raih-cuan-di-pasar-modal

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-LKH-07 | Bank incaran LKH: bank berlaba dengan PBV di bawah batas | `LKH_PBV_BANK` = 1.0 · Nilai dari sumber pakar |

## Ray Dalio — Mesin ekonomi & regime
*Pakar global.* How the Economic Machine Works; Principles for Navigating Big Debt Crises (2018).

### PR_DALIO_MESIN (Pakar, Makro)
**Prinsip:** Ekonomi bergerak sebagai mesin: suku bunga, inflasi, kurs, dan harga komoditas merambat ke laba sektor.  
**Beda dari pengetahuan umum:** Dampak makro dihitung lewat rantai transmisi, bukan berita satu per satu.  
**Sumber:** Dalio, How the Economic Machine Works https://www.principles.com/big-debt-crises/

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-GEO-12 | Routing ke emiten: komoditas pendapatan naik | - |
| R-GEO-13 | Routing ke emiten: komoditas biaya naik | - |
| R-GEO-14 | Routing ke emiten: komoditas pendapatan turun | - |
| R-SEK-01a | Skor makro-geo bagian A = Σ sensitivitas × arah (faktor 1-6: energi, USD, suku bunga, inflasi, emas, logam/China) | - |
| R-SEK-01b | Skor makro-geo bagian B = Σ sensitivitas × arah (faktor 7-12: risk-off, belanja pemerintah, daya beli, tarif, CPO, digital) | - |
| R-SEK-01c | Skor makro-geo = bagian A + bagian B (12 faktor) | - |

### PR_DALIO_REGIME (Pakar, Makro)
**Prinsip:** Strategi harus berubah mengikuti regime (krisis, risk-off, normal, euforia); bobot analisis tidak tetap.  
**Beda dari pengetahuan umum:** Analis biasa memakai bobot yang sama di semua kondisi.  
**Sumber:** Dalio, Principles for Navigating Big Debt Crises (2018) https://www.principles.com/big-debt-crises/

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-STR-01a | Poin stres drawdown IHSG: drawdownIHSGPersen ∈ [-inf, R_STR_01_BATAS1) → poinStresDrawdown 2 | `R_STR_01_BATAS1` = -30.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_01a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-01b | Poin stres drawdown IHSG: drawdownIHSGPersen ∈ [R_STR_01_BATAS1, R_STR_01_BATAS2) → poinStresDrawdown 1 | `R_STR_01_BATAS1` = -30.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_01_BATAS2` = -15.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_01b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-01c | Poin stres drawdown IHSG: drawdownIHSGPersen ∈ [R_STR_01_BATAS2, +inf) → poinStresDrawdown 0 | `R_STR_01_BATAS2` = -15.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_01c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-02a | Poin stres CDS 5Y: cds5YBps ∈ [R_STR_02_BATAS2, +inf) → poinStresCDS 2 | `R_STR_02_BATAS2` = 120.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_02a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-02b | Poin stres CDS 5Y: cds5YBps ∈ [R_STR_02_BATAS1, R_STR_02_BATAS2) → poinStresCDS 1 | `R_STR_02_BATAS1` = 80.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_02_BATAS2` = 120.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_02b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-02c | Poin stres CDS 5Y: cds5YBps ∈ [-inf, R_STR_02_BATAS1) → poinStresCDS 0 | `R_STR_02_BATAS1` = 80.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_02c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-03a | Poin stres net asing YTD: netAsingYTDT ∈ [-inf, R_STR_03_BATAS1) → poinStresAsing 2 | `R_STR_03_BATAS1` = -50.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_03a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-03b | Poin stres net asing YTD: netAsingYTDT ∈ [R_STR_03_BATAS1, R_STR_03_BATAS2) → poinStresAsing 1 | `R_STR_03_BATAS1` = -50.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_03_BATAS2` = -10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_03b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-03c | Poin stres net asing YTD: netAsingYTDT ∈ [R_STR_03_BATAS2, +inf) → poinStresAsing 0 | `R_STR_03_BATAS2` = -10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_03c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-04a | Poin stres kurs USD/IDR: kursUSDIDR ∈ [R_STR_04_BATAS2, +inf) → poinStresKurs 2 | `R_STR_04_BATAS2` = 17500.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_04a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-04b | Poin stres kurs USD/IDR: kursUSDIDR ∈ [R_STR_04_BATAS1, R_STR_04_BATAS2) → poinStresKurs 1 | `R_STR_04_BATAS1` = 16500.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_04_BATAS2` = 17500.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_04b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-04c | Poin stres kurs USD/IDR: kursUSDIDR ∈ [-inf, R_STR_04_BATAS1) → poinStresKurs 0 | `R_STR_04_BATAS1` = 16500.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_04c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-05a | Poin stres yield SBN 10Y: yieldSBN10Y ∈ [R_STR_05_BATAS2, +inf) → poinStresYield 2 | `R_STR_05_BATAS2` = 7.5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_05a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-05b | Poin stres yield SBN 10Y: yieldSBN10Y ∈ [R_STR_05_BATAS1, R_STR_05_BATAS2) → poinStresYield 1 | `R_STR_05_BATAS1` = 6.75 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_05_BATAS2` = 7.5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_05b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-05c | Poin stres yield SBN 10Y: yieldSBN10Y ∈ [-inf, R_STR_05_BATAS1) → poinStresYield 0 | `R_STR_05_BATAS1` = 6.75 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_05c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-06a | Poin stres breadth (% saham > MA200): breadthPersenDiAtasMA200 ∈ [-inf, R_STR_06_BATAS1) → poinStresBreadth 2 | `R_STR_06_BATAS1` = 25.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_06a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-06b | Poin stres breadth (% saham > MA200): breadthPersenDiAtasMA200 ∈ [R_STR_06_BATAS1, R_STR_06_BATAS2) → poinStresBreadth 1 | `R_STR_06_BATAS1` = 25.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_06_BATAS2` = 50.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_06b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-06c | Poin stres breadth (% saham > MA200): breadthPersenDiAtasMA200 ∈ [R_STR_06_BATAS2, +inf) → poinStresBreadth 0 | `R_STR_06_BATAS2` = 50.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_STR_06c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-STR-07 | Skor stres pasar = Σ 6 poin stres (0-12) | - |
| R-REG-01 | Deteksi regime: Regime_KrisisLikuiditas | `R_REG_BATAS3` = 8 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-REG-02 | Deteksi regime: Regime_RiskOff | `R_REG_BATAS2` = 5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_REG_BATAS3` = 8 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-REG-03 | Deteksi regime: Regime_Netral | `R_REG_BATAS1` = 3 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_REG_BATAS2` = 5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-REG-04 | Deteksi regime: Regime_RiskOn | `R_REG_BATAS1` = 3 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-ADP-02 | SKOR ADAPTIF = Σ bobot(regime aktif) × pilar (9 pilar) | - |
| R-ADP-03 | Top pick adaptif: skor adaptif ≥ ambang regime, sektor ekspektasi ≥ 2, penalti ≥ -1 | `R_ADP_03_2` = -1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |

### PR_DALIO_DIVERSIFIKASI (Pakar, Portofolio)
**Prinsip:** Holy grail: gabungkan aset yang tidak berkorelasi; hindari konsentrasi pada satu tema.  
**Beda dari pengetahuan umum:** Dua saham berbeda dengan komoditas yang sama sebenarnya satu taruhan.  
**Sumber:** Dalio, Principles (2017) https://www.principles.com/

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-POS-02 | Konsentrasi tema: dua top pick adaptif berbagi komoditas pendapatan | - |

## Ryan Filbert Wijaya — Bandarmology (broker summary)
*Praktisi Indonesia.* Penulis buku Bandarmology.

### PR_FILBERT_BROKER (Pakar, Bandarmology)
**Prinsip:** Baca broker summary: akumulasi bila pembeli dominan secara berulang, distribusi bila penjual dominan; ikuti aliran dana asing.  
**Beda dari pengetahuan umum:** Harga turun tidak berarti buruk bila broker besar terus akumulasi.  
**Sumber:** Ryan Filbert, Bandarmology (Elex Media) https://www.gramedia.com/products/conf-bandarmology-updated

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-BDR-01a | Poin Acc/Dist broker: skorAccDistBroker ∈ [R_BDR_01_BATAS3, +inf) → poinAccDist 3 | `R_BDR_01_BATAS3` = 30.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_BDR_01a_1` = 3 · Poin skor desain tim (perlu validasi pakar) |
| R-BDR-01b | Poin Acc/Dist broker: skorAccDistBroker ∈ [R_BDR_01_BATAS2, R_BDR_01_BATAS3) → poinAccDist 2 | `R_BDR_01_BATAS2` = 10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_BDR_01_BATAS3` = 30.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_BDR_01b_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-BDR-01c | Poin Acc/Dist broker: skorAccDistBroker ∈ [R_BDR_01_BATAS1, R_BDR_01_BATAS2) → poinAccDist 1 | `R_BDR_01_BATAS1` = -10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_BDR_01_BATAS2` = 10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_BDR_01c_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-BDR-01d | Poin Acc/Dist broker: skorAccDistBroker ∈ [-inf, R_BDR_01_BATAS1) → poinAccDist 0 | `R_BDR_01_BATAS1` = -10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_BDR_01d_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-BDR-02a | Poin net foreign 20 hari: netAsing20HariM ∈ [R_BDR_02_BATAS3, +inf) → poinAsing 2 AsingAkumulasi | `R_BDR_02_BATAS3` = 50.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_BDR_02a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-BDR-02b | Poin net foreign 20 hari: netAsing20HariM ∈ [R_BDR_02_BATAS2, R_BDR_02_BATAS3) → poinAsing 1 | `R_BDR_02_BATAS2` = 0.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_BDR_02_BATAS3` = 50.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_BDR_02b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-BDR-02c | Poin net foreign 20 hari: netAsing20HariM ∈ [R_BDR_02_BATAS1, R_BDR_02_BATAS2) → poinAsing 0 | `R_BDR_02_BATAS1` = -50.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_BDR_02_BATAS2` = 0.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_BDR_02c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-BDR-02d | Poin net foreign 20 hari: netAsing20HariM ∈ [-inf, R_BDR_02_BATAS1) → poinAsing 0 AsingDistribusi | `R_BDR_02_BATAS1` = -50.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_BDR_02d_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-BDR-03 | Skor bandarmology = acc/dist + asing (0-5) | - |
| R-BDR-04 | Akumulasi bandar: Acc/Dist ≥ 20 | `R_BDR_04_1` = 20.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-BDR-05 | Distribusi bandar: Acc/Dist ≤ -20 | `R_BDR_05_1` = -20.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-BDR-07 | Distribusi ke ritel: bandar jual, broker ritel net buy | `R_BDR_07_1` = -10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-BDR-12 | Akumulator utama broker asing + akumulasi → akumulasi institusi asing | - |
| R-BDR-13 | Pembeli utama broker ritel → waspada (exit liquidity) | - |
| R-SEK-06a | Poin aliran asing sektor 3 bulan: aliranAsing3BulanT ∈ [R_SEK_06_BATAS3, +inf) → poinAliranAsing 2 | `R_SEK_06_BATAS3` = 1.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEK_06a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-SEK-06b | Poin aliran asing sektor 3 bulan: aliranAsing3BulanT ∈ [R_SEK_06_BATAS2, R_SEK_06_BATAS3) → poinAliranAsing 1 | `R_SEK_06_BATAS2` = 0.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEK_06_BATAS3` = 1.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEK_06b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-SEK-06c | Poin aliran asing sektor 3 bulan: aliranAsing3BulanT ∈ [R_SEK_06_BATAS1, R_SEK_06_BATAS2) → poinAliranAsing 0 | `R_SEK_06_BATAS1` = -5.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEK_06_BATAS2` = 0.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEK_06c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-SEK-06d | Poin aliran asing sektor 3 bulan: aliranAsing3BulanT ∈ [-inf, R_SEK_06_BATAS1) → poinAliranAsing -1 | `R_SEK_06_BATAS1` = -5.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEK_06d_1` = -1 · Poin skor desain tim (perlu validasi pakar) |
| R-SIG-09 | Hindari: downtrend + asing jual + bandar distribusi | `R_SIG_09_1` = -50.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SIG_09_2` = -10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-ADP-01a | Poin smart money 2: akumulasi ≥ 20 & mengungguli pasar ≥ 5 | `R_ADP_01a_1` = 20.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ADP_01a_2` = 5.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ADP_01a_3` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-ADP-01b | Poin smart money 1: akumulasi ≥ 20 tetapi belum mengungguli pasar | `R_ADP_01b_1` = 20.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ADP_01b_2` = 5.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ADP_01b_3` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-ADP-01c | Poin smart money 0: akumulasi < 20 | `R_ADP_01c_1` = 20.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ADP_01c_2` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-HOR-S1 | Skor SEKARANG = Σ bobot × (teknikal, bandar, sentimen, likuiditas, risiko, kontrarian) | `W_S_BDR` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_S_KON` = 2.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_S_LIK` = 0.5 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_S_RISK` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_S_SEN` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_S_TEK` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-S2 | Masuk rekomendasi SEKARANG bila skor ≥ ambang | `AMBANG_SEKARANG` = 9.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |

## Warren Buffett — Kualitas bisnis & kontrarian
*Pakar global.* Surat tahunan Berkshire Hathaway; op-ed NYT 17 Okt 2008 Buy American. I Am.

### PR_BUFFETT_KUALITAS (Pakar, Fundamental)
**Prinsip:** Bisnis bagus: ROE tinggi secara konsisten, utang kecil, margin tinggi (moat).  
**Beda dari pengetahuan umum:** Yang dicari kualitas bisnis, bukan sekadar murah.  
**Sumber:** Surat pemegang saham Berkshire Hathaway https://www.berkshirehathaway.com/letters/letters.html

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-FUND-01a | Poin ROE: roe ∈ [R_FUND_01_BATAS2, +inf) → poinROE 2 | `R_FUND_01_BATAS2` = 15.0 · Nilai dari sumber pakar<br>`R_FUND_01a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-01b | Poin ROE: roe ∈ [R_FUND_01_BATAS1, R_FUND_01_BATAS2) → poinROE 1 | `R_FUND_01_BATAS1` = 8.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_01_BATAS2` = 15.0 · Nilai dari sumber pakar<br>`R_FUND_01b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-01c | Poin ROE: roe ∈ [-inf, R_FUND_01_BATAS1) → poinROE 0 | `R_FUND_01_BATAS1` = 8.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_01c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-02a | Poin solvabilitas non-bank (DER): der ∈ [-inf, R_FUND_02_BATAS1) → poinSolvabilitas 2 | `R_FUND_02_BATAS1` = 0.5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_02a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-02b | Poin solvabilitas non-bank (DER): der ∈ [R_FUND_02_BATAS1, R_FUND_02_BATAS2) → poinSolvabilitas 1 | `R_FUND_02_BATAS1` = 0.5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_02_BATAS2` = 1.5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_02b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-02c | Poin solvabilitas non-bank (DER): der ∈ [R_FUND_02_BATAS2, +inf) → poinSolvabilitas 0 | `R_FUND_02_BATAS2` = 1.5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_02c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-04a | Poin margin non-bank (NPM): npm ∈ [R_FUND_04_BATAS2, +inf) → poinMargin 2 | `R_FUND_04_BATAS2` = 15.0 · Nilai dari sumber pakar<br>`R_FUND_04a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-04b | Poin margin non-bank (NPM): npm ∈ [R_FUND_04_BATAS1, R_FUND_04_BATAS2) → poinMargin 1 | `R_FUND_04_BATAS1` = 5.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_04_BATAS2` = 15.0 · Nilai dari sumber pakar<br>`R_FUND_04b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-04c | Poin margin non-bank (NPM): npm ∈ [-inf, R_FUND_04_BATAS1) → poinMargin 0 | `R_FUND_04_BATAS1` = 5.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_04c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-05a | Poin margin bank (NIM): nim ∈ [R_FUND_05_BATAS2, +inf) → poinMargin 2 | `R_FUND_05_BATAS2` = 5.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_05a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-05b | Poin margin bank (NIM): nim ∈ [R_FUND_05_BATAS1, R_FUND_05_BATAS2) → poinMargin 1 | `R_FUND_05_BATAS1` = 3.5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_05_BATAS2` = 5.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_05b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-05c | Poin margin bank (NIM): nim ∈ [-inf, R_FUND_05_BATAS1) → poinMargin 0 | `R_FUND_05_BATAS1` = 3.5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_05c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-BUF-01 | Bisnis berkualitas (non-bank): ROE tinggi, utang kecil, margin tinggi | `BUF_DER_MAKS` = 0.5 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`BUF_NPM_MIN` = 10.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`BUF_ROE_MIN` = 15.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-BUF-02 | Bank berkualitas: ROE tinggi & kredit macet rendah | `BUF_NPL_MAKS` = 2.5 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`BUF_ROE_MIN` = 15.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-T1 | Skor TAHUNAN = Σ bobot × (fundamental, valuasi, sektor EV, risiko, dividen, poin pakar nilai) | `W_T_DIV` = 2.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_FUN` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_KON` = 2.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_PKR` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_RISK` = 1.5 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_SEK` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_VAL` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-T2 | Masuk rekomendasi TAHUNAN bila skor ≥ ambang | `AMBANG_TAHUNAN` = 12.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |

### PR_BUFFETT_KONTRARIAN (Pakar, Sentimen)
**Prinsip:** Be fearful when others are greedy, and greedy when others are fearful.  
**Beda dari pengetahuan umum:** Sentimen negatif pada bisnis berkualitas adalah peluang, bukan alasan menjual.  
**Sumber:** Buffett, Buy American. I Am. (NYT, 17 Okt 2008) https://www.nytimes.com/2008/10/17/opinion/17buffett.html

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-BUF-03 | Greedy when others are fearful: bisnis berkualitas yang diberitakan negatif | - |
| R-BUF-04 | Greedy when others are fearful: bisnis berkualitas & murah saat pesimisme media pasar tinggi | - |
| R-HOR-K0a | Poin pasar pesimis = 1 bila porsi berita negatif ≥ batas Tetlock | `TETLOCK_PESIMIS` = 60.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-K0b | Poin pasar pesimis = 0 bila di bawah batas | `TETLOCK_PESIMIS` = 60.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-K1 | Poin kontrarian emiten = poin pasar pesimis bila fundamental kuat & murah | `KON_FUND_MIN` = 7 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`KON_VAL_MIN` = 2 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-K2 | Poin kontrarian = 0 bila fundamental di bawah batas | `KON_FUND_MIN` = 7 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-K3 | Poin kontrarian = 0 bila valuasi di bawah batas | `KON_VAL_MIN` = 2 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |

## Paul C. Tetlock — Sentimen media
*Akademisi global.* Giving Content to Investor Sentiment (J. Finance 2007).

### PR_TETLOCK_MEDIA (Pakar, Sentimen)
**Prinsip:** Pesimisme media yang tinggi menekan harga dalam jangka pendek lalu harga kembali ke fundamental.  
**Beda dari pengetahuan umum:** Tekanan berita negatif pada emiten berkualitas adalah peluang jangka pendek.  
**Sumber:** Tetlock (2007), Journal of Finance 62(3) https://www.columbia.edu/~pt2238/papers/Tetlock_Media_Sentiment_JF.pdf

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-SEN-01a | Poin sentimen emiten: skorSentimenEmiten ∈ [R_SEN_01_BATAS4, +inf) → skorSentimen 2 | `R_SEN_01_BATAS4` = 0.3 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_01a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-SEN-01b | Poin sentimen emiten: skorSentimenEmiten ∈ [R_SEN_01_BATAS3, R_SEN_01_BATAS4) → skorSentimen 1 | `R_SEN_01_BATAS3` = 0.1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_01_BATAS4` = 0.3 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_01b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-SEN-01c | Poin sentimen emiten: skorSentimenEmiten ∈ [R_SEN_01_BATAS2, R_SEN_01_BATAS3) → skorSentimen 0 | `R_SEN_01_BATAS2` = -0.1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_01_BATAS3` = 0.1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_01c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-SEN-01d | Poin sentimen emiten: skorSentimenEmiten ∈ [R_SEN_01_BATAS1, R_SEN_01_BATAS2) → skorSentimen -1 | `R_SEN_01_BATAS1` = -0.3 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_01_BATAS2` = -0.1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_01d_1` = -1 · Poin skor desain tim (perlu validasi pakar) |
| R-SEN-01e | Poin sentimen emiten: skorSentimenEmiten ∈ [-inf, R_SEN_01_BATAS1) → skorSentimen -2 | `R_SEN_01_BATAS1` = -0.3 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_01e_1` = -2 · Poin skor desain tim (perlu validasi pakar) |
| R-SEN-02 | Sentimen positif ≥ 0,2 | `R_SEN_02_1` = 0.2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-SEN-03 | Sentimen negatif ≤ -0,2 | `R_SEN_03_1` = -0.2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-SEN-05a | Poin sentimen sektor: skorSentimenSektor ∈ [R_SEN_05_BATAS4, +inf) → poinSentimenSektor 2 | `R_SEN_05_BATAS4` = 0.3 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_05a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-SEN-05b | Poin sentimen sektor: skorSentimenSektor ∈ [R_SEN_05_BATAS3, R_SEN_05_BATAS4) → poinSentimenSektor 1 | `R_SEN_05_BATAS3` = 0.1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_05_BATAS4` = 0.3 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_05b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-SEN-05c | Poin sentimen sektor: skorSentimenSektor ∈ [R_SEN_05_BATAS2, R_SEN_05_BATAS3) → poinSentimenSektor 0 | `R_SEN_05_BATAS2` = -0.1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_05_BATAS3` = 0.1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_05c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-SEN-05d | Poin sentimen sektor: skorSentimenSektor ∈ [R_SEN_05_BATAS1, R_SEN_05_BATAS2) → poinSentimenSektor -1 | `R_SEN_05_BATAS1` = -0.3 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_05_BATAS2` = -0.1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_05d_1` = -1 · Poin skor desain tim (perlu validasi pakar) |
| R-SEN-05e | Poin sentimen sektor: skorSentimenSektor ∈ [-inf, R_SEN_05_BATAS1) → poinSentimenSektor -2 | `R_SEN_05_BATAS1` = -0.3 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_05e_1` = -2 · Poin skor desain tim (perlu validasi pakar) |
| R-BUF-04 | Greedy when others are fearful: bisnis berkualitas & murah saat pesimisme media pasar tinggi | - |
| R-TET-01 | Pesimisme media pasar tinggi (porsi berita negatif 30 hari) | `TETLOCK_PESIMIS` = 60.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-TET-02 | Reversi ke fundamental: tekanan media pada emiten berkualitas & murah = peluang jangka pendek | - |
| R-HOR-K0a | Poin pasar pesimis = 1 bila porsi berita negatif ≥ batas Tetlock | `TETLOCK_PESIMIS` = 60.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-K0b | Poin pasar pesimis = 0 bila di bawah batas | `TETLOCK_PESIMIS` = 60.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-K1 | Poin kontrarian emiten = poin pasar pesimis bila fundamental kuat & murah | `KON_FUND_MIN` = 7 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`KON_VAL_MIN` = 2 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-K2 | Poin kontrarian = 0 bila fundamental di bawah batas | `KON_FUND_MIN` = 7 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-K3 | Poin kontrarian = 0 bila valuasi di bawah batas | `KON_VAL_MIN` = 2 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |

## William J. O'Neil — CAN SLIM & cut loss
*Pakar global.* How to Make Money in Stocks (1988).

### PR_ONEIL_CANSLIM (Pakar, Pertumbuhan & momentum)
**Prinsip:** CAN SLIM: pertumbuhan EPS tinggi (≥25%), volume besar saat breakout, kekuatan relatif, dan sponsor institusi (likuiditas).  
**Beda dari pengetahuan umum:** Saham pemimpin dibeli saat dekat harga tertinggi, bukan saat paling murah.  
**Sumber:** O'Neil, How to Make Money in Stocks (1988) https://en.wikipedia.org/wiki/CAN_SLIM

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-TEK-04a | Poin volume: rasioVolume ∈ [R_TEK_04_BATAS1, +inf) → poinVolume 1 | `R_TEK_04_BATAS1` = 1.5 · Nilai dari sumber pakar<br>`R_TEK_04a_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-TEK-04b | Poin volume: rasioVolume ∈ [-inf, R_TEK_04_BATAS1) → poinVolume 0 | `R_TEK_04_BATAS1` = 1.5 · Nilai dari sumber pakar<br>`R_TEK_04b_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-TEK-05 | Lonjakan volume ≥ 2× rata-rata | `R_TEK_05_1` = 2.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-EMT-02a | Poin likuiditas (nilai transaksi harian): likuiditasHarianM ∈ [R_EMT_02_BATAS2, +inf) → poinLikuiditas 2 | `R_EMT_02_BATAS2` = 100.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_EMT_02a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-EMT-02b | Poin likuiditas (nilai transaksi harian): likuiditasHarianM ∈ [R_EMT_02_BATAS1, R_EMT_02_BATAS2) → poinLikuiditas 1 | `R_EMT_02_BATAS1` = 20.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_EMT_02_BATAS2` = 100.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_EMT_02b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-EMT-02c | Poin likuiditas (nilai transaksi harian): likuiditasHarianM ∈ [-inf, R_EMT_02_BATAS1) → poinLikuiditas 0 | `R_EMT_02_BATAS1` = 20.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_EMT_02c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-RS-01 | Kekuatan relatif = perubahan 20 hari − perubahan IHSG 1 bulan | - |
| R-RS-02 | Mengungguli pasar ≥ +5 pp | `R_RS_02_1` = 5.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-RS-03 | Kalah dari pasar ≤ -5 pp | `R_RS_03_1` = -5.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-ADP-01a | Poin smart money 2: akumulasi ≥ 20 & mengungguli pasar ≥ 5 | `R_ADP_01a_1` = 20.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ADP_01a_2` = 5.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ADP_01a_3` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-ADP-01b | Poin smart money 1: akumulasi ≥ 20 tetapi belum mengungguli pasar | `R_ADP_01b_1` = 20.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ADP_01b_2` = 5.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ADP_01b_3` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-ADP-01c | Poin smart money 0: akumulasi < 20 | `R_ADP_01c_1` = 20.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ADP_01c_2` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-ONL-01 | Poin CAN SLIM = 1 bila pertumbuhan EPS ≥ batas | `ONEIL_EPS_MIN` = 25.0 · Nilai dari sumber pakar |
| R-ONL-02 | Poin CAN SLIM = 0 bila pertumbuhan EPS < batas | `ONEIL_EPS_MIN` = 25.0 · Nilai dari sumber pakar |
| R-ONL-03 | Kandidat CAN SLIM: EPS tumbuh tinggi + volume breakout + tren naik + mengungguli pasar | `ONEIL_EPS_MIN` = 25.0 · Nilai dari sumber pakar<br>`ONEIL_VOL_MIN` = 1.4 · Nilai dari sumber pakar |
| R-HOR-B1 | Skor BULANAN = Σ bobot × (fundamental, teknikal, bandar, sentimen, sektor EV, risiko, CAN SLIM) | `W_B_BDR` = 0.8 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_B_CAN` = 2.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_B_FUN` = 0.5 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_B_RISK` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_B_SEK` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_B_SEN` = 0.5 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_B_TEK` = 0.8 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-B2 | Masuk rekomendasi BULANAN bila skor ≥ ambang | `AMBANG_BULANAN` = 12.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |

### PR_ONEIL_CUTLOSS (Pakar, Manajemen risiko)
**Prinsip:** Selalu jual bila harga turun 7-8% dari harga beli, tanpa pengecualian; jangan average down.  
**Beda dari pengetahuan umum:** Menahan saham rugi sambil berharap adalah kesalahan terbesar.  
**Sumber:** O'Neil, How to Make Money in Stocks (1988) https://en.wikipedia.org/wiki/CAN_SLIM

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-ONL-04 | Batas cut loss O'Neil = harga × (1 − batas %) | `ONEIL_CUTLOSS` = 8.0 · Nilai dari sumber pakar |

## OJK & BEI — Ketentuan resmi
*Regulator.* Ketentuan prudensial bank, free float, dan kesesuaian profil risiko nasabah.

### PR_OJK_BANK (Regulasi, Fundamental)
**Prinsip:** Ketentuan prudensial bank: NPL maksimal 5% dan KPMM/CAR minimum.  
**Beda dari pengetahuan umum:** Ketentuan baku regulator.  
**Sumber:** POJK tentang Penilaian Tingkat Kesehatan Bank https://www.ojk.go.id

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-FUND-03a | Poin solvabilitas bank (NPL): npl ∈ [-inf, R_FUND_03_BATAS1) → poinSolvabilitas 2 | `R_FUND_03_BATAS1` = 2.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_03a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-03b | Poin solvabilitas bank (NPL): npl ∈ [R_FUND_03_BATAS1, R_FUND_03_BATAS2) → poinSolvabilitas 1 | `R_FUND_03_BATAS1` = 2.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_03_BATAS2` = 3.5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_03b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-03c | Poin solvabilitas bank (NPL): npl ∈ [R_FUND_03_BATAS2, +inf) → poinSolvabilitas 0 | `R_FUND_03_BATAS2` = 3.5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_03c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-08a | Poin permodalan bank (CAR): car ∈ [R_FUND_08_BATAS2, +inf) → poinKualitas 2 | `R_FUND_08_BATAS2` = 20.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_08a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-08b | Poin permodalan bank (CAR): car ∈ [R_FUND_08_BATAS1, R_FUND_08_BATAS2) → poinKualitas 1 | `R_FUND_08_BATAS1` = 15.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_08_BATAS2` = 20.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_08b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-08c | Poin permodalan bank (CAR): car ∈ [-inf, R_FUND_08_BATAS1) → poinKualitas 0 | `R_FUND_08_BATAS1` = 15.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_08c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-RISK-02a | Permodalan bank & penalti risiko: car ∈ [-inf, R_RISK_02_BATAS1) → penaltiRisiko -5 BankModalLemah | `R_RISK_02_BATAS1` = 12.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_RISK_02a_1` = -5 · Poin skor desain tim (perlu validasi pakar) |
| R-RISK-02b | Permodalan bank & penalti risiko: car ∈ [R_RISK_02_BATAS1, +inf) → penaltiRisiko 0 | `R_RISK_02_BATAS1` = 12.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_RISK_02b_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-RISK-03 | Bank NPL > 5% → modal lemah (batas OJK) | `R_RISK_03_1` = 5.0 · Nilai dari sumber pakar |

### PR_BEI_FREEFLOAT (Regulasi, Tata kelola)
**Prinsip:** Ketentuan free float minimum dan pemantauan saham dengan konsentrasi kepemilikan tinggi.  
**Beda dari pengetahuan umum:** Ketentuan baku regulator.  
**Sumber:** Peraturan Pencatatan BEI I-A; reformasi free float OJK 2026 https://www.idx.co.id

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-GOV-01 | Free float < 15% → risiko HSC/dikeluarkan indeks | `R_GOV_01_1` = 15.0 · Nilai dari sumber pakar |
| R-GOV-06 | Rencana BEI keluarkan HSC aktif → emiten free float rendah tertekan | - |
| R-LKH-03 | Tata kelola nomor satu: tanpa indikasi manipulasi laba & free float memenuhi ketentuan | `BEI_FREEFLOAT_MIN` = 15.0 · Ketentuan regulator (verifikasi aturan terbaru BEI)<br>`BENEISH_AMBANG` = -1.78 · Nilai dari sumber pakar |

### PR_OJK_SUITABILITY (Regulasi, Profil investor)
**Prinsip:** Produk yang direkomendasikan harus sesuai profil risiko dan horizon nasabah.  
**Beda dari pengetahuan umum:** Ketentuan baku regulator.  
**Sumber:** POJK perlindungan konsumen sektor jasa keuangan https://www.ojk.go.id

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-PRF-04 | Rekomendasi persona konservatif | - |
| R-PRF-05 | Rekomendasi persona moderat (hanya sektor bullish) | - |
| R-PRF-06 | Rekomendasi persona agresif horizon pendek (swing) | - |
| R-PRF-07 | Rekomendasi scalper intraday | - |
| R-PRF-08 | Persona moderat: top pick adaptif tanpa konflik | - |
| R-PRF-09 | Persona konservatif: akumulasi bertahap pada emiten berdividen | - |

## Peter Lynch — Pertumbuhan wajar (PEG)
*Pakar global.* One Up on Wall Street (1989).

### PR_LYNCH_PEG (Pakar, Valuasi)
**Prinsip:** PER yang wajar kira-kira sama dengan laju pertumbuhan laba; PEG ≤ 1 menarik, PEG ≥ 2 mahal.  
**Beda dari pengetahuan umum:** PER tinggi tidak otomatis mahal bila laba tumbuh lebih cepat.  
**Sumber:** Lynch, One Up on Wall Street (1989) https://en.wikipedia.org/wiki/One_Up_On_Wall_Street

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-LYN-01 | PEG = PER ÷ pertumbuhan EPS (%) | - |
| R-LYN-02 | PEG ≤ batas menarik → poin 1 | `LYNCH_PEG_MENARIK` = 1.0 · Nilai dari sumber pakar |
| R-LYN-03 | PEG > batas menarik → poin 0 | `LYNCH_PEG_MENARIK` = 1.0 · Nilai dari sumber pakar |
| R-LYN-04 | PEG ≥ batas mahal | `LYNCH_PEG_MAHAL` = 2.0 · Nilai dari sumber pakar |
| R-LYN-05 | Laba tidak tumbuh → poin 0 | - |
| R-LYN-06 | Merugi → poin 0 | - |
| R-LYN-07 | BEDA DARI UMUM: mahal menurut PER band, tetapi wajar menurut pertumbuhan (PEG) | - |
| R-HOR-00 | Poin pakar nilai = poin LKH + poin Graham + poin Lynch | - |

### PR_LYNCH_LABA (Pakar, Fundamental)
**Prinsip:** Dalam jangka panjang harga saham mengikuti laba; revisi dan pertumbuhan laba lebih penting dari berita.  
**Beda dari pengetahuan umum:** Saham murah yang labanya direvisi turun adalah peringatan.  
**Sumber:** Lynch, One Up on Wall Street (1989) https://en.wikipedia.org/wiki/One_Up_On_Wall_Street

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-FUND-06a | Poin pertumbuhan EPS: pertumbuhanEPS ∈ [R_FUND_06_BATAS2, +inf) → poinPertumbuhan 2 | `R_FUND_06_BATAS2` = 15.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_06a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-06b | Poin pertumbuhan EPS: pertumbuhanEPS ∈ [R_FUND_06_BATAS1, R_FUND_06_BATAS2) → poinPertumbuhan 1 | `R_FUND_06_BATAS1` = 0.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_06_BATAS2` = 15.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_06b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-06c | Poin pertumbuhan EPS: pertumbuhanEPS ∈ [-inf, R_FUND_06_BATAS1) → poinPertumbuhan 0 | `R_FUND_06_BATAS1` = 0.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_06c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-REV-01 | Revisi konsensus naik ≥ 5% | `R_REV_01_1` = 5.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-REV-02 | Revisi konsensus turun ≥ 5% | `R_REV_02_1` = -5.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-REV-03 | Celah ekspektasi positif: revisi naik + undervalued + teknikal belum bereaksi (≤ 4) | `R_REV_03_1` = 4 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-REV-04 | Murah karena laba turun (peringatan dini value trap) | - |
| R-KON-13 | Murah karena laba turun → tunggu | - |

### PR_LYNCH_ORANGDALAM (Pakar, Tata kelola)
**Prinsip:** Orang dalam bisa menjual karena banyak alasan, tetapi membeli hanya karena satu alasan: harga akan naik.  
**Beda dari pengetahuan umum:** Pembelian orang dalam saat saham murah adalah sinyal kuat.  
**Sumber:** Lynch, One Up on Wall Street (1989) https://en.wikipedia.org/wiki/One_Up_On_Wall_Street

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-GOV-03 | Orang dalam membeli saat undervalued | `R_GOV_03_1` = 1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |

## Howard Marks — Siklus pasar & pemikiran probabilistik
*Pakar global.* Mastering the Market Cycle (2018); memo Oaktree.

### PR_MARKS_SIKLUS (Pakar, Siklus & skenario)
**Prinsip:** Pikirkan rentang kemungkinan hasil, bukan satu ramalan; sejarah berima melalui siklus.  
**Beda dari pengetahuan umum:** Keputusan diambil dari ekspektasi lintas skenario, bukan skenario dasar saja.  
**Sumber:** Marks, Mastering the Market Cycle (2018) https://www.oaktreecapital.com/insights/memos

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-SKN-01 | Skenario aktif dipilih (statusAktif = 1) | - |
| R-SEK-09 | Penilaian di skenario aktif | - |
| R-SEK-10 | Skor outlook sektor mengikuti skenario aktif | - |
| R-CBR-01 | Skor kemiripan = 20 - Σ bobot × /fitur skenario - fitur kasus/ (bobot Fed, minyak, USD = 2) | `R_CBR_01_1` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_CBR_01_2` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_CBR_01_3` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_CBR_01_7` = 20 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-CBR-02 | Periode analog bila kemiripan ≥ 13 | `R_CBR_02_1` = 13 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-CBR-03 | Sektor pemenang periode analog → preseden historis | - |
| R-ROB-01 | Skor ekspektasi probabilistik = Σ p(skenario) × skor outlook; upside = Bull − Base; downside = Base − Bear | - |
| R-ROB-02 | Robust: Base ≥ 7, Bull ≥ 7, Bear ≥ 2 | `R_ROB_02_1` = 7 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ROB_02_2` = 7 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ROB_02_3` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-ROB-03 | Asimetri positif: upside ≥ 1,5 × downside & ekspektasi ≥ 2 | `R_ROB_03_2` = 1.5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ROB_03_3` = 2.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-ROB-04 | Sektor inti (core): bullish di skenario aktif & robust lintas skenario | - |
| R-ROB-05 | Sektor satelit: asimetri positif + peluang kontrarian | - |
| R-ROB-06a | Kontribusi sektor berbasis ekspektasi probabilistik = 4 | `R_ROB_06_BATAS3` = 10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ROB_06a_1` = 4 · Poin skor desain tim (perlu validasi pakar) |
| R-ROB-06b | Kontribusi sektor berbasis ekspektasi probabilistik = 2 | `R_ROB_06_BATAS2` = 6.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ROB_06_BATAS3` = 10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ROB_06b_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-ROB-06c | Kontribusi sektor berbasis ekspektasi probabilistik = 0 | `R_ROB_06_BATAS1` = 2.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ROB_06_BATAS2` = 6.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ROB_06c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-ROB-06d | Kontribusi sektor berbasis ekspektasi probabilistik = -3 | `R_ROB_06_BATAS1` = 2.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ROB_06d_1` = -3 · Poin skor desain tim (perlu validasi pakar) |

## William Hartanto — Bandarmology vs teknikal
*Praktisi Indonesia.* Penulis The Tao of Bandarmology dan Bandarmology vs Teknikal.

### PR_HARTANTO_BANDARTEKNIKAL (Pakar, Bandarmology)
**Prinsip:** Sinyal teknikal baru dipercaya bila dikonfirmasi aksi bandar; pola bullish saat bandar distribusi adalah jebakan.  
**Beda dari pengetahuan umum:** Pola chart bagus bisa berbahaya (bull trap) bila bandar menjual.  
**Sumber:** William Hartanto, Bandarmology vs Teknikal; The Tao of Bandarmology https://www.gramedia.com/products/bandarmology-vs-teknikal

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-TEK-07 | Pola chart bullish terkonfirmasi akumulasi bandar | - |
| R-TEK-08 | Candlestick bullish terkonfirmasi akumulasi bandar | - |
| R-TEK-09 | Pola bearish terkonfirmasi distribusi (acc/dist ≤ -10) | `R_TEK_09_1` = -10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-TEK-10 | Candlestick bearish + downtrend | - |
| R-EMT-06 | Keyakinan tinggi: top pick + akumulasi bandar + fundamental kuat | - |
| R-GOV-04 | Indikasi saham gorengan: free float < 20%, volume ≥ 3×, ARA ≥ 2 kali/5 hari, top-3 broker ≥ 60% | `R_GOV_04_1` = 20.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_GOV_04_2` = 3.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_GOV_04_3` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_GOV_04_4` = 60.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-GOV-05 | Risiko pump & dump: gorengan + overvalued + RSI ≥ 80 | `R_GOV_05_1` = 80.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-GOV-07 | Pump & dump → hindari | - |
| R-KON-10 | Fundamental kuat tetapi bandar distribusi | - |
| R-KON-11 | Tren naik tanpa fundamental | - |
| R-KON-12 | Sentimen positif tetapi bandar distribusi | - |
| R-HRT-01 | POLA BERBAHAYA: pola bullish saat bandar distribusi = bull trap | - |
| R-HRT-02 | BEDA DARI UMUM: pola bearish saat bandar akumulasi = bear trap (peluang) | - |
| R-HRT-03 | Bull trap → hindari | - |

## Dario Caldara & Matteo Iacoviello — Risiko geopolitik (GPR)
*Akademisi global (Federal Reserve).* Measuring Geopolitical Risk (American Economic Review 2022).

### PR_CI_GPR (Pakar, Geopolitik)
**Prinsip:** Risiko geopolitik tinggi mendahului turunnya investasi, harga saham, dan lapangan kerja serta memperbesar risiko penurunan ekonomi.  
**Beda dari pengetahuan umum:** Ancaman geopolitik sudah berdampak sebelum perang benar-benar terjadi.  
**Sumber:** Caldara & Iacoviello (2022), American Economic Review 112(4) https://www.matteoiacoviello.com/gpr.htm

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-GEO-01 | Peristiwa aktif bila dikonfirmasi berita kredibel (≥ 0,7) berumur ≤ 180 hari | `R_GEO_01_1` = 0.7 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_GEO_01_2` = 180 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-GEO-02 | Kebijakan domestik yang masih berjalan selalu aktif | - |
| R-GEO-03 | Hop-1: peristiwa aktif memicu node transmisi | - |
| R-GEO-04 | Hop-n: propagasi kausal antar node transmisi (multi-hop) | - |
| R-GEO-05 | Provenans geopolitik: node yang dipicu peristiwa global aktif | - |
| R-GEO-06 | Provenans geopolitik diturunkan sepanjang rantai kausal aktif | - |
| R-GEO-07 | Tailwind sektor dari node aktif | - |
| R-GEO-08 | Headwind sektor dari node aktif | - |
| R-GEO-09 | Peluang kontrarian (diskon teknikal/pasif) | - |
| R-GEO-10 | Sektor diuntungkan geopolitik | - |
| R-GEO-11 | Sektor dirugikan geopolitik | - |
| R-GPR-01 | GPR global tinggi → risk-off global & permintaan safe haven emas aktif | `CI_GPR_TINGGI` = 130.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-GPR-02 | GPR global ekstrem → premi risiko minyak aktif | `CI_GPR_EKSTREM` = 200.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-GPR-03 | Subindeks ancaman tinggi: dampak terjadi sebelum perang (threats) | `CI_GPR_ANCAMAN` = 150.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |

## George Soros — Refleksivitas
*Pakar global.* The Alchemy of Finance (1987).

### PR_SOROS_REFLEKSIVITAS (Pakar, Sentimen)
**Prinsip:** Refleksivitas: persepsi pasar mengubah fundamental dan sebaliknya; reaksi harga terhadap berita lebih penting dari beritanya.  
**Beda dari pengetahuan umum:** Berita buruk yang tidak menjatuhkan harga adalah sinyal kuat (priced-in).  
**Sumber:** Soros, The Alchemy of Finance (1987) https://en.wikipedia.org/wiki/The_Alchemy_of_Finance

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-REF-01 | Berita buruk priced-in: sentimen negatif, mengungguli pasar, bandar akumulasi | `R_REF_01_1` = 5.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_REF_01_2` = 10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-REF-02 | Sell the news: sentimen positif, kalah dari pasar, bandar distribusi | `R_REF_02_2` = -10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |

### PR_SOROS_TESIS (Pakar, Manajemen risiko)
**Prinsip:** Setiap tesis punya cacat; tetapkan kondisi yang membuktikan tesis salah dan keluar ketika terjadi.  
**Beda dari pengetahuan umum:** Pakar tahu kapan dirinya salah; pemula terus mencari pembenaran.  
**Sumber:** Soros, The Alchemy of Finance (1987) https://en.wikipedia.org/wiki/The_Alchemy_of_Finance

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-TES-01 | Tesis gugur: indikator di bawah ambang invalidasi bawah | - |
| R-TES-02 | Tesis gugur: indikator di atas ambang invalidasi atas | - |
| R-TES-03 | Tesis valid: indikator di dalam rentang | - |
| R-TES-04 | Buffer ke batas bawah (%) | - |
| R-TES-05 | Buffer ke batas atas (%) | `R_TES_05_1` = 100000000.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-TES-06 | Tesis rapuh: buffer bawah < 10% | `R_TES_06_1` = 10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-TES-07 | Tesis rapuh: buffer atas < 10% | `R_TES_07_1` = 10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-TES-08 | Tesis kontrarian terpicu: indikator di bawah ambang pemicu | - |
| R-TES-09 | Tesis gugur → sektor dipantau ketat | - |
| R-TES-10 | Tesis rapuh → sektor dipantau ketat | - |

## Mark Minervini — Trend template (stage 2)
*Pakar global.* Trade Like a Stock Market Wizard (2013).

### PR_MINERVINI_TREND (Pakar, Teknikal)
**Prinsip:** Trend template: harga di atas MA50/MA200, MA50 > MA200, harga dalam 25% dari tertinggi 52 minggu dan minimal 30% di atas terendah 52 minggu.  
**Beda dari pengetahuan umum:** Saham fallen angel yang jauh dari puncak dihindari walau tampak murah.  
**Sumber:** Minervini, Trade Like a Stock Market Wizard (2013) https://www.chartmill.com/documentation/stock-screener/technical-analysis-trading-strategies/496-Mark-Minervini-Trend-Template-A-Step-by-Step-Guide-for-Beginners

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-TEK-01a | Tren naik penuh: harga > MA50, harga > MA200, MA50 > MA200 → 3 poin | `R_TEK_01a_4` = 3 · Poin skor desain tim (perlu validasi pakar) |
| R-TEK-01b | Pullback dalam uptrend: harga > MA200, harga < MA50 → 2 poin | `R_TEK_01b_3` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-TEK-01c | Pemulihan awal: harga > MA50 & MA200 tetapi MA50 < MA200 (menuju golden cross) → 2 poin | `R_TEK_01c_4` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-TEK-01d | Rebound di bawah MA200: harga > MA50, harga < MA200 → 1 poin | `R_TEK_01d_3` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-TEK-01e | Downtrend: harga < MA50 & < MA200 → 0 poin | `R_TEK_01e_3` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-MIN-01 | Trend template: tren naik + dekat puncak 52 minggu + jauh dari dasar 52 minggu | `MIN_JARAK_HIGH` = -25.0 · Nilai dari sumber pakar<br>`MIN_JARAK_LOW` = 30.0 · Nilai dari sumber pakar |
| R-MIN-02 | Fallen angel: harga jauh di bawah puncak 52 minggu → dihindari trader momentum | `MIN_JARAK_HIGH` = -25.0 · Nilai dari sumber pakar |
| R-MIN-03 | KONFLIK ANTAR-PAKAR: murah bagi value investor, berbahaya bagi momentum trader | - |
| R-HOR-B1 | Skor BULANAN = Σ bobot × (fundamental, teknikal, bandar, sentimen, sektor EV, risiko, CAN SLIM) | `W_B_BDR` = 0.8 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_B_CAN` = 2.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_B_FUN` = 0.5 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_B_RISK` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_B_SEK` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_B_SEN` = 0.5 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_B_TEK` = 0.8 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-B2 | Masuk rekomendasi BULANAN bila skor ≥ ambang | `AMBANG_BULANAN` = 12.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |

## Ellen May — Psikologi trading & manajemen risiko
*Praktisi Indonesia.* Penulis Smart Traders Not Gamblers; pendiri Ellen May Institute/Emtrade.

### PR_ELLEN_RISIKO (Pakar, Manajemen risiko)
**Prinsip:** Five golden rules: mulai kecil, punya trading plan, tetapkan titik cut loss sebelum masuk dan disiplin menjalankannya.  
**Beda dari pengetahuan umum:** Pemula menunda cut loss; pakar menentukan batas rugi sebelum membeli.  
**Sumber:** CNBC Indonesia, 5 Okt 2019 https://www.cnbcindonesia.com/market/20191005185036-17-104715/ini-tips-agar-tak-buntung-main-saham-dari-ellen-may

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-SIG-05 | Stop loss & take profit untuk sinyal entry (SL = H - 2×ATR, TP = H + 3×ATR) | `R_SIG_05_1` = 2.0 · Nilai dari sumber pakar<br>`R_SIG_05_2` = 3.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-SIG-06 | Stop loss & take profit untuk buy on weakness | `R_SIG_06_1` = 2.0 · Nilai dari sumber pakar<br>`R_SIG_06_2` = 3.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-PAS-07 | Zona akumulasi tetapi dasar belum terkonfirmasi → akumulasi bertahap | - |
| R-KAP-04 | Tangga harga tranche: T1 = harga, T2 = harga − 2×ATR, T3 = harga − 4×ATR | `R_KAP_04_1` = 2.0 · Nilai dari sumber pakar<br>`R_KAP_04_2` = 4.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-ELM-02 | Start small: ukuran posisi pemula = ukuran maksimum × porsi pemula | `ELLEN_START_SMALL` = 0.5 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-S1 | Skor SEKARANG = Σ bobot × (teknikal, bandar, sentimen, likuiditas, risiko, kontrarian) | `W_S_BDR` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_S_KON` = 2.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_S_LIK` = 0.5 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_S_RISK` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_S_SEN` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_S_TEK` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-S2 | Masuk rekomendasi SEKARANG bila skor ≥ ambang | `AMBANG_SEKARANG` = 9.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |

### PR_ELLEN_BLUECHIP (Pakar, Fundamental)
**Prinsip:** Jangan buru-buru menjual blue chip berfundamental kuat saat harganya turun.  
**Beda dari pengetahuan umum:** Saat harga turun pemula panik menjual; pakar membedakan penurunan harga dari penurunan kualitas.  
**Sumber:** Bisnis.com, 7 Okt 2021 https://market.bisnis.com/read/20211007/7/1451809/tips-cerdas-investasi-ala-ellen-may-jangan-buru-buru-jual-saham-blue-chips

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-SIG-03 | Buy on weakness: fundamental kuat, pullback dalam uptrend, RSI < 50, acc/dist ≥ 10 | `R_SIG_03_1` = 50.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SIG_03_2` = 10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-ELM-01 | Jangan panic sell: blue chip berfundamental kuat yang sedang turun | `ELLEN_BLUECHIP_MCAP` = 100.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`ELLEN_TURUN` = -10.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |

## Benjamin Graham — Value investing defensif
*Pakar global.* The Intelligent Investor (1949; ed. revisi 1973), bab 14.

### PR_GRAHAM_DEFENSIF (Pakar, Valuasi)
**Prinsip:** Investor defensif: PER × PBV tidak lebih dari 22,5 dan kondisi keuangan memadai.  
**Beda dari pengetahuan umum:** PER agak tinggi masih boleh bila PBV rendah, dan sebaliknya.  
**Sumber:** Graham, The Intelligent Investor, bab 14 https://en.wikipedia.org/wiki/The_Intelligent_Investor

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-FUND-09 | Skor fundamental = ROE + solvabilitas + margin + pertumbuhan + kualitas (0-10) | - |
| R-FUND-10a | Klasifikasi kesehatan fundamental: skorFundamental ∈ [R_FUND_10_BATAS2, +inf) →   FundamentalKuat | `R_FUND_10_BATAS2` = 8 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-FUND-10b | Klasifikasi kesehatan fundamental: skorFundamental ∈ [R_FUND_10_BATAS1, R_FUND_10_BATAS2) →   FundamentalSedang | `R_FUND_10_BATAS1` = 5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_10_BATAS2` = 8 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-FUND-10c | Klasifikasi kesehatan fundamental: skorFundamental ∈ [-inf, R_FUND_10_BATAS1) →   FundamentalLemah | `R_FUND_10_BATAS1` = 5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-GRA-01 | PER × PBV | - |
| R-GRA-02 | Lolos Graham number: PER × PBV ≤ batas → poin 1 | `GRAHAM_PERxPBV` = 22.5 · Nilai dari sumber pakar |
| R-GRA-03 | PER × PBV > batas → poin 0 | `GRAHAM_PERxPBV` = 22.5 · Nilai dari sumber pakar |
| R-GRA-04 | Merugi → poin 0 | - |
| R-HOR-00 | Poin pakar nilai = poin LKH + poin Graham + poin Lynch | - |

## Prof. Lukas Setia Atmaja — Investasi dividen
*Akademisi Indonesia.* Guru Besar Universitas Prasetiya Mulya; pendiri komunitas Hungry Stock.

### PR_LUKAS_DIVIDEN (Pakar, Dividen)
**Prinsip:** Untuk jangka panjang dan pensiunan, pilih saham yang dividennya berkelanjutan dan imbal hasilnya mengalahkan instrumen bebas risiko.  
**Beda dari pengetahuan umum:** Yield tinggi sesaat tidak cukup; payout harus berkelanjutan.  
**Sumber:** Kontan, Menjalankan strategi hidup dari dividen saham (19 Jul 2024) https://insight.kontan.co.id/news/menjalankan-strategi-hidup-dari-dividen-saham

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-FUND-12 | Dividen andalan: yield ≥ 6%, payout ≤ 90%, fundamental ≥ 5 | `R_FUND_12_1` = 6.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_12_2` = 90.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_12_3` = 5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-EMT-08 | Defensif berkualitas: sektor defensif + fundamental kuat + zona aman + yield ≥ 4% | `R_EMT_08_2` = 4.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-PRF-01 | Cocok konservatif: fundamental kuat, tanpa penalti, yield ≥ 5%, likuid | `R_PRF_01_2` = 5.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_PRF_01_3` = 50.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-LUK-01 | Dividen mengalahkan SBN & berkelanjutan → poin 1 | `LUKAS_DPR_MAKS` = 80.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-LUK-02 | Dividen di bawah yield SBN → poin 0 | - |
| R-LUK-03 | Payout terlalu tinggi → dividen tidak berkelanjutan, poin 0 | `LUKAS_DPR_MAKS` = 80.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-T1 | Skor TAHUNAN = Σ bobot × (fundamental, valuasi, sektor EV, risiko, dividen, poin pakar nilai) | `W_T_DIV` = 2.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_FUN` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_KON` = 2.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_PKR` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_RISK` = 1.5 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_SEK` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_T_VAL` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-T2 | Masuk rekomendasi TAHUNAN bila skor ≥ ambang | `AMBANG_TAHUNAN` = 12.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |

## Richard D. Wyckoff — Siklus akumulasi-distribusi
*Pakar global.* Metode Wyckoff (1930-an): akumulasi, mark-up, distribusi, mark-down.

### PR_WYCKOFF_FASE (Pakar, Bandarmology)
**Prinsip:** Pemain besar bergerak dalam siklus akumulasi, mark-up, distribusi, dan mark-down.  
**Beda dari pengetahuan umum:** Akumulasi terjadi saat harga masih lesu dan ritel menjual.  
**Sumber:** Ajaib, Bandarmologi: cerdas menyikapi aktivitas bandar https://ajaib.co.id/bandarmologi-cerdas-menyikapi-aktivitas-bandar-saham/

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-BDR-06 | Smart money divergence: bandar akumulasi saat harga turun & ritel jual (Wyckoff akumulasi) | `R_BDR_06_1` = 20.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-BDR-08 | Fase akumulasi: akumulasi di bawah MA200 | `R_BDR_08_1` = 20.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-BDR-09 | Fase mark-up: akumulasi + di atas MA200 + MA50 > MA200 | `R_BDR_09_1` = 10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-BDR-10 | Fase distribusi: bandar jual saat RSI tinggi | `R_BDR_10_1` = -10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_BDR_10_2` = 65.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-BDR-11 | Fase mark-down: bandar jual + di bawah MA200 | `R_BDR_11_1` = -10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-SIG-07 | Exit/take profit: overbought + distribusi | `R_SIG_07_1` = -10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-SIG-08 | Exit: konfirmasi pola bearish + asing distribusi | - |

### PR_WYCKOFF_KLIMAKS (Pakar, Bandarmology)
**Prinsip:** Selling climax: penurunan tajam dengan volume ekstrem dan jenuh jual menandai berakhirnya fase mark-down.  
**Beda dari pengetahuan umum:** Volume besar saat harga jatuh bisa tanda akhir penurunan, bukan awal.  
**Sumber:** Metode Wyckoff https://ajaib.co.id/bandarmologi-cerdas-menyikapi-aktivitas-bandar-saham/

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-KAP-01 | Kapitulasi emiten: volume ≥ 1,8×, RSI < 35, turun ≥ 15% sebulan | `R_KAP_01_1` = 1.8 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_KAP_01_2` = 35.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_KAP_01_3` = -15.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |

## John J. Murphy — Analisis intermarket
*Pakar global.* Intermarket Analysis (2004).

### PR_MURPHY_INTERMARKET (Pakar, Makro)
**Prinsip:** Pasar saham, obligasi, mata uang, dan premi risiko saling memimpin; dasar pasar dikonfirmasi oleh pasar lain.  
**Beda dari pengetahuan umum:** IHSG belum dianggap mendasar sebelum CDS dan rupiah membaik.  
**Sumber:** Murphy, Intermarket Analysis (2004) https://en.wikipedia.org/wiki/John_J._Murphy

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-PAS-05 | Dasar belum terkonfirmasi: CDS & rupiah belum membaik (memburuk atau datar) | - |
| R-PAS-06 | Divergensi intermarket bullish: CDS & rupiah membaik saat IHSG masih turun | `R_PAS_06_1` = -1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_PAS_06_2` = -1 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-PAS-08 | Kapitulasi + divergensi intermarket → akumulasi bertahap | - |
| R-GLB-02 | MSCI EM turun tajam → arus dana asing keluar dari emerging market | `MURPHY_EM_TURUN` = -5.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-GLB-03 | Indeks dolar AS kuat → tekanan pada rupiah & emerging market | `MURPHY_DXY_KUAT` = 105.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-GLB-04 | Harga tembaga anjlok → logam industri melemah (sinyal perlambatan) | `MURPHY_TEMBAGA_TURUN` = -8.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-GLB-05 | NASDAQ terkoreksi dalam → risk-off global | `MURPHY_NASDAQ_TURUN` = -8.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |

## Joel Greenblatt — Investasi berbasis katalis
*Pakar global.* You Can Be a Stock Market Genius (1997).

### PR_GREENBLATT_KATALIS (Pakar, Katalis)
**Prinsip:** Peristiwa khusus berjadwal (rebalancing indeks, keputusan kebijakan) menciptakan peluang dan risiko yang dapat direncanakan.  
**Beda dari pengetahuan umum:** Masuk bertahap menjelang katalis biner, bukan sekaligus.  
**Sumber:** Greenblatt, You Can Be a Stock Market Genius (1997) https://en.wikipedia.org/wiki/Joel_Greenblatt

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-GEO-15 | Keputusan penyedia indeks aktif → risiko outflow pasif konstituen | - |
| R-KAT-01 | Katalis dekat: 0-45 hari ke depan | `R_KAT_01_2` = 45 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-KAT-02 | Sektor dengan katalis dekat | - |
| R-KAT-03 | Routing katalis sektor ke emiten | - |
| R-KAT-04 | Routing katalis indeks ke konstituen | - |
| R-KAT-05 | Top pick adaptif + katalis biner dekat → masuk bertahap | - |
| R-KAT-06 | Kandidat akumulasi + katalis biner dekat → masuk bertahap | - |

## Edward I. Altman — Prediksi kebangkrutan
*Akademisi global.* Financial Ratios, Discriminant Analysis and the Prediction of Corporate Bankruptcy (J. Finance 1968).

### PR_ALTMAN_Z (Pakar, Risiko)
**Prinsip:** Altman Z < 1,81 zona distress; 1,81-2,99 abu-abu; > 2,99 aman.  
**Beda dari pengetahuan umum:** Saham murah di zona distress dihindari.  
**Sumber:** Altman (1968), Journal of Finance 23(4) https://doi.org/10.1111/j.1540-6261.1968.tb00843.x

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-RISK-01a | Zona Altman Z non-bank & penalti risiko: altmanZ ∈ [-inf, R_RISK_01_BATAS1) → penaltiRisiko -5 ZonaDistress | `R_RISK_01_BATAS1` = 1.81 · Nilai dari sumber pakar<br>`R_RISK_01a_1` = -5 · Poin skor desain tim (perlu validasi pakar) |
| R-RISK-01b | Zona Altman Z non-bank & penalti risiko: altmanZ ∈ [R_RISK_01_BATAS1, R_RISK_01_BATAS2) → penaltiRisiko -1 ZonaAbuAbu | `R_RISK_01_BATAS1` = 1.81 · Nilai dari sumber pakar<br>`R_RISK_01_BATAS2` = 2.99 · Nilai dari sumber pakar<br>`R_RISK_01b_1` = -1 · Poin skor desain tim (perlu validasi pakar) |
| R-RISK-01c | Zona Altman Z non-bank & penalti risiko: altmanZ ∈ [R_RISK_01_BATAS2, +inf) → penaltiRisiko 0 ZonaAman | `R_RISK_01_BATAS2` = 2.99 · Nilai dari sumber pakar<br>`R_RISK_01c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-RISK-04 | Going concern: distress + DER > 1,5 | `R_RISK_04_1` = 1.5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-RISK-05 | Going concern: distress + arus kas lemah (CFO/laba < 0,7) | `R_RISK_05_1` = 0.7 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-RISK-06 | Going concern: merugi + distress | - |
| R-SIG-10 | Hindari: risiko going concern | - |

## J. Welles Wilder — RSI & ATR
*Teknikal baku.* New Concepts in Technical Trading Systems (1978).

### PR_WILDER_RSI (TeknikalBaku, Teknikal)
**Prinsip:** RSI di bawah 30 jenuh jual, di atas 70 jenuh beli.  
**Beda dari pengetahuan umum:** Indikator baku.  
**Sumber:** Wilder (1978), New Concepts in Technical Trading Systems https://en.wikipedia.org/wiki/Relative_strength_index

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-TEK-02a | Poin RSI-14: rsi14 ∈ [-inf, R_TEK_02_BATAS1) → poinRSI 1 Oversold | `R_TEK_02_BATAS1` = 30.0 · Nilai dari sumber pakar<br>`R_TEK_02a_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-TEK-02b | Poin RSI-14: rsi14 ∈ [R_TEK_02_BATAS1, R_TEK_02_BATAS2) → poinRSI 1 | `R_TEK_02_BATAS1` = 30.0 · Nilai dari sumber pakar<br>`R_TEK_02_BATAS2` = 40.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_TEK_02b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-TEK-02c | Poin RSI-14: rsi14 ∈ [R_TEK_02_BATAS2, R_TEK_02_BATAS3) → poinRSI 2 | `R_TEK_02_BATAS2` = 40.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_TEK_02_BATAS3` = 65.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_TEK_02c_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-TEK-02d | Poin RSI-14: rsi14 ∈ [R_TEK_02_BATAS3, R_TEK_02_BATAS4) → poinRSI 1 | `R_TEK_02_BATAS3` = 65.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_TEK_02_BATAS4` = 70.0 · Nilai dari sumber pakar<br>`R_TEK_02d_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-TEK-02e | Poin RSI-14: rsi14 ∈ [R_TEK_02_BATAS4, +inf) → poinRSI 0 Overbought | `R_TEK_02_BATAS4` = 70.0 · Nilai dari sumber pakar<br>`R_TEK_02e_1` = 0 · Poin skor desain tim (perlu validasi pakar) |

### PR_WILDER_ATR (TeknikalBaku, Teknikal)
**Prinsip:** Average True Range mengukur volatilitas harian.  
**Beda dari pengetahuan umum:** Indikator baku.  
**Sumber:** Wilder (1978), New Concepts in Technical Trading Systems https://en.wikipedia.org/wiki/Average_true_range

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-SIG-01 | ATR rupiah = harga × ATR% / 100 | - |

### PR_TEKNIKAL_SKOR (TeknikalBaku, Teknikal)
**Prinsip:** Penjumlahan poin indikator teknikal baku menjadi skor teknikal.  
**Beda dari pengetahuan umum:** Penggabung baku.  
**Sumber:** Definisi standar indikator teknikal https://en.wikipedia.org/wiki/Technical_analysis

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-TEK-06 | Skor teknikal = tren + RSI + MACD + volume (0-7) | - |

## Andy Senjaya — Analisis teknikal (trend & disiplin)
*Praktisi Indonesia.* Technical trader & edukator. Prinsip spesifik perlu dikonfirmasi lewat wawancara.

### PR_ANDY_TEKNIKAL (Pakar, Teknikal)
**Prinsip:** Ikuti tren dengan disiplin dan kerangka berpikir rasional; masuk saat harga dan volume mengonfirmasi.  
**Beda dari pengetahuan umum:** Breakout tanpa volume dianggap jebakan, bukan peluang.  
**Sumber:** Indodax Academy, Andy Senjaya dan cara bertahan di market naik turun https://indodax.com/academy/andy-senjaya-bertahan-market-naik-turun/

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-SIG-02 | Sinyal entry: teknikal ≥ 5, bandar ≥ 3, RSI < 70 | `R_SIG_02_1` = 5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SIG_02_2` = 3 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SIG_02_3` = 70.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-PRF-03 | Cocok agresif: teknikal ≥ 5 & bandar ≥ 3 | `R_PRF_03_1` = 5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_PRF_03_2` = 3 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-AND-01 | Breakout valid: pola bullish + volume konfirmasi + tren naik | `ANDY_VOL_KONFIRMASI` = 1.5 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-AND-02 | POLA BERBAHAYA: pola bullish tanpa volume = false breakout | `ANDY_VOL_LEMAH` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-S1 | Skor SEKARANG = Σ bobot × (teknikal, bandar, sentimen, likuiditas, risiko, kontrarian) | `W_S_BDR` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_S_KON` = 2.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_S_LIK` = 0.5 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_S_RISK` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_S_SEN` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara)<br>`W_S_TEK` = 1.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-HOR-S2 | Masuk rekomendasi SEKARANG bila skor ≥ ambang | `AMBANG_SEKARANG` = 9.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |

## John B. Taylor — Reaction function bank sentral
*Akademisi global.* Discretion versus Policy Rules in Practice (1993).

### PR_TAYLOR_REACTION (Pakar, Makro)
**Prinsip:** Bank sentral bereaksi sistematis terhadap inflasi dan tekanan nilai tukar (reaction function), sehingga kebijakannya dapat diantisipasi.  
**Beda dari pengetahuan umum:** Pakar mengantisipasi keputusan BI sebelum diumumkan.  
**Sumber:** Taylor (1993), Carnegie-Rochester Conference Series 39 https://web.stanford.edu/~johntayl/Papers/Discretion.PDF

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-ANT-01 | Rupiah ≥ 17.500 & inflasi ≥ 3% → antisipasi BI naik pre-emptif | `R_ANT_01_1` = 17500.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ANT_01_2` = 3.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-ANT-02 | Brent ≥ US$100 → antisipasi penyesuaian BBM/subsidi | `R_ANT_02_1` = 100.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-ANT-03 | Fed ≥ 4% & spread SBN-UST ≤ 225 bps → antisipasi outflow SBN | `R_ANT_03_1` = 4.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ANT_03_2` = 225.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-ANT-04 | Drawdown ≤ -35% → antisipasi stabilisasi pasar (buyer of last resort) | `R_ANT_04_1` = -35.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-ANT-05 | CDS ≥ 90 bps → antisipasi kenaikan premi risiko negara | `R_ANT_05_1` = 90.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |

## Aswath Damodaran — Equity risk premium & country risk
*Akademisi global.* Equity Risk Premiums (ERP): Determinants, Estimation, and Implications (diperbarui tiap tahun).

### PR_DAMODARAN_ERP (Pakar, Valuasi)
**Prinsip:** Bandingkan earnings yield saham dengan imbal hasil obligasi pemerintah (equity risk premium); CDS mencerminkan premi risiko negara.  
**Beda dari pengetahuan umum:** Saham murah menurut PER bisa tetap kalah menarik dari SBN.  
**Sumber:** Damodaran, Equity Risk Premiums (diperbarui tahunan) https://pages.stern.nyu.edu/~adamodar/

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-PAS-01 | Premi risiko negara tinggi: CDS ≥ 90 bps | `R_PAS_01_1` = 90.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-ERP-01 | ERP = 100/PER − yield SBN 10Y | - |
| R-ERP-02 | ERP ≥ 8 pp sangat menarik | `R_ERP_02_1` = 8.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-ERP-03 | 4 ≤ ERP < 8 pp menarik | `R_ERP_03_1` = 4.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_ERP_03_2` = 8.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-ERP-04 | ERP < 0: SBN lebih menarik | - |

## Richard G. Sloan — Kualitas laba (akrual)
*Akademisi global.* Do Stock Prices Fully Reflect Information in Accruals and Cash Flows about Future Earnings? (Accounting Review 1996).

### PR_SLOAN_AKRUAL (Pakar, Fundamental)
**Prinsip:** Laba yang didukung arus kas operasi lebih persisten daripada laba akrual.  
**Beda dari pengetahuan umum:** Laba tinggi dengan arus kas lemah adalah tanda bahaya.  
**Sumber:** Sloan (1996), The Accounting Review 71(3) https://www.jstor.org/stable/248290

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-FUND-07a | Poin kualitas laba (CFO/laba): cfoPerLabaBersih ∈ [R_FUND_07_BATAS2, +inf) → poinKualitas 2 | `R_FUND_07_BATAS2` = 1.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_07a_1` = 2 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-07b | Poin kualitas laba (CFO/laba): cfoPerLabaBersih ∈ [R_FUND_07_BATAS1, R_FUND_07_BATAS2) → poinKualitas 1 | `R_FUND_07_BATAS1` = 0.7 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_07_BATAS2` = 1.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_07b_1` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-07c | Poin kualitas laba (CFO/laba): cfoPerLabaBersih ∈ [-inf, R_FUND_07_BATAS1) → poinKualitas 0 | `R_FUND_07_BATAS1` = 0.7 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_FUND_07c_1` = 0 · Poin skor desain tim (perlu validasi pakar) |
| R-FUND-11 | Kualitas laba tinggi: CFO ≥ laba bersih pada emiten yang laba | `R_FUND_11_1` = 1.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-RISK-05 | Going concern: distress + arus kas lemah (CFO/laba < 0,7) | `R_RISK_05_1` = 0.7 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |

## Sam Stovall — Rotasi sektor
*Pakar global.* Standard & Poor's Guide to Sector Investing (1996).

### PR_STOVALL_ROTASI (Pakar, Sektor)
**Prinsip:** Sektor unggul berbeda di tiap fase siklus ekonomi (early, mid, late, resesi).  
**Beda dari pengetahuan umum:** Sektor juara tahun lalu belum tentu juara fase berikutnya.  
**Sumber:** Stovall, S&P Guide to Sector Investing (1996) https://en.wikipedia.org/wiki/Sector_rotation

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-ROT-EarlyCycle | Skor rotasi bila skenario berada di Fase_EarlyCycle | - |
| R-ROT-MidCycle | Skor rotasi bila skenario berada di Fase_MidCycle | - |
| R-ROT-LateCycle | Skor rotasi bila skenario berada di Fase_LateCycle | - |
| R-ROT-ResesiStagflasi | Skor rotasi bila skenario berada di Fase_ResesiStagflasi | - |
| R-SEK-11 | Sektor favorit fase siklus (rotasi ≥ 2 di skenario aktif) | `R_SEK_11_1` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |

## Tim KBR Kelompok 9 — Kualitas data & status aktif
*Desain sistem.* Aturan teknis sistem (bukan keputusan investasi).

### PR_SISTEM_DATA (Sistem, Kualitas data)
**Prinsip:** Data kedaluwarsa dan data indikatif harus ditandai sebelum dipakai.  
**Beda dari pengetahuan umum:** Aturan teknis sistem.  
**Sumber:** Desain sistem KBR Kelompok 9 

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-DAT-01 | Data kedaluwarsa bila umur > 5 × frekuensi pembaruan | `R_DAT_01_1` = 5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-DAT-02 | Top pick adaptif berbasis data indikatif wajib diverifikasi | - |
| R-DAT-03 | Kandidat akumulasi bertahap berbasis data indikatif wajib diverifikasi | - |
| R-DAT-04 | Tesis dengan indikator kunci kedaluwarsa perlu data baru | - |
| R-PAS-00 | Kondisi pasar aktif (statusAktifKondisi = 1) | - |

## Sir John Templeton — Kontrarian siklus pasar
*Pakar global.* Bull markets are born on pessimism, grow on skepticism, mature on optimism, die on euphoria.

### PR_TEMPLETON_PESIMISME (Pakar, Siklus pasar)
**Prinsip:** Pasar bullish lahir dari pesimisme; waktu pesimisme maksimum adalah waktu terbaik membeli.  
**Beda dari pengetahuan umum:** Kondisi pasar terburuk dibaca sebagai peluang.  
**Sumber:** Dikutip di modul Analisis Teknikal, LMS SPADA Kemdikbud https://lmsspada.kemdikbud.go.id/mod/resource/view.php?id=120789

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-SIG-04 | Buy on weakness kontrarian: fundamental kuat + undervalued + akumulasi tersembunyi + tanpa penalti risiko | - |
| R-PAS-02 | Breadth washout: < 25% saham di atas MA200 | `R_PAS_02_1` = 25.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-PAS-03 | Kapitulasi pasar: drawdown ≤ -40% & hari crash ≤ -10% | `R_PAS_03_1` = -40.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_PAS_03_2` = -10.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-PAS-04 | Zona akumulasi generasional: kapitulasi + washout + premi risiko tinggi | - |

## Timothy Ronald — Value investing jangka panjang
*Praktisi Indonesia.* Co-founder Ternak Uang. Catatan reputasi: dilaporkan ke Polda Metro Jaya Jan 2026 terkait kripto; penyelidikan dihentikan Sep 2026.

### PR_TIMOTHY_INDUSTRI (Pakar, Sektor)
**Prinsip:** Langkah pertama memilih industri yang tepat sebelum memilih saham.  
**Beda dari pengetahuan umum:** Memilih saham murah di industri yang menurun tetap berisiko.  
**Sumber:** Bisnis.com, 27 Jul 2021 https://market.bisnis.com/read/20210727/189/1422423/tips-investasi-saham-untuk-pemula-cocoknya-beli-berapa-saham

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-SEK-04 | Skor tema tertimbang = tema × 2 | `R_SEK_04_1` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-SEK-05 | Sektor didukung tema (skor ≥ 2) | `R_SEK_05_1` = 2 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |

### PR_TIMOTHY_MOS (Pakar, Valuasi)
**Prinsip:** Pahami bisnis, utamakan margin of safety, fokus compounding jangka panjang.  
**Beda dari pengetahuan umum:** Bukan mengejar kenaikan cepat, tetapi selisih harga terhadap nilai wajar.  
**Sumber:** Ringkasan video 11 Tahun Pengalaman Investasi (recapio) https://recapio.com/digest/11-tahun-pengalaman-investasi-dalam-38-menit-by-timothy-ronald

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-TIM-01 | Margin of safety: fundamental kuat dengan upside ke nilai wajar ≥ batas | `TIM_MOS_MIN` = 30.0 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |

## Albert Gunawan — Market flow intraday
*Praktisi Indonesia.* Penulis A Game Changer! Rahasia Trading Bandarmology.

### PR_ALBERTG_MARKETFLOW (Pakar, Bandarmology intraday)
**Prinsip:** Market flow analysis: entry intraday saat volume besar, harga di atas VWAP, dan antrean bid lebih tebal dari offer.  
**Beda dari pengetahuan umum:** Volume tinggi di bawah VWAP justru tanda tekanan jual.  
**Sumber:** Albert Gunawan, A Game Changer! Rahasia Trading Bandarmology https://www.gramedia.com/products/a-game-changer-rahasia-trading-bandarmology-ag-invest

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-SIG-11 | Scalping long: volume ≥ 2×, di atas VWAP, bid/offer ≥ 1,5, likuid, free float ≥ 15% (bukan saham gorengan) | `R_SIG_11_1` = 2.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SIG_11_3` = 1.5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SIG_11_4` = 20.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SIG_11_5` = 15.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-SIG-12 | Scalping hindari: volume tinggi di bawah VWAP & tekanan offer | `R_SIG_12_1` = 1.5 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SIG_12_3` = 0.8 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |

## Messod D. Beneish — Deteksi manipulasi laba
*Akademisi global.* The Detection of Earnings Manipulation (FAJ 1999).

### PR_BENEISH_M (Pakar, Risiko)
**Prinsip:** Beneish M-Score > -1,78 mengindikasikan manipulasi laba.  
**Beda dari pengetahuan umum:** Laba bagus bisa palsu.  
**Sumber:** Beneish (1999), Financial Analysts Journal 55(5) https://doi.org/10.2469/faj.v55.n5.2296

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-RISK-07 | Beneish M > -1,78 → indikasi manipulasi laba | `R_RISK_07_1` = -1.78 · Nilai dari sumber pakar |
| R-LKH-03 | Tata kelola nomor satu: tanpa indikasi manipulasi laba & free float memenuhi ketentuan | `BEI_FREEFLOAT_MIN` = 15.0 · Ketentuan regulator (verifikasi aturan terbaru BEI)<br>`BENEISH_AMBANG` = -1.78 · Nilai dari sumber pakar |

## Steven Heston & Nitish Sinha — Umur & agregasi berita
*Akademisi global.* News versus Sentiment: Predicting Stock Returns from News Stories (FEDS 2016).

### PR_HESTONSINHA_DECAY (Pakar, Sentimen)
**Prinsip:** Berita harian memprediksi return 1-2 hari, agregat mingguan memprediksi satu kuartal; berita negatif direspons lebih lambat.  
**Beda dari pengetahuan umum:** Bobot berita turun seiring umurnya, dan berita negatif diberi bobot lebih lama.  
**Sumber:** Heston & Sinha (2016), FEDS 2016-048 https://www.federalreserve.gov/econresdata/feds/2016/files/2016048pap.pdf

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-SEN-04 | Red flag: berita kredibel (≥0,8) bernada sangat negatif (≤ -0,4) dalam 180 hari | `R_SEN_04_1` = -0.4 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_04_2` = 0.8 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_SEN_04_3` = 180 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |
| R-GEO-01 | Peristiwa aktif bila dikonfirmasi berita kredibel (≥ 0,7) berumur ≤ 180 hari | `R_GEO_01_1` = 0.7 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar)<br>`R_GEO_01_2` = 180 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |

## ACLED (Raleigh dkk.) — Data kejadian konflik bersenjata
*Lembaga riset konflik.* Introducing ACLED (Journal of Peace Research 2010).

### PR_ACLED_KONFLIK (Pakar, Geopolitik)
**Prinsip:** Lonjakan jumlah kejadian konflik bersenjata di suatu kawasan menandai eskalasi yang nyata (bukan sekadar retorika).  
**Beda dari pengetahuan umum:** Eskalasi diukur dari kejadian, bukan dari judul berita.  
**Sumber:** Raleigh dkk. (2010), Journal of Peace Research 47(5) https://acleddata.com/

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-ACL-01 | Eskalasi terukur: ada kejadian konflik 30 hari (> 0) dan ≥ kelipatan rata-rata → peristiwa aktif | `ACLED_LONJAKAN` = 1.5 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |
| R-ACL-02 | Konflik mereda: kejadian 30 hari ≤ kelipatan rata-rata | `ACLED_REDA` = 0.5 · Adaptasi tim untuk BEI (perlu validasi pakar saat wawancara) |

## Gerald Appel — MACD
*Teknikal baku.* Penemu MACD (1970-an).

### PR_APPEL_MACD (TeknikalBaku, Teknikal)
**Prinsip:** Histogram MACD positif menandakan momentum naik.  
**Beda dari pengetahuan umum:** Indikator baku.  
**Sumber:** Appel, Technical Analysis: Power Tools for Active Investors (2005) https://en.wikipedia.org/wiki/MACD

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-TEK-03a | MACD histogram positif → 1 | `R_TEK_03a_2` = 1 · Poin skor desain tim (perlu validasi pakar) |
| R-TEK-03b | MACD histogram ≤ 0 → 0 | `R_TEK_03b_2` = 0 · Poin skor desain tim (perlu validasi pakar) |

## Van K. Tharp — Ukuran posisi
*Pakar global.* Trade Your Way to Financial Freedom (1998).

### PR_THARP_POSISI (Pakar, Manajemen risiko)
**Prinsip:** Ukuran posisi ditentukan dari risiko per transaksi dibagi jarak stop, bukan dari keyakinan.  
**Beda dari pengetahuan umum:** Saham bagus pun dibeli kecil bila volatilitasnya tinggi.  
**Sumber:** Tharp, Trade Your Way to Financial Freedom (1998) https://en.wikipedia.org/wiki/Van_K._Tharp

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-POS-01 | Ukuran posisi maks (% modal) = risiko per transaksi (regime) / (2 × ATR%) × 100 | `R_POS_01_1` = 2.0 · Ambang awal tim mengikuti prinsip pakar (perlu validasi pakar) |

## Robert E. Whaley — Indeks volatilitas (VIX)
*Akademisi global.* Pencipta VIX; The Investor Fear Gauge (Journal of Portfolio Management 2000).

### PR_WHALEY_VIX (Pakar, Sentimen global)
**Prinsip:** VIX adalah pengukur ketakutan investor; lonjakan VIX menandai pasar global sedang risk-off.  
**Beda dari pengetahuan umum:** Ketakutan diukur dari harga opsi, bukan dari opini.  
**Sumber:** Whaley (2000), Journal of Portfolio Management 26(3) https://doi.org/10.3905/jpm.2000.319728

| Kode aturan | Keputusan | Parameter (nilai · status) |
|---|---|---|
| R-GLB-01 | VIX tinggi = ketakutan global → risk-off global aktif | `WHALEY_VIX_TAKUT` = 30.0 · Nilai dari sumber pakar |
