/* SahamExpertKB — dashboard berbasis TUGAS. Semua jawaban = SPARQL ke Fuseki (dataset /saham-pellet = hasil Pellet;
   /saham = penalaran Jena live untuk simulasi). Tanpa grafik: yang ditampilkan hanya jawaban atas tugas pengguna. */
const NS = "http://kbr.kelompok9.id/ontologi/SahamExpertKB.owl#";
const PFX = `PREFIX ex: <${NS}>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX xsd: <http://www.w3.org/2001/XMLSchema#>\n`;
const PELLET = "saham-pellet", LIVE = "saham";
let LOG = [], EMITEN = [], TUGAS = "sekarang";

// ------------------------------------------------------------------ utilitas
async function q(query, ds = PELLET) {
  LOG.push(`# dataset /${ds}\n${query.trim()}`);
  const r = await fetch(`/fuseki/${ds}/query`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/sparql-results+json" }, body: "query=" + encodeURIComponent(PFX + query) });
  if (!r.ok) throw new Error((await r.text()).slice(0, 400));
  const j = await r.json();
  if ("boolean" in j) return j.boolean;
  return j.results.bindings.map(b => Object.fromEntries(Object.entries(b).map(([k, v]) => [k, v.value])));
}
async function upd(u) {
  LOG.push(`# SPARQL Update ke /saham\n${u.trim()}`);
  const r = await fetch(`/fuseki/${LIVE}/update`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: "update=" + encodeURIComponent(PFX + u) });
  if (!r.ok) throw new Error((await r.text()).slice(0, 400));
}
const $ = s => document.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const num = x => (x === undefined || x === null || x === "" ? NaN : parseFloat(x));
function f(x, d = 1) { const v = num(x); return isNaN(v) ? "–" : v.toLocaleString("id-ID", { minimumFractionDigits: 0, maximumFractionDigits: d }); }
const rp = x => isNaN(num(x)) ? "–" : "Rp " + Math.round(num(x)).toLocaleString("id-ID");
const pct = (x, d = 1) => isNaN(num(x)) ? "–" : `<span class="${num(x) >= 0 ? "naik" : "turun"}">${num(x) >= 0 ? "+" : ""}${f(x, d)}%</span>`;
const nama = l => (l || "").split(" - ").slice(1).join(" - ") || l;
const daftar = a => a.map(k => `"${k}"`).join(", ");
function tampil(html) { $("#isi").innerHTML = html + dasar(); }
function dasar(teks = "") {
  if (!LOG.length) return "";
  return `<details class="dasar"><summary>Dasar jawaban: query SPARQL ke knowledge base (${LOG.length})</summary>${teks}<pre>${esc(LOG.join("\n\n"))}</pre></details>`;
}
function galat(e) { $("#isi").innerHTML += `<p class="galat">Gagal menanyai knowledge base: ${esc(e.message)}<br>Pastikan Fuseki sudah menyala (./dashboard/start_demo.sh).</p>`; }
function pilihEmiten(id, nilai = "ANTM") {
  return `<label>Kode saham<select id="${id}">${EMITEN.map(e => `<option value="${e.kode}" ${e.kode === nilai ? "selected" : ""}>${e.kode} — ${esc(nama(e.label))}</option>`).join("")}</select></label>`;
}

// ------------------------------------------------------------------ kesimpulan pakar per emiten
async function kesimpulan(kodes, ds = PELLET) {
  if (!kodes.length) return {};
  const rows = await q(`SELECT ?kode ?c (SAMPLE(?lb) AS ?label) (SAMPLE(?sf) AS ?sifat) (GROUP_CONCAT(DISTINCT ?pkn; separator=", ") AS ?pakar) WHERE {
  ?e ex:kodeSaham ?k ; a ?c . BIND(STR(?k) AS ?kode) FILTER(?kode IN (${daftar(kodes)}))
  ?c ex:sifatKesimpulan ?sf ; rdfs:label ?lb .
  OPTIONAL { ?c ex:prinsipPenentu ?p . ?p ex:dikemukakanOleh ?pk . ?pk rdfs:label ?pkn } } GROUP BY ?kode ?c`, ds);
  const out = {};
  rows.forEach(r => { r.n = r.c.replace(NS, ""); (out[r.kode] = out[r.kode] || []).push(r); });
  return out;
}
const tag = (r, pakar = true) => `<span class="tag ${r.sifat === "Positif" ? "pos" : r.sifat === "Peringatan" ? "neg" : "info"}" title="${esc(r.pakar)}">${esc(r.label)}${pakar && r.pakar ? ` · <i>${esc(r.pakar.split(", ").slice(0, 2).join(", "))}</i>` : ""}</span>`;
function alasanTerpilih(ks, prioritas, n = 3) {
  const pos = (ks || []).filter(r => r.sifat === "Positif");
  const pilih = prioritas.map(p => pos.find(r => r.n === p)).filter(Boolean);
  return (pilih.length ? pilih : pos).slice(0, n);
}

// ------------------------------------------------------------------ status data & pembaruan
async function status() {
  try {
    const s = await (await fetch("/api/status")).json();
    const sumber = s.sumber || {};
    const nm = { harga_emiten: "harga", pasar_global: "indeks", berita: "berita", gpr: "GPR", acled: "ACLED", fundamental: "lapkeu" };
    const tanda = Object.entries(nm).filter(([k]) => sumber[k]).map(([k, v]) => `${v} ${sumber[k].ok ? "✓" : "✗"}`).join(" · ");
    $("#dot").className = "dot " + (s.sedang_berjalan ? "jalan" : "ok");
    $("#status-teks").innerHTML = s.sedang_berjalan ? "Sedang mengambil data & menalar ulang…" :
      `Data per <b>${esc(s.waktu_data || s.tanggal_acuan)}</b>${tanda ? " · " + tanda : " · belum ada data live"}${s.interval_menit ? ` · otomatis tiap ${s.interval_menit} menit` : ""}`;
    $("#btn-perbarui").disabled = !!s.sedang_berjalan;
    return s;
  } catch (e) { $("#dot").className = "dot err"; $("#status-teks").textContent = "Server dashboard tidak merespons"; }
}
async function perbaruiData() {
  $("#btn-perbarui").disabled = true;
  await fetch("/api/perbarui", { method: "POST" });
  const tunggu = setInterval(async () => { const s = await status(); if (s && !s.sedang_berjalan) { clearInterval(tunggu); buka(TUGAS); } }, 4000);
  status();
}

// ------------------------------------------------------------------ tugas: rekomendasi per horizon
const HORIZON = {
  sekarang: { prop: "skorHorizonSekarang", kelas: "RekomendasiSekarang", judul: "Saham terbaik dibeli hari ini",
    sub: "Untuk transaksi jangka pendek (hari–minggu). Menimbang teknikal, aksi bandar, sentimen berita terbaru, likuiditas, dan risiko — bagian yang paling cepat berubah mengikuti data real-time.",
    pakar: "Andy Senjaya (tren & volume), Ryan Filbert & William Hartanto (bandarmology), Heston-Sinha (bobot berita), Ellen May (manajemen risiko)",
    prioritas: ["BreakoutValidAndy", "AkumulasiTersembunyi", "AkumulasiBandar", "SinyalEntry", "SinyalBuyOnWeakness", "TrendTemplateMinervini", "KonfirmasiPolaBullish", "PeluangReversiTetlock", "SinyalReversalAstronacci", "TrenNaik", "SentimenPositif", "OutperformPasar"] },
  bulanan: { prop: "skorHorizonBulanan", kelas: "RekomendasiBulanan", judul: "Saham untuk 1 bulan ke depan",
    sub: "Untuk swing/position trading. Menggabungkan pertumbuhan laba (CAN SLIM), tren, bandar, sentimen, dan outlook sektor.",
    pakar: "William O'Neil (CAN SLIM), Mark Minervini (trend template), Wyckoff (fase bandar), Sam Stovall (rotasi sektor)",
    prioritas: ["KandidatCANSLIM", "TrendTemplateMinervini", "RevisiLabaNaik", "AkumulasiBandar", "FaseMarkUpWyckoff", "KandidatTopPickAdaptif", "KonfluensiTinggi", "PenerimaManfaatKomoditas", "TrenNaik"] },
  tahunan: { prop: "skorHorizonTahunan", kelas: "RekomendasiTahunan", judul: "Saham untuk disimpan 1 tahun",
    sub: "Untuk investasi. Menimbang kualitas fundamental, valuasi murah, outlook sektor, risiko kebangkrutan, dividen, dan kriteria para value investor.",
    pakar: "Lo Kheng Hong (PER ≤ 9, PBV ≤ 1), Warren Buffett (kualitas bisnis), Benjamin Graham, Peter Lynch (PEG), Lukas Setia Atmaja (dividen), Altman (risiko)",
    prioritas: ["KandidatValueLKH", "PeluangKrisisLKH", "BisnisBerkualitasBuffett", "PertumbuhanWajarLynch", "LolosGrahamNumber", "PEGMenarik", "DividenMengalahkanSBN", "MarginOfSafetyTimothy", "FundamentalKuat", "Undervalued", "ZonaAman"] },
};
async function tugasHorizon(h) {
  const H = HORIZON[h];
  const rows = await q(`SELECT ?kode (SAMPLE(?l) AS ?label) ?skor (SAMPLE(?h) AS ?harga) (SAMPLE(?sl) AS ?sektor) ?lolos WHERE {
  ?e ex:kodeSaham ?kode ; rdfs:label ?l ; ex:${H.prop} ?skor ; ex:hargaPenutupan ?h ; ex:termasukSektor ?s . ?s rdfs:label ?sl .
  FILTER NOT EXISTS { ?e a ex:EmitenUji } FILTER NOT EXISTS { ?e a ex:SinyalHindari }
  BIND(EXISTS { ?e a ex:${H.kelas} } AS ?lolos) } GROUP BY ?kode ?skor ?lolos ORDER BY DESC(?skor) LIMIT 10`);
  const amb = await q(`SELECT ?v WHERE { ex:Param_AMBANG_${h.toUpperCase()} ex:nilaiParameter ?v }`);
  const ks = await kesimpulan(rows.map(r => r.kode));
  const lolos = rows.filter(r => r.lolos === "true").length;
  tampil(`<h1>${H.judul}</h1><p class="sub">${H.sub}</p>
  <div class="vonis ${lolos ? "pos" : "info"}"><b>${lolos} dari 10 saham ini lolos ambang rekomendasi (skor ≥ ${f(amb[0]?.v)})</b>
  Sisanya masuk daftar pantau: skornya tertinggi berikutnya tetapi belum cukup kuat. Saham yang diberi sinyal hindari oleh pakar sudah dikeluarkan.</div>
  <div class="kartu"><table><tr><th>#</th><th>Saham</th><th class="n">Harga</th><th class="n">Skor</th><th>Status</th><th>Alasan utama (pakar)</th></tr>
  ${rows.map((r, i) => {
    const warn = (ks[r.kode] || []).filter(x => x.sifat === "Peringatan");
    return `<tr><td>${i + 1}</td><td><span class="kode">${r.kode}</span><div class="nama">${esc(nama(r.label))} · ${esc(r.sektor.replace("Sektor ", ""))}</div></td>
    <td class="n">${rp(r.harga)}</td><td class="n"><b>${f(r.skor)}</b></td>
    <td>${r.lolos === "true" ? '<span class="tag pos">Rekomendasi</span>' : '<span class="tag info">Pantau</span>'}</td>
    <td>${alasanTerpilih(ks[r.kode], H.prioritas).map(x => tag(x)).join("")}${warn.length ? `<span class="tag neg" title="${esc(warn.map(w => w.label).join(", "))}">${warn.length} catatan risiko</span>` : ""}</td></tr>`;
  }).join("")}</table>
  <p class="catatan">Klik "Apakah saham ini layak dibeli?" untuk alasan lengkap satu saham. Pakar yang dipakai horizon ini: ${H.pakar}.</p></div>`);
}

// ------------------------------------------------------------------ tugas: profil, dividen, pakar pilihan
async function tugasProfil() {
  const p = $("#profil")?.value || "Moderat";
  const rows = await q(`SELECT ?kode (SAMPLE(?l) AS ?label) ?skor WHERE { ?e a ex:Cocok${p} ; ex:kodeSaham ?kode ; rdfs:label ?l ; ex:skorAdaptifRegime ?skor .
  FILTER NOT EXISTS { ?e a ex:EmitenUji } FILTER NOT EXISTS { ?e a ex:SinyalHindari } } GROUP BY ?kode ?skor ORDER BY DESC(?skor) LIMIT 10`);
  const ks = await kesimpulan(rows.map(r => r.kode));
  const ket = { Konservatif: "Anda mengutamakan keamanan modal dan dividen. Dipilih saham berfundamental kuat, zona aman Altman, likuid, dan rutin membagi dividen (prinsip Lukas Setia Atmaja).",
    Moderat: "Anda siap menerima naik-turun wajar demi pertumbuhan. Dipilih saham dengan skor total baik dan fundamental minimal sedang (pendekatan 4 dimensi Gema Goeyardi).",
    Agresif: "Anda siap dengan fluktuasi tinggi demi potensi cepat. Dipilih saham dengan momentum teknikal & bandar kuat (Andy Senjaya, bandarmology)." };
  tampil(`<h1>Saham yang cocok dengan profil saya</h1><p class="sub">Pilih profil risiko Anda. Rekomendasi disesuaikan dengan kewajiban kesesuaian profil risiko nasabah (OJK).</p>
  <div class="input"><label>Profil risiko<select id="profil" onchange="buka('profil')">${["Konservatif", "Moderat", "Agresif"].map(x => `<option ${x === p ? "selected" : ""}>${x}</option>`).join("")}</select></label></div>
  <div class="vonis info"><b>Profil ${p}</b>${ket[p]}</div>
  <div class="kartu"><table><tr><th>Saham</th><th class="n">Skor (adaptif regime)</th><th>Alasan</th></tr>
  ${rows.map(r => `<tr><td><span class="kode">${r.kode}</span><div class="nama">${esc(nama(r.label))}</div></td><td class="n">${f(r.skor)}</td>
  <td>${alasanTerpilih(ks[r.kode], ["DividenAndalan", "DividenMengalahkanSBN", "FundamentalKuat", "ZonaAman", "TrenNaik", "AkumulasiBandar"]).map(x => tag(x)).join("")}</td></tr>`).join("") || '<tr><td colspan="3">Tidak ada saham yang memenuhi profil ini saat ini.</td></tr>'}</table></div>`);
}
async function tugasDividen() {
  const rows = await q(`SELECT ?kode (SAMPLE(?l) AS ?label) ?dy ?dpr ?sbn ?lolos WHERE { ?e ex:kodeSaham ?kode ; rdfs:label ?l ; ex:dividendYield ?dy ; ex:dpr ?dpr .
  ?k a ex:KondisiPasarAktif ; ex:yieldSBN10Y ?sbn . FILTER NOT EXISTS { ?e a ex:EmitenUji } FILTER(?dy > 0)
  BIND(EXISTS { ?e a ex:DividenMengalahkanSBN } AS ?lolos) } GROUP BY ?kode ?dy ?dpr ?sbn ?lolos ORDER BY DESC(?lolos) DESC(?dy) LIMIT 12`);
  const pr = await q(`SELECT ?v WHERE { ex:Param_LUKAS_DPR_MAKS ex:nilaiParameter ?v }`);
  tampil(`<h1>Saham dividen untuk pendapatan rutin</h1>
  <p class="sub">Prinsip Prof. Lukas Setia Atmaja: dividen harus <b>mengalahkan imbal hasil SBN</b> (instrumen bebas risiko) dan <b>berkelanjutan</b> (payout ratio ≤ ${f(pr[0]?.v, 0)}%).</p>
  <div class="vonis info"><b>Yield SBN 10 tahun saat ini: ${f(rows[0]?.sbn, 2)}%</b>Saham dengan yield dividen di atas angka ini memberi pendapatan lebih besar daripada obligasi negara.</div>
  <div class="kartu"><table><tr><th>Saham</th><th class="n">Yield dividen</th><th class="n">Payout ratio</th><th>Kesimpulan</th></tr>
  ${rows.map(r => `<tr><td><span class="kode">${r.kode}</span><div class="nama">${esc(nama(r.label))}</div></td><td class="n">${f(r.dy, 2)}%</td><td class="n">${f(r.dpr, 0)}%</td>
  <td>${r.lolos === "true" ? '<span class="tag pos">Mengalahkan SBN & berkelanjutan</span>' : num(r.dpr) > num(pr[0]?.v) ? '<span class="tag neg">Payout terlalu tinggi</span>' : '<span class="tag info">Di bawah yield SBN</span>'}</td></tr>`).join("")}</table></div>`);
}
const PAKAR_PILIH = {
  "Lo Kheng Hong — murah, laba besar, tata kelola baik": ["KandidatValueLKH", "PER ≤ 9×, PBV ≤ 1×, laba bersih besar, tanpa indikasi manipulasi laba."],
  "Lo Kheng Hong — bank ber-PBV di bawah 1": ["BankMurahLKH", "Bank berlaba dengan PBV < 1×."],
  "Benjamin Graham — PER × PBV ≤ 22,5": ["LolosGrahamNumber", "Kriteria investor defensif."],
  "Peter Lynch — PEG ≤ 1": ["PEGMenarik", "PER sebanding atau lebih kecil dari pertumbuhan laba."],
  "Peter Lynch — mahal menurut PER, wajar menurut pertumbuhan": ["PertumbuhanWajarLynch", "Contoh keputusan pakar yang berbeda dari pengetahuan umum."],
  "Warren Buffett — bisnis berkualitas": ["BisnisBerkualitasBuffett", "ROE tinggi, utang kecil, margin tinggi."],
  "Warren Buffett — serakah saat orang lain takut": ["PeluangKontrarianBuffett", "Bisnis berkualitas yang sedang diberitakan negatif."],
  "William O'Neil — CAN SLIM": ["KandidatCANSLIM", "EPS tumbuh ≥ 25%, volume breakout, kuat relatif terhadap pasar."],
  "Mark Minervini — trend template": ["TrendTemplateMinervini", "Tahap 2 uptrend, dekat puncak 52 minggu (butuh data live)."],
  "Timothy Ronald — margin of safety": ["MarginOfSafetyTimothy", "Fundamental kuat dengan upside ke nilai wajar ≥ 30%."],
  "Ellen May — jangan panic sell": ["JanganPanicSellEllenMay", "Blue chip berfundamental kuat yang sedang turun."],
  "Gema Goeyardi — sinyal Astronacci": ["SinyalReversalAstronacci", "Zona Fibonacci 61,8% bertemu zona waktu siklus (isi tanggal siklus di Simulasi)."],
  "Andy Senjaya — breakout valid": ["BreakoutValidAndy", "Pola bullish dikonfirmasi volume & tren naik."],
};
async function tugasPakarPilih() {
  const pilih = $("#pp")?.value || Object.keys(PAKAR_PILIH)[0];
  const [kls, ket] = PAKAR_PILIH[pilih];
  const rows = await q(`SELECT ?kode (SAMPLE(?l) AS ?label) (SAMPLE(?p) AS ?per) (SAMPLE(?b) AS ?pbv) (SAMPLE(?r) AS ?roe) (SAMPLE(?g) AS ?peg) (SAMPLE(?h) AS ?harga) WHERE {
  ?e a ex:${kls} ; ex:kodeSaham ?kode ; rdfs:label ?l ; ex:hargaPenutupan ?h . OPTIONAL { ?e ex:per ?p } OPTIONAL { ?e ex:pbv ?b } OPTIONAL { ?e ex:roe ?r } OPTIONAL { ?e ex:pegRatio ?g }
  FILTER NOT EXISTS { ?e a ex:EmitenUji } } GROUP BY ?kode ORDER BY ?per`);
  const pr = await q(`SELECT ?pakar ?prinsip ?beda ?sumber WHERE { ex:${kls} ex:prinsipPenentu ?p . ?p ex:ringkasanPrinsip ?prinsip ; ex:bedaDariPengetahuanUmum ?beda ; ex:dikemukakanOleh ?pk . ?pk rdfs:label ?pakar . OPTIONAL { ?p ex:sumberReferensi ?sumber } }`);
  tampil(`<h1>Saham pilihan menurut pakar tertentu</h1><p class="sub">Lihat saham yang lolos kriteria satu pakar saja.</p>
  <div class="input"><label>Pakar & kriteria<select id="pp" onchange="buka('pakarpilih')">${Object.keys(PAKAR_PILIH).map(k => `<option ${k === pilih ? "selected" : ""}>${k}</option>`).join("")}</select></label></div>
  <div class="vonis info"><b>${rows.length} saham lolos</b>${esc(ket)}</div>
  ${pr.map(p => `<div class="kartu"><b>${esc(p.pakar)}</b>: ${esc(p.prinsip)}<div class="pakar">Beda dari pengetahuan umum: ${esc(p.beda)} · Sumber: ${esc(p.sumber || "-")}</div></div>`).join("")}
  <div class="kartu"><table><tr><th>Saham</th><th class="n">Harga</th><th class="n">PER</th><th class="n">PBV</th><th class="n">ROE</th><th class="n">PEG</th></tr>
  ${rows.map(r => `<tr><td><span class="kode">${r.kode}</span><div class="nama">${esc(nama(r.label))}</div></td><td class="n">${rp(r.harga)}</td><td class="n">${f(r.per)}×</td><td class="n">${f(r.pbv, 2)}×</td><td class="n">${f(r.roe)}%</td><td class="n">${f(r.peg, 2)}</td></tr>`).join("") || '<tr><td colspan="6">Belum ada saham yang memenuhi kriteria ini dengan data saat ini.</td></tr>'}</table></div>`);
}

// ------------------------------------------------------------------ tugas: cek satu saham
async function infoEmiten(kode, ds = PELLET) {
  const r = await q(`SELECT (SAMPLE(?l) AS ?label) (SAMPLE(?h) AS ?harga) (SAMPLE(?p) AS ?per) (SAMPLE(?b) AS ?pbv) (SAMPLE(?r) AS ?roe) (SAMPLE(?d) AS ?dy)
  (SAMPLE(?s1) AS ?s) (SAMPLE(?s2) AS ?b2) (SAMPLE(?s3) AS ?t) (SAMPLE(?x1) AS ?sl) (SAMPLE(?x2) AS ?tp) (SAMPLE(?x3) AS ?cl) (SAMPLE(?nw) AS ?wajar) (SAMPLE(?up) AS ?upside)
  (SAMPLE(?um) AS ?posMaks) (SAMPLE(?up2) AS ?posPemula) (SAMPLE(?sk) AS ?sektor) (SAMPLE(?at) AS ?atr) WHERE {
  ?e ex:kodeSaham ?k ; rdfs:label ?l ; ex:hargaPenutupan ?h ; ex:termasukSektor ?sx . ?sx rdfs:label ?sk . FILTER(STR(?k) = "${kode}")
  OPTIONAL { ?e ex:per ?p } OPTIONAL { ?e ex:pbv ?b } OPTIONAL { ?e ex:roe ?r } OPTIONAL { ?e ex:dividendYield ?d } OPTIONAL { ?e ex:atrPersen ?at }
  OPTIONAL { ?e ex:skorHorizonSekarang ?s1 } OPTIONAL { ?e ex:skorHorizonBulanan ?s2 } OPTIONAL { ?e ex:skorHorizonTahunan ?s3 }
  OPTIONAL { ?e ex:hargaStopLoss ?x1 } OPTIONAL { ?e ex:hargaTakeProfit ?x2 } OPTIONAL { ?e ex:hargaCutLossONeil ?x3 }
  OPTIONAL { ?e ex:nilaiWajar ?nw } OPTIONAL { ?e ex:potensiUpsidePersen ?up } OPTIONAL { ?e ex:ukuranPosisiMaksPersen ?um } OPTIONAL { ?e ex:ukuranPosisiPemulaPersen ?up2 } }`, ds);
  return r[0] || {};
}
async function tugasCek() {
  const kode = $("#cek-kode")?.value || "ANTM";
  const [d, ks] = [await infoEmiten(kode), (await kesimpulan([kode]))[kode] || []];
  const ada = n => ks.some(r => r.n === n);
  const pos = ks.filter(r => r.sifat === "Positif"), neg = ks.filter(r => r.sifat === "Peringatan");
  let v;
  if (ada("SinyalHindari")) v = ["neg", "Sebaiknya dihindari dulu", "Ada peringatan pakar yang cukup berat (lihat daftar peringatan). Sistem tidak menyarankan membeli saat ini."];
  else if (ada("RekomendasiSekarang")) v = ["pos", "Layak dibeli sekarang", "Lolos ambang rekomendasi jangka pendek." + (ada("RekomendasiTahunan") ? " Juga layak disimpan jangka panjang." : "")];
  else if (ada("RekomendasiBulanan") || ada("RekomendasiTahunan")) v = ["pos", `Layak untuk jangka ${ada("RekomendasiTahunan") ? "panjang (1 tahun)" : "menengah (1 bulan)"}`, "Belum lolos untuk dibeli hari ini; tunggu titik masuk (sinyal entry atau harga mendekati support)."];
  else v = ["info", "Belum direkomendasikan", "Skor di ketiga horizon belum mencapai ambang. Pantau saja."];
  const pakarSet = [...new Set(ks.flatMap(r => (r.pakar || "").split(", ").filter(Boolean)))];
  tampil(`<h1>Apakah saham ini layak dibeli?</h1><p class="sub">Pilih saham; sistem mengumpulkan semua kesimpulan pakar tentang saham itu.</p>
  <div class="input">${pilihEmiten("cek-kode", kode)}<button onclick="buka('cek')">Cek</button></div>
  <div class="vonis ${v[0]}"><b>${kode} · ${v[1]}</b>${v[2]}</div>
  <div class="angka">
    <div><small>Harga</small><b>${rp(d.harga)}</b></div><div><small>Nilai wajar (upside)</small><b>${rp(d.wajar)}</b> ${pct(d.upside, 0)}</div>
    <div><small>PER · PBV</small><b>${f(d.per)}× · ${f(d.pbv, 2)}×</b></div><div><small>ROE · Dividen</small><b>${f(d.roe)}% · ${f(d.dy, 1)}%</b></div>
    <div><small>Skor hari ini</small><b>${f(d.s)}</b></div><div><small>Skor 1 bulan</small><b>${f(d.b2)}</b></div><div><small>Skor 1 tahun</small><b>${f(d.t)}</b></div>
    <div><small>Batas cut loss (O'Neil 8%)</small><b>${rp(d.cl)}</b></div></div>
  <div class="dua" style="margin-top:14px">
    <div class="kartu"><h3 style="margin-top:0">Alasan positif (${pos.length})</h3>${(() => {
      const urut = [...alasanTerpilih(pos, [...HORIZON.sekarang.prioritas, ...HORIZON.tahunan.prioritas], 8)];
      const sisa = pos.filter(r => !urut.includes(r)), li = r => `<li><b>${esc(r.label)}</b><div class="pakar">${esc(r.pakar || "aturan sistem")}</div></li>`;
      return `<ul class="alasan">${urut.map(li).join("") || "<li>Tidak ada.</li>"}</ul>${sisa.length ? `<details><summary class="catatan" style="cursor:pointer">Lihat ${sisa.length} alasan lainnya</summary><ul class="alasan">${sisa.map(li).join("")}</ul></details>` : ""}`; })()}</div>
    <div class="kartu"><h3 style="margin-top:0">Peringatan (${neg.length})</h3><ul class="alasan">${neg.map(r => `<li><b>${esc(r.label)}</b><div class="pakar">${esc(r.pakar || "aturan sistem")}</div></li>`).join("") || "<li>Tidak ada peringatan.</li>"}</ul></div></div>
  <p class="catatan">Pakar yang ikut memutuskan untuk ${kode}: ${esc(pakarSet.join(", "))}.</p>`);
}

// ------------------------------------------------------------------ tugas: rencana transaksi
async function tugasRencana() {
  const kode = $("#rc-kode")?.value || "ANTM", modal = num($("#rc-modal")?.value || 10000000), pemula = ($("#rc-pengalaman")?.value || "pemula") === "pemula";
  const d = await infoEmiten(kode), ks = (await kesimpulan([kode]))[kode] || [];
  const harga = num(d.harga), porsi = num(pemula ? d.posPemula : d.posMaks), sl = Math.max(num(d.sl) || 0, num(d.cl) || 0);
  const alokasi = modal * (isNaN(porsi) ? 10 : porsi) / 100, lot = Math.floor(alokasi / (harga * 100));
  const risiko = lot * 100 * (harga - sl);
  const hindari = ks.some(r => r.n === "SinyalHindari");
  tampil(`<h1>Berapa lot yang dibeli & kapan cut loss?</h1><p class="sub">Rencana transaksi (trading plan) dari aturan pakar: ukuran posisi (Van Tharp, Ellen May "start small"), batas rugi (William O'Neil 7–8% dan 2× ATR), target untung (3× ATR).</p>
  <div class="input">${pilihEmiten("rc-kode", kode)}<label>Modal (Rp)<input id="rc-modal" type="number" step="1000000" value="${modal}"></label>
  <label>Pengalaman<select id="rc-pengalaman"><option value="pemula" ${pemula ? "selected" : ""}>Pemula</option><option value="ahli" ${!pemula ? "selected" : ""}>Berpengalaman</option></select></label><button onclick="buka('rencana')">Hitung</button></div>
  ${hindari ? '<div class="vonis neg"><b>Peringatan: saham ini sedang diberi sinyal hindari</b>Rencana di bawah hanya untuk latihan; pertimbangkan saham lain.</div>' : ""}
  <div class="kartu"><ol style="margin:0;padding-left:20px;line-height:1.9">
    <li>Alokasikan maksimal <b>${f(porsi, 1)}% modal</b> (${rp(alokasi)}) → beli <b>${lot} lot</b> di sekitar ${rp(harga)} (${rp(lot * 100 * harga)}).</li>
    <li>Pasang <b>cut loss di ${rp(sl)}</b> (${f((sl / harga - 1) * 100, 1)}% dari harga beli). Jika tersentuh, jual tanpa menunda (O'Neil). Risiko maksimal ≈ <b>${rp(risiko)}</b> (${f(risiko / modal * 100, 2)}% modal).</li>
    <li>Ambil untung bertahap di <b>${rp(d.tp)}</b> (${pct((num(d.tp) / harga - 1) * 100, 1)}).</li>
    <li>${pemula ? "Sebagai pemula, ukuran posisi dipotong setengah (Ellen May: mulai kecil)." : "Ukuran posisi penuh menurut volatilitas (ATR) dan keyakinan sistem."}</li></ol></div>
  <p class="catatan">Batas cut loss memakai yang lebih ketat antara 2× ATR (${rp(d.sl)}) dan aturan 8% O'Neil (${rp(d.cl)}).</p>`);
}

// ------------------------------------------------------------------ tugas: sudah punya saham turun
async function tugasPunya() {
  const kode = $("#pn-kode")?.value || "BBCA", beli = num($("#pn-beli")?.value);
  const d = await infoEmiten(kode), ks = (await kesimpulan([kode]))[kode] || [], ada = n => ks.some(r => r.n === n);
  const cut = num((await q(`SELECT ?v WHERE { ex:Param_ONEIL_CUTLOSS ex:nilaiParameter ?v }`))[0]?.v);
  const hb = isNaN(beli) ? num(d.harga) * 1.1 : beli, rugi = (num(d.harga) / hb - 1) * 100;
  const pandangan = [
    ["William O'Neil (cut loss)", rugi <= -cut ? ["neg", `Rugi ${f(rugi)}% sudah melewati batas ${f(cut, 0)}% → jual, jangan average down.`] : ["pos", `Rugi ${f(rugi)}% masih dalam batas ${f(cut, 0)}%.`]],
    ["Ellen May (blue chip)", ada("JanganPanicSellEllenMay") ? ["pos", "Blue chip berfundamental kuat sedang turun → jangan panic sell."] : ada("FundamentalKuat") ? ["pos", "Fundamental masih kuat; penurunan harga belum tentu penurunan kualitas."] : ["neg", "Fundamental tidak kuat; tidak ada alasan fundamental untuk menahan."]],
    ["Wyckoff & bandarmology", ada("DistribusiBandar") || ada("FaseDistribusiWyckoff") || ada("FaseMarkDownWyckoff") ? ["neg", "Bandar sedang distribusi / fase mark-down → waspada."] : ada("AkumulasiBandar") || ada("AkumulasiTersembunyi") ? ["pos", "Bandar masih akumulasi."] : ["info", "Aksi bandar netral."]],
    ["Sinyal sistem", ada("SinyalExit") || ada("SinyalHindari") ? ["neg", "Ada sinyal exit/hindari."] : ["info", "Tidak ada sinyal exit."]],
  ];
  const n = pandangan.filter(p => p[1][0] === "neg").length;
  const v = n >= 2 ? ["neg", "Pertimbangkan menjual / mengurangi posisi"] : n === 1 ? ["info", "Pakar berbeda pendapat: kurangi sebagian atau pasang batas rugi"] : ["pos", "Tahan, sambil pasang batas rugi"];
  tampil(`<h1>Saham saya turun: jual atau tahan?</h1><p class="sub">Masukkan harga beli Anda. Sistem menampilkan pandangan beberapa pakar, karena di sinilah pendapat pakar sering berbeda.</p>
  <div class="input">${pilihEmiten("pn-kode", kode)}<label>Harga beli Anda (Rp)<input id="pn-beli" type="number" value="${Math.round(hb)}"></label><button onclick="buka('punya')">Nilai</button></div>
  <div class="vonis ${v[0]}"><b>${v[1]}</b>Harga sekarang ${rp(d.harga)} · posisi Anda ${pct(rugi)}</div>
  <div class="kartu"><table><tr><th>Pakar</th><th>Pandangan</th></tr>${pandangan.map(([p, [s, t]]) => `<tr><td><b>${p}</b></td><td><span class="tag ${s}">${s === "pos" ? "Tahan" : s === "neg" ? "Waspada" : "Netral"}</span> ${t}</td></tr>`).join("")}</table></div>`);
}

// ------------------------------------------------------------------ tugas: hindari
async function tugasHindari() {
  const kls = ["SinyalHindari", "BullTrapBahaya", "FalseBreakoutBahaya", "ZonaDistress", "ValueTrap", "RisikoManipulasiLaba", "IndikasiSahamGorengan", "RisikoGoingConcern", "RisikoPumpAndDump", "FallenAngelMinervini"];
  const rows = await q(`SELECT ?kode (SAMPLE(?l) AS ?label) (GROUP_CONCAT(DISTINCT ?cl; separator=" | ") AS ?alasan) (GROUP_CONCAT(DISTINCT ?pkn; separator=", ") AS ?pakar) WHERE {
  ?e ex:kodeSaham ?kode ; rdfs:label ?l ; a ?c . FILTER(?c IN (${kls.map(k => "ex:" + k).join(", ")})) ?c rdfs:label ?cl .
  OPTIONAL { ?c ex:prinsipPenentu ?p . ?p ex:dikemukakanOleh ?pk . ?pk rdfs:label ?pkn } FILTER NOT EXISTS { ?e a ex:EmitenUji } } GROUP BY ?kode ORDER BY ?kode`);
  tampil(`<h1>Saham yang sebaiknya dihindari</h1><p class="sub">Termasuk <b>pola chart yang tampak bagus tetapi berbahaya</b> menurut pakar: bull trap (William Hartanto) dan false breakout (Andy Senjaya), serta risiko kebangkrutan (Altman), manipulasi laba (Beneish), dan saham gorengan.</p>
  <div class="kartu"><table><tr><th>Saham</th><th>Alasan</th><th>Pakar</th></tr>${rows.map(r => `<tr><td><span class="kode">${r.kode}</span><div class="nama">${esc(nama(r.label))}</div></td>
  <td>${r.alasan.split(" | ").map(a => `<span class="tag neg">${esc(a)}</span>`).join("")}</td><td class="pakar">${esc(r.pakar)}</td></tr>`).join("") || '<tr><td colspan="3">Tidak ada.</td></tr>'}</table></div>`);
}

// ------------------------------------------------------------------ tugas: kondisi pasar
async function kondisi(ds = PELLET) {
  const r = await q(`SELECT ?p ?v WHERE { ?k a ex:KondisiPasarAktif ; ?p ?v . FILTER(isLiteral(?v)) FILTER(STRSTARTS(STR(?p), STR(ex:))) }`, ds);
  const o = {}; r.forEach(x => o[x.p.replace(NS, "")] = x.v); return o;
}
async function kelasPasar(ds = PELLET) {
  return q(`SELECT DISTINCT ?n ?label WHERE { ?k a ex:KondisiPasarAktif ; a ?c . ?c rdfs:label ?label . FILTER(?c IN (ex:RisikoGeopolitikTinggi, ex:RisikoGeopolitikEkstrem, ex:AncamanGeopolitikTinggi, ex:PasarGlobalTakut, ex:TekananPesimismeMedia, ex:ZonaWaktuPembalikan)) BIND(STRAFTER(STR(?c), "#") AS ?n) }`, ds);
}
async function tugasPasar() {
  const k = await kondisi(), kp = await kelasPasar();
  const reg = await q(`SELECT ?label ?stres WHERE { ?k a ex:KondisiPasarAktif ; ex:regimeTerdeteksi ?r ; ex:skorStresPasar ?stres . ?r rdfs:label ?label } LIMIT 1`);
  let pasar = []; try { pasar = (await (await fetch("/api/pasar")).json()).data || []; } catch (e) {}
  const kel = ["Indeks", "Komoditas", "Kurs", "Yield"];
  tampil(`<h1>Kondisi pasar hari ini</h1><p class="sub">Regime pasar menentukan cara sistem menimbang analisis (Ray Dalio: strategi berubah mengikuti regime).</p>
  <div class="vonis ${num(reg[0]?.stres) >= 8 ? "neg" : num(reg[0]?.stres) >= 5 ? "info" : "pos"}"><b>${esc(reg[0]?.label || "-")}</b>Skor stres pasar ${f(reg[0]?.stres, 0)} dari 12.
  ${kp.length ? "Kesimpulan pakar tentang pasar: " + kp.map(x => `<span class="tag neg">${esc(x.label)}</span>`).join("") : ""}</div>
  <div class="angka">
    <div><small>IHSG vs akhir 2025</small><b>${pct(k.drawdownIHSGPersen)}</b></div><div><small>IHSG 1 bulan</small><b>${pct(k.perubahanIHSG1BulanPersen)}</b></div>
    <div><small>USD/IDR</small><b>${f(k.kursUSDIDR, 0)}</b></div><div><small>BI-Rate</small><b>${f(k.biRatePersen, 2)}%</b></div>
    <div><small>CDS 5 tahun</small><b>${f(k.cds5YBps, 0)} bps</b></div><div><small>Emas</small><b>US$${f(k.emasUSD, 0)}</b></div>
    <div><small>Brent</small><b>US$${f(k.brentUSD, 1)}</b></div><div><small>VIX</small><b>${f(k.vixLevel, 1)}</b></div>
    <div><small>Risiko geopolitik (GPR)</small><b>${f(k.gprGlobal, 0)}</b></div><div><small>Berita negatif 30 hari</small><b>${f(k.pesimismeMediaPersen, 0)}%</b></div></div>
  ${pasar.length ? kel.map(g => { const a = pasar.filter(p => p.kelompok === g); return a.length ? `<h3>${g}</h3><div class="kartu"><table><tr><th>Nama</th><th class="n">Terakhir</th><th class="n">1 hari</th><th class="n">1 bulan</th></tr>
    ${a.map(p => `<tr><td>${esc(p.nama)}</td><td class="n">${f(p.harga, 2)}</td><td class="n">${pct(p.perubahan1HariPersen, 2)}</td><td class="n">${pct(p.perubahan1BulanPersen, 1)}</td></tr>`).join("")}</table></div>` : ""; }).join("")
    : '<div class="kartu catatan">Data indeks global, komoditas, dan kurs real-time belum diambil. Klik <b>↻ Perbarui data</b> di kanan atas (butuh internet).</div>'}
  <p class="catatan">Waktu data indeks global: ${esc(pasar[0]?.waktu || "-")} WIB (Yahoo Finance, tertunda ±15 menit).</p>`);
}

// ------------------------------------------------------------------ tugas: geopolitik & berita
async function tugasGeo() {
  const k = await kondisi(), kp = await kelasPasar();
  const mv = await q(`SELECT ?m (SAMPLE(?ml) AS ?label) (GROUP_CONCAT(DISTINCT ?su; separator=", ") AS ?untung) (GROUP_CONCAT(DISTINCT ?sr; separator=", ") AS ?rugi) (GROUP_CONCAT(DISTINCT ?ev; separator=" · ") AS ?pemicu) WHERE {
  ?m a ex:PergerakanAktif ; rdfs:label ?ml . OPTIONAL { ?m ex:menguntungkanSektor ?s1 . ?s1 rdfs:label ?su } OPTIONAL { ?m ex:merugikanSektor ?s2 . ?s2 rdfs:label ?sr }
  OPTIONAL { ?e ex:memicuPergerakan ?m ; a ex:PeristiwaAktif ; rdfs:label ?ev } } GROUP BY ?m ORDER BY ?label`);
  const acl = await q(`SELECT (SAMPLE(?l) AS ?label) ?n ?b ?esk WHERE { ?e ex:jumlahKejadianACLED30Hari ?n ; ex:rataKejadianACLED30Hari ?b ; rdfs:label ?l . BIND(EXISTS { ?e a ex:EskalasiKonflikTerukur } AS ?esk) } GROUP BY ?e ?n ?b ?esk`);
  const ber = await q(`SELECT ?judul ?media ?tgl ?nada ?url WHERE { ?b a ex:Berita ; ex:judulBerita ?judul ; ex:namaMedia ?media ; ex:tanggalTerbit ?tgl ; ex:skorSentimenBerita ?nada . OPTIONAL { ?b ex:urlSumber ?url } } ORDER BY DESC(?tgl) LIMIT 15`);
  const s = v => v.replace(/Sektor /g, "");
  tampil(`<h1>Dampak geopolitik & berita terbaru</h1>
  <p class="sub">Risiko geopolitik diukur dengan <b>indeks GPR</b> (Caldara & Iacoviello, Federal Reserve) dan <b>jumlah kejadian konflik ACLED</b>, bukan dari judul berita saja. Dampaknya dirambatkan lewat rantai makro (Ray Dalio) ke sektor.</p>
  <div class="vonis ${kp.some(x => x.n.startsWith("RisikoGeo") || x.n === "AncamanGeopolitikTinggi") ? "neg" : "pos"}"><b>GPR global ${f(k.gprGlobal, 0)} · ancaman ${f(k.gprAncaman, 0)}</b>Rata-rata historis 1985–2019 = 100. ${kp.map(x => `<span class="tag neg">${esc(x.label)}</span>`).join("") || "Risiko geopolitik normal."}</div>
  ${acl.filter(a => a.label).length ? `<h3>Konflik terukur (ACLED, 30 hari)</h3><div class="kartu"><table><tr><th>Peristiwa</th><th class="n">Kejadian 30 hari</th><th class="n">Rata-rata normal</th><th>Status</th></tr>
  ${acl.filter(a => a.label).map(a => `<tr><td>${esc(a.label)}</td><td class="n">${f(a.n, 0)}</td><td class="n">${f(a.b, 0)}</td><td>${a.esk === "true" ? '<span class="tag neg">Eskalasi</span>' : '<span class="tag info">Normal</span>'}</td></tr>`).join("")}</table></div>`
    : '<div class="kartu catatan">Data ACLED belum ada. Isi ACLED_EMAIL & ACLED_PASSWORD di data/live/kunci_api.env lalu klik ↻ Perbarui data.</div>'}
  <h3>Rantai dampak yang sedang aktif</h3><div class="kartu"><table><tr><th>Pergerakan makro</th><th>Dipicu oleh</th><th>Sektor diuntungkan</th><th>Sektor dirugikan</th></tr>
  ${mv.map(m => `<tr><td><b>${esc(m.label)}</b></td><td class="pakar">${esc(m.pemicu || "indikator pasar")}</td><td>${esc(s(m.untung || "-"))}</td><td>${esc(s(m.rugi || "-"))}</td></tr>`).join("")}</table></div>
  <h3>Berita terbaru yang dibaca sistem</h3><div class="kartu"><table><tr><th>Tanggal</th><th>Judul</th><th>Media</th><th class="n">Nada</th></tr>
  ${ber.map(b => `<tr><td class="n">${esc(b.tgl.slice(0, 10))}</td><td>${b.url ? `<a href="${esc(b.url)}" target="_blank" rel="noopener">${esc(b.judul)}</a>` : esc(b.judul)}</td><td class="nama">${esc(b.media)}</td><td class="n">${pct(num(b.nada) * 100, 0).replace("%", "")}</td></tr>`).join("")}</table>
  <p class="catatan">Nada −100 (sangat negatif) s.d. +100. Bobot berita = kredibilitas media × peluruhan waktu; berita negatif meluruh lebih lambat (Heston & Sinha 2016).</p></div>`);
}

// ------------------------------------------------------------------ tugas: sektor
async function tugasSektor() {
  const rows = await q(`SELECT ?s (SAMPLE(?l) AS ?label) (SAMPLE(?ev) AS ?skor) (GROUP_CONCAT(DISTINCT ?kl; separator=" | ") AS ?status) (GROUP_CONCAT(DISTINCT ?tw; separator=", ") AS ?tail) (GROUP_CONCAT(DISTINCT ?hw; separator=", ") AS ?head) WHERE {
  ?s a ex:Sektor ; rdfs:label ?l . OPTIONAL { ?s ex:skorEkspektasiProbabilistik ?ev }
  OPTIONAL { ?s a ?c . ?c rdfs:label ?kl . FILTER(?c IN (ex:SektorBullishKuat, ex:SektorBullishModerat, ex:SektorNetral, ex:SektorBearish, ex:SektorInti, ex:SektorSatelit)) }
  OPTIONAL { ?s ex:memilikiTailwind ?t . ?t rdfs:label ?tw } OPTIONAL { ?s ex:memilikiHeadwind ?h . ?h rdfs:label ?hw } } GROUP BY ?s ORDER BY DESC(?skor)`);
  tampil(`<h1>Sektor mana yang sedang bagus?</h1><p class="sub">Langkah pertama memilih saham adalah memilih industri yang tepat (Timothy Ronald). Sektor dinilai di tiga skenario (Howard Marks: pikirkan rentang kemungkinan) dan fase siklus (Sam Stovall).</p>
  <div class="kartu"><table><tr><th>Sektor</th><th class="n">Skor harapan</th><th>Status</th><th>Angin pendorong</th><th>Angin penghambat</th></tr>
  ${rows.map(r => `<tr><td><b>${esc(r.label.replace("Sektor ", ""))}</b></td><td class="n">${f(r.skor)}</td>
  <td>${(r.status || "").split(" | ").filter(Boolean).map(x => `<span class="tag ${/Bearish/.test(x) ? "neg" : /Bullish|Inti|Satelit/.test(x) ? "pos" : "info"}">${esc(x)}</span>`).join("")}</td>
  <td class="pakar">${esc(r.tail || "-")}</td><td class="pakar">${esc(r.head || "-")}</td></tr>`).join("")}</table></div>`);
}

// ------------------------------------------------------------------ tugas: apa kata pakar
async function tugasPakar() {
  const daftarP = await q(`SELECT ?pk (SAMPLE(?l) AS ?nama) (SAMPLE(?a) AS ?area) (COUNT(DISTINCT ?p) AS ?n) WHERE { ?pk a ex:Pakar ; rdfs:label ?l ; ex:areaKeahlian ?a . ?p ex:dikemukakanOleh ?pk } GROUP BY ?pk ORDER BY ?nama`);
  const pilih = $("#pk")?.value || (daftarP.find(p => p.pk.endsWith("LoKhengHong")) || daftarP[0]).pk;
  const id = pilih.replace(NS, "");
  const pr = await q(`SELECT ?p ?jenis ?prinsip ?beda ?sumber ?url WHERE { ?p ex:dikemukakanOleh ex:${id} ; ex:ringkasanPrinsip ?prinsip ; ex:bedaDariPengetahuanUmum ?beda ; a ?j . ?j rdfs:subClassOf ex:PrinsipPakar .
  BIND(STRAFTER(STR(?j), "#") AS ?jenis) OPTIONAL { ?p ex:sumberReferensi ?sumber } OPTIONAL { ?p ex:urlSumber ?url } }`);
  const par = await q(`SELECT ?param ?v ?label ?status WHERE { ?x a ex:ParameterPakar ; ex:nilaiParameter ?v ; rdfs:label ?label ; ex:parameterDariPrinsip ?p . ?p ex:dikemukakanOleh ex:${id} .
  OPTIONAL { ?x ex:statusValidasi ?status } BIND(STRAFTER(STR(?x), "Param_") AS ?param) FILTER(!STRSTARTS(?param, "R_")) } ORDER BY ?param`);
  const em = await q(`SELECT (SAMPLE(?cl) AS ?kesimpulan) (GROUP_CONCAT(DISTINCT ?kode; separator=", ") AS ?emiten) WHERE { ?c ex:prinsipPenentu ?p ; rdfs:label ?cl ; ex:sifatKesimpulan ?sf . ?p ex:dikemukakanOleh ex:${id} .
  ?e a ?c ; ex:kodeSaham ?kode . FILTER NOT EXISTS { ?e a ex:EmitenUji } } GROUP BY ?c`);
  tampil(`<h1>Apa kata para pakar?</h1><p class="sub">${daftarP.length} pakar dimodelkan. Setiap aturan SWRL berasal dari prinsip seorang pakar; angka acuannya bisa dilihat dan diubah.</p>
  <div class="input"><label>Pakar<select id="pk" onchange="buka('pakar')">${daftarP.map(p => `<option value="${p.pk}" ${p.pk === pilih ? "selected" : ""}>${esc(p.nama)} — ${esc(p.area)}</option>`).join("")}</select></label></div>
  <h3>Prinsip</h3>${pr.map(p => `<div class="kartu">${esc(p.prinsip)}<div class="pakar">Beda dari pengetahuan umum: ${esc(p.beda)}<br>Sumber: ${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.sumber || p.url)}</a>` : esc(p.sumber || "-")} · ${esc(p.p.replace(NS, ""))}</div></div>`).join("")}
  ${par.length ? `<h3>Angka acuan pakar (bisa diubah di "Ubah angka acuan pakar")</h3><div class="kartu"><table><tr><th>Parameter</th><th>Arti</th><th class="n">Nilai</th><th>Status</th></tr>
  ${par.map(p => `<tr><td class="kode">${esc(p.param)}</td><td>${esc(p.label.split(" = ")[0])}</td><td class="n">${f(p.v, 3)}</td><td class="pakar">${esc(p.status || "")}</td></tr>`).join("")}</table></div>` : ""}
  <h3>Saham yang saat ini memenuhi kesimpulan pakar ini</h3><div class="kartu"><table><tr><th>Kesimpulan</th><th>Saham</th></tr>
  ${em.map(e => `<tr><td><b>${esc(e.kesimpulan)}</b></td><td>${esc(e.emiten)}</td></tr>`).join("") || '<tr><td colspan="2">Belum ada saham yang memenuhi.</td></tr>'}</table></div>`);
}

// ------------------------------------------------------------------ tugas: simulasi (Jena live)
const SIM = [
  ["gprGlobal", "Indeks risiko geopolitik (GPR)", null], ["gprAncaman", "GPR subindeks ancaman", null], ["vixLevel", "VIX (ketakutan pasar AS)", null],
  ["pesimismeMediaPersen", "Berita negatif 30 hari (%)", null], ["emasUSD", "Harga emas (US$/oz)", "Makro_Emas"], ["brentUSD", "Harga minyak Brent (US$)", "Makro_Brent"],
  ["kursUSDIDR", "Kurs USD/IDR", "Makro_USDIDR"], ["cds5YBps", "CDS Indonesia 5 tahun (bps)", "Makro_CDS5Y"], ["hariMenujuPembalikanAstronacci", "Hari menuju tanggal siklus Astronacci", null],
];
async function ringkasHasil(ds) {
  const top = {};
  for (const h of Object.keys(HORIZON)) {
    top[h] = (await q(`SELECT ?kode WHERE { ?e a ex:${HORIZON[h].kelas} ; ex:kodeSaham ?kode ; ex:${HORIZON[h].prop} ?s . FILTER NOT EXISTS { ?e a ex:EmitenUji } FILTER NOT EXISTS { ?e a ex:SinyalHindari } } ORDER BY DESC(?s) LIMIT 10`, ds)).map(r => r.kode);
  }
  const reg = await q(`SELECT ?label WHERE { ?k a ex:KondisiPasarAktif ; ex:regimeTerdeteksi ?r . ?r rdfs:label ?label } LIMIT 1`, ds);
  const tp = (await q(`SELECT ?kode WHERE { ?e a ex:KandidatTopPickAdaptif ; ex:kodeSaham ?kode FILTER NOT EXISTS { ?e a ex:EmitenUji } } ORDER BY ?kode`, ds)).map(r => r.kode);
  const kls = ["KandidatValueLKH", "BisnisBerkualitasBuffett", "PeluangKontrarianBuffett", "KandidatCANSLIM", "PeluangReversiTetlock", "SinyalReversalAstronacci", "SinyalHindari"];
  const n = {}; for (const c of kls) n[c] = (await q(`SELECT (COUNT(DISTINCT ?e) AS ?n) WHERE { ?e a ex:${c} ; ex:kodeSaham ?k FILTER NOT EXISTS { ?e a ex:EmitenUji } }`, ds))[0].n;
  return { top, reg: reg[0]?.label, tp, n, pasar: (await kelasPasar(ds)).map(x => x.label) };
}
function banding(a, b) {
  const baris = (judul, x, y) => { const masuk = y.filter(k => !x.includes(k)), keluar = x.filter(k => !y.includes(k));
    return `<tr><td><b>${judul}</b></td><td>${esc(x.join(", ") || "-")}</td><td>${esc(y.join(", ") || "-")}${masuk.length ? `<br><span class="tag pos">masuk: ${masuk.join(", ")}</span>` : ""}${keluar.length ? `<span class="tag neg">keluar: ${keluar.join(", ")}</span>` : ""}</td></tr>`; };
  return `<div class="kartu"><table><tr><th>Hasil</th><th>Sebelum</th><th>Sesudah</th></tr>
  <tr><td><b>Regime pasar</b></td><td>${esc(a.reg)}</td><td>${esc(b.reg)}</td></tr>
  ${baris("Kesimpulan pakar tentang pasar", a.pasar, b.pasar)}${baris("Top pick (adaptif)", a.tp, b.tp)}
  ${Object.keys(HORIZON).map(h => baris("Rekomendasi " + h, a.top[h], b.top[h])).join("")}
  ${Object.keys(a.n).map(c => `<tr><td>${c}</td><td class="n">${a.n[c]} saham</td><td>${b.n[c]} saham ${a.n[c] !== b.n[c] ? `<span class="tag info">${num(b.n[c]) - num(a.n[c]) > 0 ? "+" : ""}${num(b.n[c]) - num(a.n[c])}</span>` : ""}</td></tr>`).join("")}</table></div>`;
}
async function tugasSimulasi() {
  const k = await kondisi(LIVE);
  tampil(`<h1>Simulasi: bagaimana jika terjadi…?</h1><p class="sub">Ubah input awal (geopolitik, sentimen, makro). Knowledge base menalar ulang dengan aturan pakar yang sama di server Jena, lalu menunjukkan apa yang berubah. Data asli tidak tersentuh; klik "Kembalikan" untuk mengulang.</p>
  <div class="kartu"><div class="angka">${SIM.map(([p, l]) => `<div><small>${l}</small><input id="sim-${p}" type="number" step="any" value="${isNaN(num(k[p])) ? "" : num(k[p])}" placeholder="kosong"></div>`).join("")}</div>
  <p style="margin:14px 0 0"><button onclick="jalankanSimulasi()">Jalankan simulasi</button> <button class="ghost" onclick="kembalikan()">Kembalikan ke data asli</button></p></div>
  <p class="catatan">Contoh: GPR 220 (perang terbuka), VIX 40, berita negatif 75%, emas turun ke 3.500 (kill switch tesis emas), atau tanggal siklus Astronacci = 1.</p><div id="hasil-sim"></div>`);
}
async function jalankanSimulasi() {
  $("#hasil-sim").innerHTML = '<div class="muat">Menalar ulang… (beberapa detik)</div>';
  try {
    const sebelum = await ringkasHasil(LIVE), k = await kondisi(LIVE);
    const pasarIRI = (await q(`SELECT ?k WHERE { ?k a ex:KondisiPasarAktif } LIMIT 1`, LIVE))[0].k;
    let u = [];
    for (const [p, , makro] of SIM) {
      const v = $(`#sim-${p}`).value; if (v === "" || num(v) === num(k[p])) continue;
      u.push(`DELETE { <${pasarIRI}> ex:${p} ?o } WHERE { <${pasarIRI}> ex:${p} ?o } ;\nINSERT DATA { <${pasarIRI}> ex:${p} "${num(v)}"^^xsd:double }`);
      if (makro) u.push(`DELETE { ex:${makro} ex:nilaiIndikator ?o } WHERE { ex:${makro} ex:nilaiIndikator ?o } ;\nINSERT DATA { ex:${makro} ex:nilaiIndikator "${num(v)}"^^xsd:double }`);
    }
    if (!u.length) { $("#hasil-sim").innerHTML = '<p class="catatan">Tidak ada input yang diubah.</p>'; return; }
    await upd(u.join(" ;\n"));
    const sesudah = await ringkasHasil(LIVE);
    $("#hasil-sim").innerHTML = `<h3>Apa yang berubah</h3>${banding(sebelum, sesudah)}` + dasar();
  } catch (e) { $("#hasil-sim").innerHTML = `<p class="galat">${esc(e.message)}</p>`; }
}
async function kembalikan() {
  $("#hasil-sim") && ($("#hasil-sim").innerHTML = '<div class="muat">Mengembalikan data asli…</div>');
  await fetch("/api/reset", { method: "POST" }); buka(TUGAS);
}

// ------------------------------------------------------------------ tugas: ubah parameter pakar
async function tugasParameter() {
  const par = await q(`SELECT ?x ?v ?label ?pakar WHERE { ?x a ex:ParameterPakar ; ex:nilaiParameter ?v ; rdfs:label ?label ; ex:parameterDariPrinsip ?p . ?p ex:dikemukakanOleh ?pk . ?pk rdfs:label ?pakar .
  FILTER(!STRSTARTS(STRAFTER(STR(?x), "Param_"), "R_")) FILTER(!STRSTARTS(STRAFTER(STR(?x), "Param_"), "NOL")) FILTER(!STRSTARTS(STRAFTER(STR(?x), "Param_"), "SATU")) FILTER(!STRSTARTS(STRAFTER(STR(?x), "Param_"), "SERATUS")) } ORDER BY ?pakar ?x`, LIVE);
  const uniq = [...new Map(par.map(p => [p.x, p])).values()];
  const pilih = $("#par")?.value || (uniq.find(p => p.x.endsWith("LKH_PER_MAKS")) || uniq[0]).x;
  const cur = uniq.find(p => p.x === pilih);
  tampil(`<h1>Ubah angka acuan pakar</h1><p class="sub">Aturan SWRL tidak berisi angka. Semua ambang, poin, dan bobot dibaca dari parameter pakar. Ubah satu parameter dan lihat dampaknya pada rekomendasi, tanpa menyentuh aturan. Perubahan permanen dilakukan di <code>data/parameter_pakar.csv</code>.</p>
  <div class="input"><label>Parameter<select id="par" onchange="buka('parameter')">${uniq.map(p => `<option value="${p.x}" ${p.x === pilih ? "selected" : ""}>${esc(p.pakar)} — ${esc(p.label.split(" = ")[0])}</option>`).join("")}</select></label>
  <label>Nilai sekarang: ${f(cur.v, 3)} → nilai baru<input id="par-v" type="number" step="any" value="${num(cur.v)}"></label><button onclick="terapkanParameter()">Terapkan</button>
  <button class="ghost" onclick="kembalikan()">Kembalikan</button></div><div id="hasil-sim"></div>`);
}
async function terapkanParameter() {
  $("#hasil-sim").innerHTML = '<div class="muat">Menalar ulang… (beberapa detik)</div>';
  try {
    const x = $("#par").value, v = num($("#par-v").value);
    const dt = (await q(`SELECT (DATATYPE(?v) AS ?t) WHERE { <${x}> ex:nilaiParameter ?v }`, LIVE))[0]?.t || "http://www.w3.org/2001/XMLSchema#double";
    const lit = dt.endsWith("integer") ? `"${Math.round(v)}"^^xsd:integer` : `"${v}"^^xsd:double`;
    const sebelum = await ringkasHasil(LIVE);
    await upd(`DELETE { <${x}> ex:nilaiParameter ?o } WHERE { <${x}> ex:nilaiParameter ?o } ;\nINSERT DATA { <${x}> ex:nilaiParameter ${lit} }`);
    const sesudah = await ringkasHasil(LIVE);
    $("#hasil-sim").innerHTML = `<h3>Dampak mengubah ${esc(x.replace(NS, ""))} menjadi ${f(v, 3)}</h3>${banding(sebelum, sesudah)}` + dasar();
  } catch (e) { $("#hasil-sim").innerHTML = `<p class="galat">${esc(e.message)}</p>`; }
}

// ------------------------------------------------------------------ navigasi
const PETA = { sekarang: () => tugasHorizon("sekarang"), bulanan: () => tugasHorizon("bulanan"), tahunan: () => tugasHorizon("tahunan"), profil: tugasProfil, dividen: tugasDividen,
  pakarpilih: tugasPakarPilih, cek: tugasCek, rencana: tugasRencana, punya: tugasPunya, hindari: tugasHindari, pasar: tugasPasar, geo: tugasGeo, sektor: tugasSektor,
  pakar: tugasPakar, simulasi: tugasSimulasi, parameter: tugasParameter };
async function buka(t) {
  if (!(t in PETA)) t = "sekarang";
  TUGAS = t; LOG = [];
  document.querySelectorAll("#tugas a").forEach(a => a.classList.toggle("aktif", a.dataset.t === t));
  if (location.hash !== "#" + t) history.replaceState(null, "", "#" + t);
  $("#isi").innerHTML = '<div class="muat">Menanyai knowledge base…</div>';
  try { await PETA[t](); } catch (e) { galat(e); }
}
document.querySelectorAll("#tugas a").forEach(a => a.onclick = () => buka(a.dataset.t));
(async () => {
  // Bila server sedang memperbarui data saat halaman dibuka, tampilkan ulang hasilnya begitu selesai
  let tadiJalan = !!(await status() || {}).sedang_berjalan;
  setInterval(async () => { const s = await status(); if (s && tadiJalan && !s.sedang_berjalan) buka(TUGAS); tadiJalan = !!(s && s.sedang_berjalan); }, 10000);
  try { EMITEN = await q(`SELECT ?kode (SAMPLE(?l) AS ?label) WHERE { ?e a ex:Emiten ; ex:kodeSaham ?kode ; rdfs:label ?l FILTER NOT EXISTS { ?e a ex:EmitenUji } } GROUP BY ?kode ORDER BY ?kode`); }
  catch (e) { return galat(e); }
  buka(location.hash.slice(1));
})();
