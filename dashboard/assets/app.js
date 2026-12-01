/* SahamExpertKB — dashboard berbasis TUGAS. Semua jawaban = SPARQL ke Fuseki (dataset /saham-pellet = hasil Pellet;
   /saham = penalaran Jena live untuk simulasi). Grafik hanya dipakai untuk menjawab tugas (skor, harga & level keputusan, gauge risiko). */
const NS = "http://kbr.kelompok9.id/ontologi/SahamExpertKB.owl#";
const PFX = `PREFIX ex: <${NS}>\nPREFIX rdfs: <http://www.w3.org/2000/01/rdf-schema#>\nPREFIX xsd: <http://www.w3.org/2001/XMLSchema#>\n`;
const PELLET = "saham-pellet", LIVE = "saham";
let SEBELUM = null, LOG = [], EMITEN = [], TUGAS = "dashboard", PASAR_DATA = [], SERI = {}, CEK_KODE = "ANTM";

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
  return `<label>Kode saham<select id="${id}">${EMITEN.map(e => `<option value="${e.kode}" ${e.kode === nilai ? "selected" : ""}>${e.kode} (${esc(nama(e.label))})</option>`).join("")}</select></label>`;
}

// ------------------------------------------------------------------ riwayat harga, logo, running ticker
async function muatSeri() { try { SERI = await (await fetch("/api/seri")).json(); } catch (e) { SERI = {}; } }
const riwayat = k => SERI[k] && SERI[k].c && SERI[k].c.length ? SERI[k] : null;
function ubah(k, n) { const r = riwayat(k); if (!r || r.c.length <= n) return NaN; const c = r.c; return (c[c.length - 1] / c[c.length - 1 - n] - 1) * 100; }
const spark = (k, n = 63) => { const r = riwayat(k); return r ? sparkline(r.c.slice(-n)) : '<span class="catatan">–</span>'; };
const sel = (kode, label, ket = "") => `<div class="saham">${logoEmiten(kode)}<div><span class="kode">${kode}</span><div class="nama">${esc(nama(label))}${ket ? " · " + esc(ket) : ""}</div></div></div>`;
function bukaCek(k) { CEK_KODE = k; buka("cek"); }
function grafikMomentum(kodes, n = 63) {
  const ada = kodes.filter(k => riwayat(k)).slice(0, 5);
  if (!ada.length) return '<p class="catatan">Riwayat harga belum ada. Klik ↻ Perbarui data.</p>';
  const t = riwayat(ada[0]).t.slice(-n), pal = [WARNA.utama, WARNA.aksen, WARNA.naik, WARNA.kuning, "#7c3aed"];
  return grafikGaris(t, ada.map((k, i) => { const c = riwayat(k).c.slice(-n); return { nama: k, warna: pal[i], v: c.map(x => (x / c[0] - 1) * 100) }; }),
    { tinggi: 240, fmt: v => (v >= 0 ? "+" : "") + _fmtAngka(v, 1) + "%", refs: [{ v: 0, label: "", warna: "#94a3b8" }] });
}
function pasangTicker(pasar) {
  const nm = Object.fromEntries((pasar || []).map(p => [p.simbol, p]));
  const item = (k, judul, logo, klik) => { const r = riwayat(k); if (!r) return ""; const c = r.c, h = c[c.length - 1], d = c.length > 1 ? (h / c[c.length - 2] - 1) * 100 : 0;
    return `<span class="t-item" ${klik ? `onclick="${klik}"` : ""}>${logo}<b>${esc(judul)}</b><span class="h">${f(h, h < 100 ? 2 : 0)}</span><span class="c ${d >= 0 ? "naik" : "turun"}">${d >= 0 ? "▲" : "▼"} ${f(Math.abs(d), 2)}%</span></span>`; };
  const grup = [["INDEKS", Object.keys(PASAR_INFO).filter(s => !PASAR_INFO[s][3] && !/=X$|\^TNX/.test(s))], ["KOMODITAS", Object.keys(PASAR_INFO).filter(s => PASAR_INFO[s][3])], ["KURS & YIELD", Object.keys(PASAR_INFO).filter(s => /=X$|\^TNX/.test(s))]];
  let html = grup.map(([g, sims]) => `<span class="t-sep">${g}</span>` + sims.map(s => item(s, PASAR_INFO[s][0], logoPasar(s, 20), "buka('pasar')")).join("")).join("");
  html += `<span class="t-sep">SAHAM BEI</span>` + Object.keys(EMITEN_WEB).sort().map(k => item(k, k, logoEmiten(k, 20), `bukaCek('${k}')`)).join("");
  if (!html.includes("t-item")) html = '<span class="t-sep">Harga live belum diambil — klik ↻ Perbarui data</span>';
  const n = (html.match(/t-item/g) || []).length;
  $("#ticker-jalur").innerHTML = html + html;
  $("#ticker-jalur").style.setProperty("--durasi", Math.max(60, n * 3.2) + "s");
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
      `Data per <b>${esc(s.waktu_data || s.tanggal_acuan)}</b>${s.interval_menit ? ` · otomatis tiap ${s.interval_menit} menit` : ""}`;
    $("#sisi-teks") && ($("#sisi-teks").innerHTML = s.sedang_berjalan ? "Sedang diperbarui…" : (tanda || "Belum ada data live"));
    $("#btn-perbarui").disabled = !!s.sedang_berjalan;
    return s;
  } catch (e) { $("#dot").className = "dot err"; $("#status-teks").textContent = "Server dashboard tidak merespons"; }
}
async function perbaruiData() {
  $("#btn-perbarui").disabled = true;
  await fetch("/api/perbarui", { method: "POST" });
  const tunggu = setInterval(async () => { const s = await status(); if (s && !s.sedang_berjalan) { clearInterval(tunggu); await muatSeri(); PASAR_DATA = (await (await fetch("/api/pasar")).json()).data || []; pasangTicker(PASAR_DATA); buka(TUGAS); } }, 4000);
  status();
}


// ================================================================== DASHBOARD (ringkasan semua tugas)
let DASH = { rentang: 126, tab: "rek" };
function ihsgArea() {
  const r = riwayat("^JKSE"); if (!r) return '<p class="catatan">Riwayat IHSG belum ada. Klik ↻ Perbarui data.</p>';
  const n = DASH.rentang, a = Math.max(0, r.c.length - n), c = r.c.slice(a);
  return grafikGaris(r.t.slice(a), [{ nama: "IHSG", v: c, warna: WARNA.aksen, tebal: 2.4, area: true }], { tinggi: 400, fmt: v => f(v, 0) });
}
function gantiRentang(n, el) {
  DASH.rentang = n; document.querySelectorAll("#seg-ihsg button").forEach(b => b.classList.toggle("on", b === el));
  const r = riwayat("^JKSE"); $("#ihsg-grafik").innerHTML = ihsgArea();
  if (r) { const c = r.c, a = Math.max(0, c.length - n), ch = (c[c.length - 1] / c[a] - 1) * 100; $("#ihsg-ubah").innerHTML = `${pct(ch, 2)} <span class="catatan">dalam ${$("#seg-ihsg .on").textContent}</span>`; }
}
function tabPergerakan(t, el) {
  DASH.tab = t; document.querySelectorAll("#seg-gerak button").forEach(b => b.classList.toggle("on", b === el)); $("#gerak-isi").innerHTML = daftarGerak();
}
let _DASH_ROWS = [];
function daftarGerak() {
  const rows = _DASH_ROWS.map(r => ({ ...r, d1: ubah(r.kode, 1) }));
  const pilih = DASH.tab === "rek" ? rows.filter(r => r.lolosS === "true").sort((a, b) => num(b.s) - num(a.s))
    : DASH.tab === "naik" ? rows.filter(r => !isNaN(r.d1)).sort((a, b) => b.d1 - a.d1) : rows.filter(r => !isNaN(r.d1)).sort((a, b) => a.d1 - b.d1);
  return pilih.slice(0, 4).map(r => `<div class="watch"><div onclick="bukaCek('${r.kode}')">${logoEmiten(r.kode, 40)}<div><b>${r.kode}</b><div class="nama">${esc(nama(r.label))}</div></div>
    <div class="kanan-w"><b>${rp(r.harga)}</b><small class="${(r.d1 || 0) >= 0 ? "naik" : "turun"}">${isNaN(r.d1) ? "–" : ((r.d1 >= 0 ? "↑ " : "↓ ") + f(Math.abs(r.d1), 2) + "%")}</small></div></div></div>
    <div class="dua-tombol"><button class="ghost" onclick="CEK_KODE='${r.kode}';buka('rencana')">Rencana beli</button><button onclick="bukaCek('${r.kode}')">Alasan pakar</button></div>`).join("") || '<p class="catatan">Tidak ada data.</p>';
}
async function tugasDashboard() {
  const rows = await q(`SELECT ?kode (SAMPLE(?l) AS ?label) (SAMPLE(?h) AS ?harga) (SAMPLE(?a) AS ?s) (SAMPLE(?b) AS ?b2) (SAMPLE(?c) AS ?t) (SAMPLE(?sl) AS ?sektor)
    (SAMPLE(?x1) AS ?lolosS) (SAMPLE(?x2) AS ?lolosB) (SAMPLE(?x3) AS ?lolosT) (SAMPLE(?x4) AS ?hindari) WHERE {
    ?e ex:kodeSaham ?kode ; rdfs:label ?l ; ex:hargaPenutupan ?h ; ex:termasukSektor ?sx . ?sx rdfs:label ?sl . FILTER NOT EXISTS { ?e a ex:EmitenUji }
    OPTIONAL { ?e ex:skorHorizonSekarang ?a } OPTIONAL { ?e ex:skorHorizonBulanan ?b } OPTIONAL { ?e ex:skorHorizonTahunan ?c }
    BIND(EXISTS { ?e a ex:RekomendasiSekarang } AS ?x1) BIND(EXISTS { ?e a ex:RekomendasiBulanan } AS ?x2) BIND(EXISTS { ?e a ex:RekomendasiTahunan } AS ?x3) BIND(EXISTS { ?e a ex:SinyalHindari } AS ?x4)
  } GROUP BY ?kode ORDER BY DESC(?s)`);
  _DASH_ROWS = rows;
  const k = await kondisi();
  const reg = await q(`SELECT ?label ?stres WHERE { ?k a ex:KondisiPasarAktif ; ex:regimeTerdeteksi ?r ; ex:skorStresPasar ?stres . ?r rdfs:label ?label } LIMIT 1`);
  const sek = await q(`SELECT (SAMPLE(?l) AS ?label) (SAMPLE(?ev) AS ?skor) WHERE { ?s a ex:Sektor ; rdfs:label ?l ; ex:skorEkspektasiProbabilistik ?ev } GROUP BY ?s ORDER BY DESC(?skor)`);
  const r = riwayat("^JKSE"), ih = r ? r.c[r.c.length - 1] : NaN, ih1 = ubah("^JKSE", 1);
  const n = { s: rows.filter(x => x.lolosS === "true" && x.hindari !== "true").length, b: rows.filter(x => x.lolosB === "true" && x.hindari !== "true").length, t: rows.filter(x => x.lolosT === "true" && x.hindari !== "true").length, h: rows.filter(x => x.hindari === "true").length };
  const watch = rows.filter(x => x.lolosS === "true" && x.hindari !== "true").slice(0, 6);
  const stres = num(reg[0]?.stres), warnaStres = stres >= 8 ? "turun" : stres >= 5 ? "" : "naik";
  const rentang = [[21, "1 B"], [63, "3 B"], [126, "6 B"], [252, "1 T"]];
  const ch = r ? (r.c[r.c.length - 1] / r.c[Math.max(0, r.c.length - DASH.rentang)] - 1) * 100 : NaN;
  tampil(`<div class="kepala"><div><h1>Dashboard</h1><p class="sub">Ringkasan pasar & rekomendasi pakar hari ini. Klik kartu atau saham untuk jawaban lengkap.</p></div></div>
  <div class="kpi">
    <div onclick="buka('pasar')"><small>${logoPasar("^JKSE", 20)} IHSG</small><b>${f(ih, 0)}</b><span class="kecil">${pct(ih1, 2)} hari ini · ${pct(ubah("^JKSE", 21), 1)} 1 bln</span></div>
    <div onclick="buka('pasar')"><small>Regime pasar</small><b class="${warnaStres}" style="font-size:18px;line-height:1.35">${esc(reg[0]?.label || "-")}</b><span class="kecil">Skor stres ${f(stres, 0)} / 12</span></div>
    <div onclick="buka('geo')"><small>Risiko geopolitik (GPR)</small><b>${f(k.gprGlobal, 0)}</b><span class="kecil">ancaman ${f(k.gprAncaman, 0)} · normal = 100</span></div>
    <div onclick="buka('pasar')"><small>${logoPasar("IDR=X", 20)} USD/IDR</small><b>${f(k.kursUSDIDR, 0)}</b><span class="kecil">${pct(ubah("IDR=X", 1), 2)} hari ini</span></div>
    <div onclick="buka('pasar')"><small>${logoPasar("GC=F", 20)} Emas (US$/oz)</small><b>${f(k.emasUSD, 0)}</b><span class="kecil">${pct(ubah("GC=F", 21), 1)} 1 bln</span></div>
  </div>
  <div class="dash-grid">
    <div class="kartu"><div class="kepala"><div><h3>Kinerja IHSG</h3><div class="nilai-besar">${f(ih, 2)}</div><div id="ihsg-ubah">${pct(ch, 2)} <span class="catatan">dalam ${rentang.find(x => x[0] === DASH.rentang)[1]}</span></div></div>
      <div class="seg" id="seg-ihsg">${rentang.map(([v, l]) => `<button class="${v === DASH.rentang ? "on" : ""}" onclick="gantiRentang(${v}, this)">${l}</button>`).join("")}</div></div>
      <div id="ihsg-grafik">${ihsgArea()}</div></div>
    <div class="kartu"><div class="kepala"><h3>Rekomendasi hari ini</h3><a class="catatan" style="cursor:pointer" onclick="buka('sekarang')">Lihat semua →</a></div>
      <div class="watch">${watch.map(x => `<div onclick="bukaCek('${x.kode}')">${logoEmiten(x.kode, 40)}<div><b>${x.kode}</b><div class="nama">${esc(nama(x.label))}</div></div>
        <div class="kanan-w"><b>${rp(x.harga)}</b><small class="${(ubah(x.kode, 1) || 0) >= 0 ? "naik" : "turun"}">${isNaN(ubah(x.kode, 1)) ? "skor " + f(x.s) : (ubah(x.kode, 1) >= 0 ? "↑ " : "↓ ") + f(Math.abs(ubah(x.kode, 1)), 2) + "%"}</small></div></div>`).join("") || '<p class="catatan">Belum ada saham yang lolos ambang hari ini.</p>'}</div>
      <button class="ghost" style="width:100%;margin-top:10px" onclick="buka('profil')">＋ Sesuaikan dengan profil risiko saya</button></div>
  </div>
  <div class="kpi">
    <div onclick="buka('sekarang')"><small>Layak dibeli hari ini</small><b class="naik">${n.s}</b><span class="kecil">saham lolos ambang jangka pendek</span></div>
    <div onclick="buka('bulanan')"><small>Layak 1 bulan</small><b class="naik">${n.b}</b><span class="kecil">CAN SLIM, tren, bandar</span></div>
    <div onclick="buka('tahunan')"><small>Layak disimpan 1 tahun</small><b class="naik">${n.t}</b><span class="kecil">value investing & dividen</span></div>
    <div onclick="buka('hindari')"><small>Sebaiknya dihindari</small><b class="turun">${n.h}</b><span class="kecil">pola bahaya & risiko fundamental</span></div>
  </div>
  <div class="dash-grid2">
    <div class="kartu"><div class="kepala"><h3>Pergerakan saham</h3></div>
      <div class="seg" id="seg-gerak" style="width:100%;margin:6px 0 10px">${[["rek", "Rekomendasi"], ["naik", "Naik"], ["turun", "Turun"]].map(([v, l]) => `<button style="flex:1" class="${v === DASH.tab ? "on" : ""}" onclick="tabPergerakan('${v}', this)">${l}</button>`).join("")}</div>
      <div id="gerak-isi">${daftarGerak()}</div></div>
    <div class="kartu ring"><div class="kepala"><h3>Ringkasan saham & skor pakar</h3><a class="catatan" style="cursor:pointer" onclick="buka('sekarang')">Lihat semua →</a></div>
      <table><tr><th>Saham</th><th>3 bulan</th><th class="n">Harga</th><th class="n">1 hari</th><th class="n">Skor hari ini</th><th class="n">1 bulan</th><th class="n">1 tahun</th><th>Status</th></tr>
      ${rows.filter(x => x.hindari !== "true").slice(0, 8).map(x => `<tr style="cursor:pointer" onclick="bukaCek('${x.kode}')"><td>${sel(x.kode, x.label)}</td><td>${spark(x.kode)}</td><td class="n">${rp(x.harga)}</td><td class="n">${pct(ubah(x.kode, 1), 2)}</td>
        <td class="n"><b>${f(x.s)}</b></td><td class="n">${f(x.b2)}</td><td class="n">${f(x.t)}</td><td>${x.lolosS === "true" ? '<span class="tag pos">Beli</span>' : x.lolosB === "true" || x.lolosT === "true" ? '<span class="tag">Tunggu</span>' : '<span class="tag info">Pantau</span>'}</td></tr>`).join("")}</table></div>
  </div>
  <div class="grid2">
    <div class="kartu"><div class="kepala"><h3>Sektor paling prospektif</h3><a class="catatan" style="cursor:pointer" onclick="buka('sektor')">Detail →</a></div>${grafikBatang(sek.slice(0, 6).map(x => ({ label: x.label.replace("Sektor ", ""), value: num(x.skor), cls: num(x.skor) >= 0 ? "pos" : "neg" })), { fmt: v => f(v) })}</div>
    <div class="kartu"><div class="kepala"><h3>Indeks dunia hari ini</h3><a class="catatan" style="cursor:pointer" onclick="buka('pasar')">Detail →</a></div>
      ${PASAR_DATA.filter(p => p.kelompok === "Indeks" && !/VIX|DX-Y|EEM/.test(p.simbol)).length ? grafikBatang(PASAR_DATA.filter(p => p.kelompok === "Indeks" && !/VIX|DX-Y|EEM/.test(p.simbol)).map(p => ({ label: (PASAR_INFO[p.simbol] || [p.nama])[0], value: num(p.perubahan1HariPersen), cls: num(p.perubahan1HariPersen) >= 0 ? "pos" : "neg", logo: logoPasar(p.simbol, 20) })).sort((a, b) => b.value - a.value), { fmt: v => (v >= 0 ? "+" : "") + f(v, 2) + "%" }) : '<p class="catatan">Data indeks dunia belum diambil.</p>'}</div>
  </div>`);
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
  const ambang = num(amb[0]?.v);
  tampil(`<h1>${H.judul}</h1><p class="sub">${H.sub}</p>
  <div class="vonis ${lolos ? "pos" : "info"}"><b>${lolos} dari ${rows.length} saham ini lolos ambang rekomendasi (skor ≥ ${f(ambang)})</b>
  Sisanya masuk daftar pantau: skornya tertinggi berikutnya tetapi belum cukup kuat. Saham yang diberi sinyal hindari oleh pakar sudah dikeluarkan.</div>
  <div class="grid2">
    <div class="kartu"><h3>Skor 10 saham teratas <small>garis putus = ambang rekomendasi</small></h3>
    ${grafikBatang(rows.map(r => ({ label: r.kode, note: nama(r.label), value: num(r.skor), cls: r.lolos === "true" ? "pos" : "info", logo: logoEmiten(r.kode, 24) })), { ref: ambang, refLabel: "Ambang rekomendasi (parameter pakar)", fmt: v => f(v) })}</div>
    <div class="kartu"><h3>Pergerakan harga 3 bulan <small>5 teratas, % sejak 3 bulan lalu</small></h3>${grafikMomentum(rows.map(r => r.kode))}</div>
  </div>
  <div class="kartu"><table><tr><th>#</th><th>Saham</th><th class="n">Harga</th><th class="n">1 bulan</th><th>3 bulan</th><th class="n">Skor</th><th>Status</th><th>Alasan utama (pakar)</th></tr>
  ${rows.map((r, i) => {
    const warn = (ks[r.kode] || []).filter(x => x.sifat === "Peringatan");
    return `<tr style="cursor:pointer" onclick="bukaCek('${r.kode}')"><td>${i + 1}</td><td>${sel(r.kode, r.label, r.sektor.replace("Sektor ", ""))}</td>
    <td class="n">${rp(r.harga)}</td><td class="n">${pct(ubah(r.kode, 21))}</td><td>${spark(r.kode)}</td><td class="n"><b>${f(r.skor)}</b></td>
    <td>${r.lolos === "true" ? '<span class="tag pos">Rekomendasi</span>' : '<span class="tag info">Pantau</span>'}</td>
    <td>${alasanTerpilih(ks[r.kode], H.prioritas).map(x => tag(x)).join("")}${warn.length ? `<span class="tag neg" title="${esc(warn.map(w => w.label).join(", "))}">${warn.length} catatan risiko</span>` : ""}</td></tr>`;
  }).join("")}</table>
  <p class="catatan">Klik baris untuk alasan lengkap satu saham. Pakar yang dipakai horizon ini: ${H.pakar}.</p></div>`);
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
  ${rows.length ? `<div class="kartu"><h3>Skor saham yang cocok untuk profil ${p} <small>skor adaptif terhadap regime pasar</small></h3>${grafikBatang(rows.map(r => ({ label: r.kode, note: nama(r.label), value: num(r.skor), logo: logoEmiten(r.kode, 24) })))}</div>` : ""}
  <div class="kartu"><table><tr><th>Saham</th><th class="n">1 bulan</th><th>3 bulan</th><th class="n">Skor (adaptif regime)</th><th>Alasan</th></tr>
  ${rows.map(r => `<tr><td>${sel(r.kode, r.label)}</td><td class="n">${pct(ubah(r.kode, 21))}</td><td>${spark(r.kode)}</td><td class="n">${f(r.skor)}</td>
  <td>${alasanTerpilih(ks[r.kode], ["DividenAndalan", "DividenMengalahkanSBN", "FundamentalKuat", "ZonaAman", "TrenNaik", "AkumulasiBandar"]).map(x => tag(x)).join("")}</td></tr>`).join("") || '<tr><td colspan="5">Tidak ada saham yang memenuhi profil ini saat ini.</td></tr>'}</table></div>`);
}
async function tugasDividen() {
  const rows = await q(`SELECT ?kode (SAMPLE(?l) AS ?label) ?dy ?dpr ?sbn ?lolos WHERE { ?e ex:kodeSaham ?kode ; rdfs:label ?l ; ex:dividendYield ?dy ; ex:dpr ?dpr .
  ?k a ex:KondisiPasarAktif ; ex:yieldSBN10Y ?sbn . FILTER NOT EXISTS { ?e a ex:EmitenUji } FILTER(?dy > 0)
  BIND(EXISTS { ?e a ex:DividenMengalahkanSBN } AS ?lolos) } GROUP BY ?kode ?dy ?dpr ?sbn ?lolos ORDER BY DESC(?lolos) DESC(?dy) LIMIT 12`);
  const pr = await q(`SELECT ?v WHERE { ex:Param_LUKAS_DPR_MAKS ex:nilaiParameter ?v }`);
  tampil(`<h1>Saham dividen untuk pendapatan rutin</h1>
  <p class="sub">Prinsip Prof. Lukas Setia Atmaja: dividen harus <b>mengalahkan imbal hasil SBN</b> (instrumen bebas risiko) dan <b>berkelanjutan</b> (payout ratio ≤ ${f(pr[0]?.v, 0)}%).</p>
  <div class="vonis info"><b>Yield SBN 10 tahun saat ini: ${f(rows[0]?.sbn, 2)}%</b>Saham dengan yield dividen di atas angka ini memberi pendapatan lebih besar daripada obligasi negara.</div>
  <div class="kartu"><h3>Yield dividen vs yield SBN 10 tahun <small>hijau = mengalahkan SBN & berkelanjutan</small></h3>
  ${grafikBatang(rows.map(r => ({ label: r.kode, note: `payout ${f(r.dpr, 0)}%`, value: num(r.dy), cls: r.lolos === "true" ? "pos" : num(r.dpr) > num(pr[0]?.v) ? "neg" : "info", logo: logoEmiten(r.kode, 24) })), { ref: num(rows[0]?.sbn), refLabel: "Yield SBN 10 tahun", fmt: v => f(v, 2) + "%" })}</div>
  <div class="kartu"><table><tr><th>Saham</th><th class="n">Yield dividen</th><th class="n">Payout ratio</th><th>Kesimpulan</th></tr>
  ${rows.map(r => `<tr><td>${sel(r.kode, r.label)}</td><td class="n">${f(r.dy, 2)}%</td><td class="n">${f(r.dpr, 0)}%</td>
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
  ${rows.length ? `<div class="kartu"><h3>Valuasi saham yang lolos <small>PER (×), makin pendek makin murah terhadap laba</small></h3>${grafikBatang(rows.filter(r => !isNaN(num(r.per))).slice(0, 15).map(r => ({ label: r.kode, note: `ROE ${f(r.roe)}%`, value: num(r.per), cls: num(r.per) < 0 ? "neg" : "", logo: logoEmiten(r.kode, 24) })), { fmt: v => f(v) + "×" })}</div>` : ""}
  <div class="kartu"><table><tr><th>Saham</th><th class="n">Harga</th><th class="n">PER</th><th class="n">PBV</th><th class="n">ROE</th><th class="n">PEG</th></tr>
  ${rows.map(r => `<tr style="cursor:pointer" onclick="bukaCek('${r.kode}')"><td>${sel(r.kode, r.label)}</td><td class="n">${rp(r.harga)}</td><td class="n">${f(r.per)}×</td><td class="n">${f(r.pbv, 2)}×</td><td class="n">${f(r.roe)}%</td><td class="n">${f(r.peg, 2)}</td></tr>`).join("") || '<tr><td colspan="6">Belum ada saham yang memenuhi kriteria ini dengan data saat ini.</td></tr>'}</table></div>`);
}

// ------------------------------------------------------------------ grafik harga + MA50/MA200 + level keputusan
function grafikHarga(kode, refs = [], n = 252) {
  const r = riwayat(kode); if (!r) return '<p class="catatan">Riwayat harga belum ada. Klik ↻ Perbarui data (butuh internet).</p>';
  const c = r.c, m50 = sma(c, 50), m200 = sma(c, 200), a = Math.max(0, c.length - n);
  return grafikGaris(r.t.slice(a), [{ nama: "Harga", v: c.slice(a), warna: WARNA.utama, tebal: 2.2 }, { nama: "MA50", v: m50.slice(a), warna: WARNA.kuning, tebal: 1.3 }, { nama: "MA200", v: m200.slice(a), warna: "#7c3aed", tebal: 1.3, putus: true }],
    { refs: refs.filter(x => !isNaN(x.v)), fmt: v => f(v, 0) });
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
  const kode = $("#cek-kode")?.value || CEK_KODE; CEK_KODE = kode;
  const [d, ks] = [await infoEmiten(kode), (await kesimpulan([kode]))[kode] || []];
  const amb = Object.fromEntries((await q(`SELECT ?h ?v WHERE { VALUES ?h { "SEKARANG" "BULANAN" "TAHUNAN" } BIND(IRI(CONCAT(STR(ex:), "Param_AMBANG_", ?h)) AS ?p) ?p ex:nilaiParameter ?v }`)).map(r => [r.h, r.v]));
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
  <div class="vonis ${v[0]}"><div class="saham">${logoEmiten(kode, 40)}<div><b>${kode} · ${v[1]}</b>${esc(nama(d.label))} · ${esc((d.sektor || "").replace("Sektor ", ""))}. ${v[2]}</div></div></div>
  <div class="angka">
    <div><small>Harga</small><b>${rp(d.harga)}</b></div><div><small>Nilai wajar (upside)</small><b>${rp(d.wajar)}</b> ${pct(d.upside, 0)}</div>
    <div><small>PER · PBV</small><b>${f(d.per)}× · ${f(d.pbv, 2)}×</b></div><div><small>ROE · Dividen</small><b>${f(d.roe)}% · ${f(d.dy, 1)}%</b></div>
    <div><small>Skor hari ini</small><b>${f(d.s)}</b></div><div><small>Skor 1 bulan</small><b>${f(d.b2)}</b></div><div><small>Skor 1 tahun</small><b>${f(d.t)}</b></div>
    <div><small>Batas cut loss (O'Neil 8%)</small><b>${rp(d.cl)}</b></div></div>
  <div class="grid-52">
    <div class="kartu"><h3>Harga 1 tahun & level keputusan pakar <small>arahkan kursor untuk melihat angka</small></h3>${grafikHarga(kode, [
      { v: num(d.wajar), label: "Nilai wajar", warna: WARNA.naik }, { v: num(d.tp), label: "Target", warna: WARNA.aksen }, { v: num(d.cl), label: "Cut loss", warna: WARNA.turun }])}</div>
    <div class="kartu"><h3>Skor per jangka waktu <small>garis putus = ambang tiap horizon</small></h3>
    ${grafikBatang([["Hari ini", d.s, amb.SEKARANG], ["1 bulan", d.b2, amb.BULANAN], ["1 tahun", d.t, amb.TAHUNAN]].map(([l, v, a]) => ({ label: l, value: num(v), ref: num(a), cls: num(v) >= num(a) ? "pos" : "info" })), { fmt: v => f(v) })}
    <h3 style="margin-top:18px">Suara pakar</h3>${grafikBatang([{ label: "Alasan positif", value: pos.length, cls: "pos" }, { label: "Peringatan", value: neg.length, cls: "neg" }], { fmt: v => f(v, 0) })}</div>
  </div>
  <div class="grid2">
    <div class="kartu"><h3 style="margin-top:0">Alasan positif (${pos.length})</h3>${(() => {
      const urut = [...alasanTerpilih(pos, [...HORIZON.sekarang.prioritas, ...HORIZON.tahunan.prioritas], 8)];
      const sisa = pos.filter(r => !urut.includes(r)), li = r => `<li><b>${esc(r.label)}</b><div class="pakar">${esc(r.pakar || "aturan sistem")}</div></li>`;
      return `<ul class="alasan">${urut.map(li).join("") || "<li>Tidak ada.</li>"}</ul>${sisa.length ? `<details><summary class="catatan" style="cursor:pointer">Lihat ${sisa.length} alasan lainnya</summary><ul class="alasan">${sisa.map(li).join("")}</ul></details>` : ""}`; })()}</div>
    <div class="kartu"><h3 style="margin-top:0">Peringatan (${neg.length})</h3><ul class="alasan">${neg.map(r => `<li><b>${esc(r.label)}</b><div class="pakar">${esc(r.pakar || "aturan sistem")}</div></li>`).join("") || "<li>Tidak ada peringatan.</li>"}</ul></div></div>
  <p class="catatan">Pakar yang ikut memutuskan untuk ${kode}: ${esc(pakarSet.join(", "))}.</p>`);
}

// ------------------------------------------------------------------ tugas: rencana transaksi
async function tugasRencana() {
  const kode = $("#rc-kode")?.value || CEK_KODE, modal = num($("#rc-modal")?.value || 10000000), pemula = ($("#rc-pengalaman")?.value || "pemula") === "pemula";
  const d = await infoEmiten(kode), ks = (await kesimpulan([kode]))[kode] || [];
  const harga = num(d.harga), porsi = num(pemula ? d.posPemula : d.posMaks), sl = Math.max(num(d.sl) || 0, num(d.cl) || 0);
  const alokasi = modal * (isNaN(porsi) ? 10 : porsi) / 100, lot = Math.floor(alokasi / (harga * 100));
  const risiko = lot * 100 * (harga - sl);
  const hindari = ks.some(r => r.n === "SinyalHindari");
  tampil(`<h1>Berapa lot yang dibeli & kapan cut loss?</h1><p class="sub">Rencana transaksi (trading plan) dari aturan pakar: ukuran posisi (Van Tharp, Ellen May "start small"), batas rugi (William O'Neil 7–8% dan 2× ATR), target untung (3× ATR).</p>
  <div class="input">${pilihEmiten("rc-kode", kode)}<label>Modal (Rp)<input id="rc-modal" type="number" step="1000000" value="${modal}"></label>
  <label>Pengalaman<select id="rc-pengalaman"><option value="pemula" ${pemula ? "selected" : ""}>Pemula</option><option value="ahli" ${!pemula ? "selected" : ""}>Berpengalaman</option></select></label><button onclick="buka('rencana')">Hitung</button></div>
  ${hindari ? '<div class="vonis neg"><b>Peringatan: saham ini sedang diberi sinyal hindari</b>Rencana di bawah hanya untuk latihan; pertimbangkan saham lain.</div>' : ""}
  <div class="grid-52"><div class="kartu"><h3>Rencana di grafik harga 6 bulan</h3>${grafikHarga(kode, [{ v: harga, label: "Beli", warna: WARNA.utama }, { v: num(d.tp), label: "Target", warna: WARNA.naik }, { v: sl, label: "Cut loss", warna: WARNA.turun }], 126)}</div>
  <div class="kartu"><h3>Untung vs rugi per lot</h3>${grafikBatang([{ label: "Potensi untung", value: (num(d.tp) - harga) * 100, cls: "pos" }, { label: "Risiko rugi", value: -(harga - sl) * 100, cls: "neg" }], { fmt: v => rp(v) })}
  <p class="catatan">Rasio untung : rugi ≈ <b>${f((num(d.tp) - harga) / Math.max(harga - sl, 1), 1)} : 1</b>. Pakar menyarankan minimal 2 : 1.</p></div></div>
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
  <div class="kartu"><h3>Posisi Anda di grafik harga <small>batas cut loss O'Neil = harga beli − ${f(cut, 0)}%</small></h3>${grafikHarga(kode, [{ v: hb, label: "Harga beli", warna: WARNA.utama }, { v: hb * (1 - cut / 100), label: "Cut loss", warna: WARNA.turun }])}</div>
  <div class="kartu"><table><tr><th>Pakar</th><th>Pandangan</th></tr>${pandangan.map(([p, [s, t]]) => `<tr><td><b>${p}</b></td><td><span class="tag ${s}">${s === "pos" ? "Tahan" : s === "neg" ? "Waspada" : "Netral"}</span> ${t}</td></tr>`).join("")}</table></div>`);
}

// ------------------------------------------------------------------ tugas: hindari
async function tugasHindari() {
  const kls = ["SinyalHindari", "BullTrapBahaya", "FalseBreakoutBahaya", "ZonaDistress", "ValueTrap", "RisikoManipulasiLaba", "IndikasiSahamGorengan", "RisikoGoingConcern", "RisikoPumpAndDump", "FallenAngelMinervini"];
  const rows = await q(`SELECT ?kode (SAMPLE(?l) AS ?label) (GROUP_CONCAT(DISTINCT ?cl; separator=" | ") AS ?alasan) (GROUP_CONCAT(DISTINCT ?pkn; separator=", ") AS ?pakar) WHERE {
  ?e ex:kodeSaham ?kode ; rdfs:label ?l ; a ?c . FILTER(?c IN (${kls.map(k => "ex:" + k).join(", ")})) ?c rdfs:label ?cl .
  OPTIONAL { ?c ex:prinsipPenentu ?p . ?p ex:dikemukakanOleh ?pk . ?pk rdfs:label ?pkn } FILTER NOT EXISTS { ?e a ex:EmitenUji } } GROUP BY ?kode ORDER BY ?kode`);
  tampil(`<h1>Saham yang sebaiknya dihindari</h1><p class="sub">Termasuk <b>pola chart yang tampak bagus tetapi berbahaya</b> menurut pakar: bull trap (William Hartanto) dan false breakout (Andy Senjaya), serta risiko kebangkrutan (Altman), manipulasi laba (Beneish), dan saham gorengan.</p>
  ${rows.length ? `<div class="kartu"><h3>Jumlah peringatan pakar per saham <small>makin panjang makin banyak alasan untuk menghindar</small></h3>${grafikBatang(rows.map(r => ({ label: r.kode, note: nama(r.label), value: r.alasan.split(" | ").length, cls: "neg", logo: logoEmiten(r.kode, 24) })).sort((a, b) => b.value - a.value), { fmt: v => f(v, 0) })}</div>` : ""}
  <div class="kartu"><table><tr><th>Saham</th><th>Alasan</th><th>Pakar</th></tr>${rows.map(r => `<tr><td>${sel(r.kode, r.label)}</td>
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
  const stres = num(reg[0]?.stres);
  const kartuPasar = p => `<div class="p-kartu"><div class="atas">${logoPasar(p.simbol, 24)}<span title="${esc(p.nama)}">${esc(p.nama)}</span></div>
    <div class="bawah"><div><div class="h">${f(p.harga, num(p.harga) < 100 ? 2 : 0)}</div><small>${pct(p.perubahan1HariPersen, 2)} hari ini · ${pct(p.perubahan1BulanPersen, 1)} 1 bln</small></div>${spark(p.simbol)}</div></div>`;
  const idx = pasar.filter(p => p.kelompok === "Indeks" && !/VIX|DX-Y/.test(p.simbol));
  tampil(`<h1>Kondisi pasar hari ini</h1><p class="sub">Regime pasar menentukan cara sistem menimbang analisis (Ray Dalio: strategi berubah mengikuti regime).</p>
  <div class="grid-52">
    <div class="kartu"><h3>Regime pasar: ${esc(reg[0]?.label || "-")}</h3><div class="grid2" style="align-items:center">
      ${gauge(stres, 0, 12, [{ sampai: 4, warna: WARNA.naik, label: "Tenang" }, { sampai: 7, warna: WARNA.kuning, label: "Waspada" }, { sampai: 12, warna: WARNA.turun, label: "Tertekan" }], "Skor stres pasar (0–12)")}
      <div>${kp.length ? "<p class='catatan' style='margin:0 0 6px'>Kesimpulan pakar tentang pasar:</p>" + kp.map(x => `<span class="tag neg">${esc(x.label)}</span>`).join("") : '<span class="tag pos">Tidak ada peringatan pakar tentang pasar</span>'}</div></div></div>
    <div class="kartu"><h3>IHSG 1 tahun <small>dengan MA50 & MA200</small></h3>${riwayat("^JKSE") ? (() => { const r = riwayat("^JKSE"); return grafikGaris(r.t, [{ nama: "IHSG", v: r.c, warna: WARNA.utama }, { nama: "MA50", v: sma(r.c, 50), warna: WARNA.kuning, tebal: 1.2 }, { nama: "MA200", v: sma(r.c, 200), warna: "#7c3aed", tebal: 1.2, putus: true }], { tinggi: 220, fmt: v => f(v, 0) }); })() : '<p class="catatan">Riwayat IHSG belum ada.</p>'}</div>
  </div>
  <div class="angka">
    <div><small>IHSG vs akhir 2025</small><b>${pct(k.drawdownIHSGPersen)}</b></div><div><small>IHSG 1 bulan</small><b>${pct(k.perubahanIHSG1BulanPersen)}</b></div>
    <div><small>USD/IDR</small><b>${f(k.kursUSDIDR, 0)}</b></div><div><small>BI-Rate</small><b>${f(k.biRatePersen, 2)}%</b></div>
    <div><small>CDS 5 tahun</small><b>${f(k.cds5YBps, 0)} bps</b></div><div><small>Emas</small><b>US$${f(k.emasUSD, 0)}</b></div>
    <div><small>Brent</small><b>US$${f(k.brentUSD, 1)}</b></div><div><small>VIX</small><b>${f(k.vixLevel, 1)}</b></div>
    <div><small>Risiko geopolitik (GPR)</small><b>${f(k.gprGlobal, 0)}</b></div><div><small>Berita negatif 30 hari</small><b>${f(k.pesimismeMediaPersen, 0)}%</b></div></div>
  ${idx.length ? `<div class="kartu"><h3>Indeks saham dunia: perubahan 1 bulan <small>pasar global takut → asing keluar dari negara berkembang (Murphy)</small></h3>
    ${grafikBatang(idx.map(p => ({ label: (PASAR_INFO[p.simbol] || [p.nama])[0], value: num(p.perubahan1BulanPersen), cls: num(p.perubahan1BulanPersen) >= 0 ? "pos" : "neg", logo: logoPasar(p.simbol, 22) })).sort((a, b) => b.value - a.value), { fmt: v => (v >= 0 ? "+" : "") + f(v, 1) + "%" })}</div>` : ""}
  ${pasar.length ? ["Indeks", "Komoditas", "Kurs", "Yield"].map(g => { const a = pasar.filter(p => p.kelompok === g); return a.length ? `<h3>${g}</h3><div class="pasar-grid">${a.map(kartuPasar).join("")}</div>` : ""; }).join("")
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
  const ambG = Object.fromEntries((await q(`SELECT ?n ?v WHERE { VALUES ?n { "CI_GPR_TINGGI" "CI_GPR_EKSTREM" "CI_GPR_ANCAMAN" "TETLOCK_PESIMIS" "ACLED_LONJAKAN" } BIND(IRI(CONCAT(STR(ex:), "Param_", ?n)) AS ?p) ?p ex:nilaiParameter ?v }`)).map(r => [r.n, r.v]));
  tampil(`<h1>Dampak geopolitik & berita terbaru</h1>
  <p class="sub">Risiko geopolitik diukur dengan <b>indeks GPR</b> (Caldara & Iacoviello, Federal Reserve) dan <b>jumlah kejadian konflik ACLED</b>, bukan dari judul berita saja. Dampaknya dirambatkan lewat rantai makro (Ray Dalio) ke sektor.</p>
  <div class="vonis ${kp.some(x => x.n.startsWith("RisikoGeo") || x.n === "AncamanGeopolitikTinggi") ? "neg" : "pos"}"><b>GPR global ${f(k.gprGlobal, 0)} · ancaman ${f(k.gprAncaman, 0)}</b>Rata-rata historis 1985–2019 = 100. ${kp.map(x => `<span class="tag neg">${esc(x.label)}</span>`).join("") || "Risiko geopolitik normal."}</div>
  <div class="grid3">
    <div class="kartu">${gauge(num(k.gprGlobal), 0, 300, [{ sampai: num(ambG.CI_GPR_TINGGI) || 130, warna: WARNA.naik, label: "Normal" }, { sampai: num(ambG.CI_GPR_EKSTREM) || 200, warna: WARNA.kuning, label: "Tinggi" }, { sampai: 300, warna: WARNA.turun, label: "Ekstrem" }], "Indeks GPR global (Caldara & Iacoviello)")}</div>
    <div class="kartu">${gauge(num(k.gprAncaman), 0, 300, [{ sampai: num(ambG.CI_GPR_ANCAMAN) || 150, warna: WARNA.naik, label: "Normal" }, { sampai: 300, warna: WARNA.turun, label: "Ancaman tinggi" }], "GPR subindeks ancaman")}</div>
    <div class="kartu">${gauge(num(k.pesimismeMediaPersen), 0, 100, [{ sampai: num(ambG.TETLOCK_PESIMIS) || 60, warna: WARNA.naik, label: "Wajar" }, { sampai: 100, warna: WARNA.turun, label: "Media pesimis" }], "Berita negatif 30 hari (%) · Tetlock")}</div>
  </div>
  ${acl.filter(a => a.label).length ? `<h3>Konflik terukur (ACLED, 30 hari)</h3><div class="kartu">${grafikBatang(acl.filter(a => a.label).map(a => ({ label: a.label.replace(/^.*?—\s*/, ""), value: num(a.n), ref: num(a.b), cls: a.esk === "true" ? "neg" : "info" })), { fmt: v => f(v, 0) })}<p class="catatan">Batang = kejadian 30 hari terakhir; garis putus = rata-rata normal. Eskalasi bila ≥ ${f(ambG.ACLED_LONJAKAN, 1)}× normal (parameter ACLED_LONJAKAN).</p></div><div class="kartu"><table><tr><th>Peristiwa</th><th class="n">Kejadian 30 hari</th><th class="n">Rata-rata normal</th><th>Status</th></tr>
  ${acl.filter(a => a.label).map(a => `<tr><td>${esc(a.label)}</td><td class="n">${f(a.n, 0)}</td><td class="n">${f(a.b, 0)}</td><td>${a.esk === "true" ? '<span class="tag neg">Eskalasi</span>' : '<span class="tag info">Normal</span>'}</td></tr>`).join("")}</table></div>`
    : '<div class="kartu catatan">Data ACLED belum ada. Isi ACLED_EMAIL & ACLED_PASSWORD di data/live/kunci_api.env lalu klik ↻ Perbarui data.</div>'}
  <h3>Rantai dampak yang sedang aktif</h3><div class="kartu"><table><tr><th>Pergerakan makro</th><th>Dipicu oleh</th><th>Sektor diuntungkan</th><th>Sektor dirugikan</th></tr>
  ${mv.map(m => `<tr><td><b>${esc(m.label)}</b></td><td class="pakar">${esc(m.pemicu || "indikator pasar")}</td><td>${esc(s(m.untung || "-"))}</td><td>${esc(s(m.rugi || "-"))}</td></tr>`).join("")}</table></div>
  <h3>Berita terbaru yang dibaca sistem</h3>
  <div class="kartu rapat">${grafikBatang([["Positif", ber.filter(b => num(b.nada) > 0.1).length, "pos"], ["Netral", ber.filter(b => Math.abs(num(b.nada)) <= 0.1).length, "info"], ["Negatif", ber.filter(b => num(b.nada) < -0.1).length, "neg"]].map(([l, v, c]) => ({ label: l, value: v, cls: c })), { fmt: v => f(v, 0) + " berita" })}</div>
  <div class="kartu"><table><tr><th>Tanggal</th><th>Judul</th><th>Media</th><th class="n">Nada</th></tr>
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
  <div class="kartu"><h3>Skor harapan sektor <small>rata-rata tertimbang skenario bull/base/bear</small></h3>${grafikBatang(rows.filter(r => !isNaN(num(r.skor))).map(r => ({ label: r.label.replace("Sektor ", ""), value: num(r.skor), cls: /Bearish/.test(r.status || "") ? "neg" : /Bullish/.test(r.status || "") ? "pos" : "info" })), { fmt: v => f(v) })}</div>
  <div class="kartu"><table><tr><th>Sektor</th><th class="n">Skor harapan</th><th>Status</th><th>Angin pendorong</th><th>Angin penghambat</th></tr>
  ${rows.map(r => `<tr><td><b>${esc(r.label.replace("Sektor ", ""))}</b></td><td class="n">${f(r.skor)}</td>
  <td>${(r.status || "").split(" | ").filter(Boolean).map(x => `<span class="tag ${/Bearish/.test(x) ? "neg" : /Bullish|Inti|Satelit/.test(x) ? "pos" : "info"}">${esc(x)}</span>`).join("")}</td>
  <td class="pakar">${esc(r.tail || "-")}</td><td class="pakar">${esc(r.head || "-")}</td></tr>`).join("")}</table></div>`);
}

// ------------------------------------------------------------------ tugas: apa kata pakar
async function tugasPakar() {
  const daftarP = await q(`SELECT ?pk (SAMPLE(?l) AS ?nama) (SAMPLE(?a) AS ?area) (COUNT(DISTINCT ?p) AS ?n) WHERE { ?pk a ex:Pakar ; rdfs:label ?l ; ex:areaKeahlian ?a . ?p ex:dikemukakanOleh ?pk } GROUP BY ?pk ORDER BY ?nama`);
  const pilih = $("#pk")?.value || (PK_PILIH && NS + PK_PILIH) || (daftarP.find(p => p.pk.endsWith("LoKhengHong")) || daftarP[0]).pk; PK_PILIH = null;
  const id = pilih.replace(NS, "");
  const pr = await q(`SELECT ?p ?jenis ?prinsip ?beda ?sumber ?url WHERE { ?p ex:dikemukakanOleh ex:${id} ; ex:ringkasanPrinsip ?prinsip ; ex:bedaDariPengetahuanUmum ?beda ; a ?j . ?j rdfs:subClassOf ex:PrinsipPakar .
  BIND(STRAFTER(STR(?j), "#") AS ?jenis) OPTIONAL { ?p ex:sumberReferensi ?sumber } OPTIONAL { ?p ex:urlSumber ?url } }`);
  const par = await q(`SELECT ?param ?v ?label ?status WHERE { ?x a ex:ParameterPakar ; ex:nilaiParameter ?v ; rdfs:label ?label ; ex:parameterDariPrinsip ?p . ?p ex:dikemukakanOleh ex:${id} .
  OPTIONAL { ?x ex:statusValidasi ?status } BIND(STRAFTER(STR(?x), "Param_") AS ?param) FILTER(!STRSTARTS(?param, "R_")) } ORDER BY ?param`);
  const em = await q(`SELECT (SAMPLE(?cl) AS ?kesimpulan) (GROUP_CONCAT(DISTINCT ?kode; separator=", ") AS ?emiten) WHERE { ?c ex:prinsipPenentu ?p ; rdfs:label ?cl ; ex:sifatKesimpulan ?sf . ?p ex:dikemukakanOleh ex:${id} .
  ?e a ?c ; ex:kodeSaham ?kode . FILTER NOT EXISTS { ?e a ex:EmitenUji } } GROUP BY ?c`);
  tampil(`<h1>Apa kata para pakar?</h1><p class="sub">${daftarP.length} pakar dimodelkan. Setiap aturan SWRL berasal dari prinsip seorang pakar; angka acuannya bisa dilihat dan diubah.</p>
  <div class="input"><label>Pakar<select id="pk" onchange="buka('pakar')">${daftarP.map(p => `<option value="${p.pk}" ${p.pk === pilih ? "selected" : ""}>${esc(p.nama)} (${esc(p.area)})</option>`).join("")}</select></label></div>
  <h3>Prinsip</h3>${pr.map(p => `<div class="kartu">${esc(p.prinsip)}<div class="pakar">Beda dari pengetahuan umum: ${esc(p.beda)}<br>Sumber: ${p.url ? `<a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.sumber || p.url)}</a>` : esc(p.sumber || "-")} · ${esc(p.p.replace(NS, ""))}</div></div>`).join("")}
  ${par.length ? `<h3>Angka acuan pakar (bisa diubah di "Ubah angka acuan pakar")</h3><div class="kartu"><table><tr><th>Parameter</th><th>Arti</th><th class="n">Nilai</th><th>Status</th></tr>
  ${par.map(p => `<tr><td class="kode">${esc(p.param)}</td><td>${esc(p.label.split(" = ")[0])}</td><td class="n">${f(p.v, 3)}</td><td class="pakar">${esc(p.status || "")}</td></tr>`).join("")}</table></div>` : ""}
  <h3>Saham yang saat ini memenuhi kesimpulan pakar ini</h3>${em.length ? `<div class="kartu">${grafikBatang(em.map(e => ({ label: e.kesimpulan, value: e.emiten.split(", ").length })).sort((a, b) => b.value - a.value), { fmt: v => f(v, 0) + " saham" })}</div>` : ""}<div class="kartu"><table><tr><th>Kesimpulan</th><th>Saham</th></tr>
  ${em.map(e => `<tr><td><b>${esc(e.kesimpulan)}</b></td><td>${e.emiten.split(", ").map(k => `<span class="tag" style="cursor:pointer" onclick="bukaCek('${k}')">${k}</span>`).join("")}</td></tr>`).join("") || '<tr><td colspan="2">Belum ada saham yang memenuhi.</td></tr>'}</table></div>`);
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
const SKENARIO = [
  { ik: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>', judul: "Eskalasi konflik bersenjata", ket: "Konflik antarnegara meluas; indeks risiko geopolitik naik ke tingkat ekstrem.", ubah: { gprGlobal: () => 230, gprAncaman: () => 260 } },
  { ik: '<path d="M3 7l6 6 4-4 8 8"/><path d="M21 11v6h-6"/>', judul: "Kepanikan pasar global", ket: "Investor global melepas saham secara serentak; indeks VIX melonjak ke 40.", ubah: { vixLevel: () => 40 } },
  { ik: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 8h10M7 12h10M7 16h6"/>', judul: "Sentimen berita negatif", ket: "Tiga dari empat berita pasar dalam 30 hari terakhir bernada negatif.", ubah: { pesimismeMediaPersen: () => 75 } },
  { ik: '<path d="M12 3v18M17 7H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>', judul: "Pelemahan tajam rupiah", ket: "Dolar AS naik 10% dan risiko utang Indonesia naik.", ubah: { kursUSDIDR: v => Math.round(v * 1.1), cds5YBps: v => Math.max(180, Math.round(v * 1.6)) } },
  { ik: '<ellipse cx="12" cy="5" rx="7" ry="2.5"/><path d="M5 5v14c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V5M5 12c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5"/>', judul: "Lonjakan harga minyak", ket: "Harga minyak Brent naik 30%, misalnya karena jalur pasokan terganggu.", ubah: { brentUSD: v => +(v * 1.3).toFixed(1) } },
  { ik: '<circle cx="12" cy="12" r="8"/><path d="M12 8v8M9 13l3 3 3-3"/>', judul: "Penurunan harga emas", ket: "Harga emas turun 15%; berdampak pada emiten tambang emas.", ubah: { emasUSD: v => Math.round(v * 0.85) } },
  { ik: '<path d="M3 12h4l3-8 4 16 3-8h4"/>', judul: "Kondisi kembali normal", ket: "Ketegangan geopolitik mereda, pasar global stabil, pemberitaan lebih positif.", ubah: { gprGlobal: () => 90, gprAncaman: () => 90, vixLevel: () => 14, pesimismeMediaPersen: () => 30 } },
];
// rentang slider & cara membaca angka dalam bahasa sehari-hari
const SLIDER = {
  gprGlobal: { judul: "Ketegangan geopolitik dunia", sat: "", min: 50, maks: 400, langkah: 1, baca: (v, P) => v >= P.CI_GPR_EKSTREM ? ["Ekstrem: setara perang besar", "neg"] : v >= P.CI_GPR_TINGGI ? ["Tinggi: banyak berita konflik", "info"] : ["Normal", "pos"], info: "Indeks GPR (Caldara & Iacoviello). Rata-rata sejarah = 100." },
  gprAncaman: { judul: "Ancaman perang", sat: "", min: 50, maks: 400, langkah: 1, baca: (v, P) => v >= P.CI_GPR_ANCAMAN ? ["Tinggi: ancaman serangan meningkat", "neg"] : ["Normal", "pos"], info: "Bagian GPR yang mengukur ancaman (belum tentu sudah terjadi)." },
  vixLevel: { judul: "Ketakutan investor global", sat: "", min: 10, maks: 80, langkah: 0.5, baca: (v, P) => v >= P.WHALEY_VIX_TAKUT ? ["Panik", "neg"] : v >= 20 ? ["Waspada", "info"] : ["Tenang", "pos"], info: "Indeks VIX. Di atas 30 = pasar global sedang takut (Robert Whaley)." },
  pesimismeMediaPersen: { judul: "Porsi berita negatif", sat: "%", min: 0, maks: 100, langkah: 1, baca: (v, P) => v >= P.TETLOCK_PESIMIS ? ["Media sangat pesimis", "neg"] : ["Wajar", "pos"], info: "Persentase berita 30 hari terakhir yang bernada negatif (Paul Tetlock)." },
  kursUSDIDR: { judul: "Kurs dolar AS (Rp)", sat: "", rel: [0.85, 1.25], langkah: 10, info: "Rupiah melemah = angka naik. Berdampak ke emiten pengimpor bahan baku." },
  cds5YBps: { judul: "Risiko utang Indonesia (CDS)", sat: " bps", min: 40, maks: 400, langkah: 1, baca: v => v >= 200 ? ["Tinggi", "neg"] : v >= 130 ? ["Waspada", "info"] : ["Normal", "pos"], info: "Makin tinggi, makin mahal investor asing mengasuransikan utang Indonesia." },
  emasUSD: { judul: "Harga emas (US$/ons)", sat: "", rel: [0.6, 1.4], langkah: 5, info: "Penting untuk saham tambang emas seperti ANTM, MDKA, BRMS." },
  brentUSD: { judul: "Harga minyak Brent (US$/barel)", sat: "", rel: [0.5, 2], langkah: 0.5, info: "Penting untuk saham energi dan biaya transportasi." },
};
let SIM_AWAL = {}, SIM_P = {};
async function tugasSimulasi() {
  if (SIM_DIUBAH) { await fetch("/api/reset", { method: "POST" }); SIM_DIUBAH = false; }
  const k = await kondisi(LIVE);
  SIM_P = Object.fromEntries((await q(`SELECT ?n ?v WHERE { VALUES ?n { "CI_GPR_TINGGI" "CI_GPR_EKSTREM" "CI_GPR_ANCAMAN" "WHALEY_VIX_TAKUT" "TETLOCK_PESIMIS" } BIND(IRI(CONCAT(STR(ex:), "Param_", ?n)) AS ?p) ?p ex:nilaiParameter ?v }`, LIVE)).map(r => [r.n, num(r.v)]));
  SIM_AWAL = Object.fromEntries(SIM.map(([p]) => [p, num(k[p])]));
  const kosong = new Set(Object.keys(SLIDER).filter(p => isNaN(SIM_AWAL[p]) && !SLIDER[p].rel));
  const slider = Object.entries(SLIDER).filter(([p]) => !isNaN(SIM_AWAL[p]) || kosong.has(p)).map(([p, c]) => {
    const v = kosong.has(p) ? c.min : SIM_AWAL[p], min = c.rel ? +(v * c.rel[0]).toFixed(1) : c.min, maks = c.rel ? +(v * c.rel[1]).toFixed(1) : Math.max(c.maks, v);
    return `<div class="sl"><div class="sl-atas"><b>${c.judul}</b><span id="slv-${p}" class="sl-nilai"></span></div>
      <input type="range" id="sim-${p}" min="${min}" max="${maks}" step="any" value="${v}" oninput="bacaSlider('${p}')">
      <div class="sl-bawah"><span>${kosong.has(p) ? "Sekarang: <b>belum ada data</b>" : `Sekarang: <b>${f(v, v < 100 ? 2 : 0)}${c.sat}</b>`}</span><span id="slb-${p}"></span></div><small class="catatan">${c.info}</small></div>`;
  }).join("");
  tampil(`<h1>Simulasi: bagaimana jika terjadi…?</h1>
  <p class="sub">Coba bayangkan sebuah kejadian, lalu lihat bagaimana rekomendasi para pakar berubah. Ini hanya simulasi: data asli tidak berubah.</p>
  <h3>1. Pilih kejadian</h3>
  <div class="skenario">${SKENARIO.map((x, i) => `<button class="sk" id="sk-${i}" onclick="pilihSkenario(${i})"><span class="sk-ik"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${x.ik}</svg></span><b>${x.judul}</b><small>${x.ket}</small></button>`).join("")}</div>
  <h3 style="margin-top:18px">2. Atur sendiri <small>geser kalau ingin lebih tepat; angka "sekarang" = kondisi nyata hari ini</small></h3>
  <div class="kartu"><div class="sl-grid">${slider}</div>
    <details class="dasar"><summary>Pengaturan lanjutan (Astronacci)</summary><div class="input" style="margin-top:8px"><label>Hari menuju tanggal siklus Astronacci (Gema Goeyardi)<input id="sim-hariMenujuPembalikanAstronacci" type="number" min="0" step="1" value="${isNaN(num(k.hariMenujuPembalikanAstronacci)) ? "" : num(k.hariMenujuPembalikanAstronacci)}" placeholder="kosong = tidak ada siklus dekat"></label></div></details>
    <p style="margin:14px 0 0"><button onclick="jalankanSimulasi()">▶ Lihat dampaknya</button> <button class="ghost" onclick="kembalikan()">↺ Kembalikan ke kondisi nyata</button></p></div>
  <div id="hasil-sim"></div>`);
  Object.keys(SLIDER).forEach(p => $("#sim-" + p) && bacaSlider(p));
}
function bacaSlider(p) {
  const c = SLIDER[p], el = $("#sim-" + p), v = num(el.value), awal = isNaN(SIM_AWAL[p]) ? num(el.min) : SIM_AWAL[p];
  $("#slv-" + p).textContent = f(v, v < 100 ? 2 : 0) + c.sat;
  let teks = "", kls = "";
  if (c.baca) [teks, kls] = c.baca(v, SIM_P);
  else { const d = (v / awal - 1) * 100; teks = Math.abs(d) < 0.5 ? "Sama seperti sekarang" : `${d > 0 ? "Naik" : "Turun"} ${f(Math.abs(d), 0)}% dari sekarang`; kls = Math.abs(d) < 0.5 ? "pos" : "info"; }
  $("#slb-" + p).innerHTML = `<span class="tag ${kls}">${teks}</span>`;
  el.closest(".sl").classList.toggle("berubah", Math.abs(v - awal) > 1e-9);
}
function pilihSkenario(i) {
  document.querySelectorAll(".sk").forEach((b, j) => b.classList.toggle("on", j === i));
  Object.keys(SLIDER).forEach(p => { const el = $("#sim-" + p); if (el) { el.value = isNaN(SIM_AWAL[p]) ? el.min : SIM_AWAL[p]; } });
  Object.entries(SKENARIO[i].ubah).forEach(([p, fn]) => { const el = $("#sim-" + p); if (el) el.value = fn(SIM_AWAL[p]); });
  Object.keys(SLIDER).forEach(p => $("#sim-" + p) && bacaSlider(p));
  jalankanSimulasi();
}
function ringkasDampak(a, b) {
  const kalimat = (judul, x, y) => { const masuk = y.filter(k => !x.includes(k)), keluar = x.filter(k => !y.includes(k));
    return `<div class="kartu rapat"><b>${judul}</b><div style="margin-top:6px">${!masuk.length && !keluar.length ? '<span class="catatan">Tidak berubah.</span>' :
      (masuk.length ? `<div>Saham yang <b class="naik">masuk</b>: ${masuk.map(k => `<span class="tag pos">${k}</span>`).join("")}</div>` : "") + (keluar.length ? `<div>Saham yang <b class="turun">keluar</b>: ${keluar.map(k => `<span class="tag neg">${k}</span>`).join("")}</div>` : "")}</div></div>`; };
  const nama = { sekarang: "Rekomendasi hari ini", bulanan: "Rekomendasi 1 bulan", tahunan: "Rekomendasi 1 tahun" };
  const bp = b.pasar.filter(x => !a.pasar.includes(x));
  return `<div class="vonis ${a.reg !== b.reg || bp.length ? "neg" : "info"}"><b>${a.reg !== b.reg ? `Kondisi pasar berubah: ${esc(a.reg)} → ${esc(b.reg)}` : `Kondisi pasar tetap: ${esc(b.reg)}`}</b>
    ${bp.length ? "Peringatan pakar baru: " + bp.map(x => `<span class="tag neg">${esc(x)}</span>`).join("") : "Tidak ada peringatan pakar baru tentang pasar."}</div>
  <div class="grid3">${Object.keys(HORIZON).map(h => kalimat(nama[h] || h, a.top[h], b.top[h])).join("")}</div>
  ${(() => { const lbl = { KandidatValueLKH: "Saham murah ala Lo Kheng Hong", BisnisBerkualitasBuffett: "Bisnis berkualitas (Buffett)", PeluangKontrarianBuffett: "Peluang kontrarian (beli saat orang takut)", KandidatCANSLIM: "Saham bertumbuh CAN SLIM (O'Neil)", PeluangReversiTetlock: "Peluang pantulan setelah berita buruk (Tetlock)", SinyalReversalAstronacci: "Sinyal pembalikan Astronacci", SinyalHindari: "Saham yang sebaiknya dihindari" };
     const beda = Object.keys(a.n).filter(c => num(a.n[c]) !== num(b.n[c]));
     return beda.length ? `<div class="kartu rapat"><b>Kesimpulan pakar lain yang ikut berubah</b><div style="margin-top:6px">${beda.map(c => { const d = num(b.n[c]) - num(a.n[c]); return `<div>${lbl[c] || c}: ${a.n[c]} → <b>${b.n[c]}</b> saham <span class="tag ${(c === "SinyalHindari") === (d > 0) ? "neg" : "pos"}">${d > 0 ? "+" : ""}${d}</span></div>`; }).join("")}</div></div>`
       : '<p class="catatan">Daftar 10 saham teratas tetap sama: kejadian ini menggeser skor, tetapi belum cukup untuk mengubah urutan teratas.</p>'; })()}
  <details class="dasar"><summary>Lihat tabel lengkap sebelum vs sesudah</summary>${banding(a, b)}</details>`;
}
let SIM_DIUBAH = true;  // true di awal: dataset live mungkin masih berisi simulasi sesi sebelumnya → kembalikan dulu
async function jalankanSimulasi() {
  $("#hasil-sim").innerHTML = '<div class="muat">Para pakar sedang menalar ulang… (beberapa detik)</div>';
  try {
    if (SIM_DIUBAH && TUGAS === "simulasi") { await fetch("/api/reset", { method: "POST" }); SIM_DIUBAH = false; }  // tiap skenario dihitung dari kondisi nyata
    const sebelum = await ringkasHasil(LIVE), k = await kondisi(LIVE);
    const pasarIRI = (await q(`SELECT ?k WHERE { ?k a ex:KondisiPasarAktif } LIMIT 1`, LIVE))[0].k;
    let u = [];
    for (const [p, , makro] of SIM) {
      const el = $(`#sim-${p}`), v = el?.value ?? ""; if (v === "") continue;
      if (isNaN(num(k[p])) ? el.type === "range" && Math.abs(num(v) - num(el.min)) < 1e-9 : Math.abs(num(v) - num(k[p])) < 1e-9) continue;
      u.push(`DELETE { <${pasarIRI}> ex:${p} ?o } WHERE { <${pasarIRI}> ex:${p} ?o } ;\nINSERT DATA { <${pasarIRI}> ex:${p} "${num(v)}"^^xsd:double }`);
      if (makro) u.push(`DELETE { ex:${makro} ex:nilaiIndikator ?o } WHERE { ex:${makro} ex:nilaiIndikator ?o } ;\nINSERT DATA { ex:${makro} ex:nilaiIndikator "${num(v)}"^^xsd:double }`);
    }
    if (!u.length) { $("#hasil-sim").innerHTML = '<p class="catatan" style="margin-top:14px">Belum ada yang diubah. Pilih salah satu kejadian atau geser pengaturannya dulu.</p>'; return; }
    await upd(u.join(" ;\n")); SIM_DIUBAH = true;
    const sesudah = await ringkasHasil(LIVE);
    $("#hasil-sim").innerHTML = `<h3 style="margin-top:18px">3. Dampaknya pada rekomendasi pakar</h3>${TUGAS === "simulasi" ? ringkasDampak(sebelum, sesudah) : banding(sebelum, sesudah)}` + dasar();
  } catch (e) { $("#hasil-sim").innerHTML = `<p class="galat">${esc(e.message)}</p>`; }
}
async function kembalikan() {
  $("#hasil-sim") && ($("#hasil-sim").innerHTML = '<div class="muat">Mengembalikan data asli…</div>');
  await fetch("/api/reset", { method: "POST" }); SIM_DIUBAH = false; buka(TUGAS);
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


// ================================================================== REFERENSI & ALAT
// ------------------------------------------------------------------ biodata pakar
let BIO_PILIH = null, BIO_KEL = "Semua", PK_PILIH = null;
const inisial = n => n.replace(/^(Dr\.|Prof\.|Prof\. Dr\.)\s*/g, "").split(/\s+/).filter(w => /^[A-Z]/.test(w)).slice(0, 2).map(w => w[0]).join("");
async function unggahFoto(id, input) {
  const f = input.files[0]; if (!f) return;
  const r = await fetch("/api/foto?id=" + encodeURIComponent(id), { method: "POST", body: f });
  const j = await r.json(); if (!j.ok) { input.closest(".foto-u").querySelector("small").textContent = j.galat; return; }
  ASET.pakar.add(id + ".jpg"); FOTO_V = Date.now(); buka("biodata");
}
let FOTO_V = 0;
const tombolFoto = id => `<label class="foto-u" onclick="event.stopPropagation()"><input type="file" accept="image/jpeg,image/png,image/webp" hidden onchange="unggahFoto('${id}', this)"><span class="tag">⤒ ${ASET.pakar.has(id + ".jpg") ? "Ganti" : "Unggah"} foto</span><small class="catatan"></small></label>`;
const avatar = (id, nm, besar = false) => `<span class="avatar ${besar ? "besar" : ""}">${inisial(nm)}${ASET.pakar.has(id + ".jpg") ? `<img alt="" src="pakar/${id}.jpg?v=${FOTO_V}" onerror="this.remove()">` : ""}</span>`;
async function tugasBiodata() {
  const P = await q(`SELECT ?pk (SAMPLE(?l) AS ?nama) (SAMPLE(?a) AS ?area) (SAMPLE(?k) AS ?kel) (SAMPLE(?c) AS ?cat) (SAMPLE(?u) AS ?url) (COUNT(DISTINCT ?pr) AS ?nPr) (COUNT(DISTINCT ?x) AS ?nPar) WHERE {
  ?pk a ex:Pakar ; rdfs:label ?l ; ex:areaKeahlian ?a ; ex:kelompokPakar ?k . OPTIONAL { ?pk rdfs:comment ?c } OPTIONAL { ?pk ex:urlSumber ?u }
  OPTIONAL { ?pr ex:dikemukakanOleh ?pk . OPTIONAL { ?x ex:parameterDariPrinsip ?pr } } } GROUP BY ?pk ORDER BY ?kel ?nama`);
  let AT = []; try { AT = (await (await fetch("/api/aturan")).json()).data || []; } catch (e) {}
  const nAt = {}; AT.forEach(r => { (nAt[r.pakar] = nAt[r.pakar] || new Set()).add(r.kode_aturan); });
  const kel = ["Semua", ...new Set(P.map(p => p.kel))];
  const tampilP = P.filter(p => BIO_KEL === "Semua" || p.kel === BIO_KEL);
  const id = p => p.pk.replace(NS, "");
  let detail = "";
  if (BIO_PILIH) {
    const p = P.find(x => id(x) === BIO_PILIH);
    const pr = await q(`SELECT ?prinsip ?beda ?sumber ?url ?area WHERE { ?p ex:dikemukakanOleh ex:${BIO_PILIH} ; ex:ringkasanPrinsip ?prinsip ; ex:bedaDariPengetahuanUmum ?beda . OPTIONAL { ?p ex:areaPrinsip ?area } OPTIONAL { ?p ex:sumberReferensi ?sumber } OPTIONAL { ?p ex:urlSumber ?url } }`);
    const at = AT.filter(r => r.pakar === p.nama);
    detail = `<div class="kartu"><div class="p-atas">${avatar(BIO_PILIH, p.nama, true)}<div><b style="font-size:19px">${esc(p.nama)}</b><small>${esc(p.kel)} · ${esc(p.area)}</small>
      <div class="p-stat" style="margin-top:6px"><span class="tag">${p.nPr} prinsip</span><span class="tag">${nAt[p.nama]?.size || 0} aturan SWRL</span><span class="tag">${p.nPar} angka acuan</span></div></div></div>
      <p class="p-isi">${esc(p.cat || "")}</p>${p.url ? `<p class="catatan">Profil/sumber: <a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(p.url)}</a></p>` : ""}
      <h3>Prinsip yang dimodelkan</h3>${pr.map(x => `<div class="kartu rapat"><b>${esc(x.area || "")}</b> — ${esc(x.prinsip)}<div class="pakar">Beda dari pengetahuan umum: ${esc(x.beda)} · Sumber: ${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.sumber || x.url)}</a>` : esc(x.sumber || "-")}</div></div>`).join("")}
      ${at.length ? `<details><summary class="catatan" style="cursor:pointer">Lihat ${new Set(at.map(r => r.kode_aturan)).size} aturan SWRL dari pakar ini</summary><table><tr><th>Kode</th><th>Keputusan</th></tr>${[...new Map(at.map(r => [r.kode_aturan, r])).values()].map(r => `<tr><td class="kode">${esc(r.kode_aturan)}</td><td>${esc(r.keputusan)}</td></tr>`).join("")}</table></details>` : ""}
      <p style="margin-top:10px"><button class="ghost" onclick="BIO_PILIH=null;buka('biodata')">← Kembali ke semua pakar</button> <button class="ghost" onclick="PK_PILIH='${BIO_PILIH}';buka('pakar')">Lihat saham pilihan pakar ini</button></p></div>`;
  }
  tampil(`<h1>Biodata pakar</h1><p class="sub">${P.length} sumber pengetahuan yang aturannya dipakai sistem: praktisi pasar modal Indonesia, investor & akademisi dunia, serta regulator. Klik kartu untuk prinsip, sumber, dan aturan SWRL-nya.</p>
  ${detail}
  <div class="chip-filter">${kel.map(k => `<button class="${k === BIO_KEL ? "" : "ghost"}" onclick="BIO_KEL='${esc(k)}';BIO_PILIH=null;buka('biodata')">${esc(k)}</button>`).join("")}</div>
  <div class="pakar-grid">${tampilP.map(p => `<div class="p-card" onclick="BIO_PILIH='${id(p)}';buka('biodata');scrollTo(0,0)">
    <div class="p-atas">${avatar(id(p), p.nama)}<div><b>${esc(p.nama)}</b><small>${esc(p.kel)}</small></div></div>
    <div class="p-isi">${esc(p.area)}</div>
    <div class="p-stat"><span class="tag">${p.nPr} prinsip</span><span class="tag">${nAt[p.nama]?.size || 0} aturan</span><span class="tag">${p.nPar} angka acuan</span>${tombolFoto(id(p))}</div></div>`).join("")}</div>
  <p class="catatan">Foto tidak disertakan sistem. Anda bisa memasang foto sendiri lewat tombol <b>Unggah foto</b> di tiap kartu (tersimpan di <code>dashboard/pakar/&lt;ID&gt;.jpg</code>, tidak ikut di-commit); tanpa foto, inisial yang ditampilkan.</p>`);
}

// ------------------------------------------------------------------ aturan SWRL
let ATURAN = null;
async function tugasAturan() {
  if (!ATURAN) ATURAN = (await (await fetch("/api/aturan")).json()).data || [];
  const cari = ($("#at-cari")?.value || "").toLowerCase(), pk = $("#at-pakar")?.value || "", jn = $("#at-jenis")?.value || "";
  const unik = [...new Map(ATURAN.map(r => [r.kode_aturan, r])).values()];
  const hit = (arr, key) => { const m = {}; arr.forEach(r => m[r[key]] = (m[r[key]] || 0) + 1); return Object.entries(m).sort((a, b) => b[1] - a[1]); };
  const jenis = hit(unik, "jenis"), pakarN = hit(ATURAN.filter((r, i, a) => a.findIndex(x => x.kode_aturan === r.kode_aturan && x.pakar === r.pakar) === i), "pakar");
  const total = unik.length, pakarPersen = (jenis.find(j => j[0] === "Pakar")?.[1] || 0) / total * 100;
  const sar = ATURAN.filter(r => (!pk || r.pakar === pk) && (!jn || r.jenis === jn) && (!cari || (r.kode_aturan + r.keputusan + r.aturan_swrl + r.prinsip).toLowerCase().includes(cari)));
  const tampilA = [...new Map(sar.map(r => [r.kode_aturan, r])).values()];
  const pakarDari = k => [...new Set(ATURAN.filter(r => r.kode_aturan === k).map(r => r.pakar))].join(", ");
  LOG = [];
  tampil(`<h1>Aturan SWRL & asal pakarnya</h1><p class="sub">Setiap aturan tercatat pakar, prinsip, dan angka acuannya. Tidak ada angka yang ditulis langsung di aturan: semuanya dibaca lewat <code>nilaiParameter(Param_…, ?prm)</code>.</p>
  <div class="vonis pos"><b>${total} aturan · ${f(pakarPersen, 1)}% berasal dari keahlian pakar</b>Sisanya regulasi (OJK/BEI), teknikal baku (rumus indikator), dan sistem (penjumlahan skor).</div>
  <div class="grid2"><div class="kartu"><h3>Jenis pengetahuan</h3>${grafikBatang(jenis.map(([k, v]) => ({ label: k, value: v, cls: k === "Pakar" ? "pos" : "info" })), { fmt: v => f(v, 0) + " aturan" })}</div>
  <div class="kartu"><h3>Pakar dengan aturan terbanyak</h3>${grafikBatang(pakarN.slice(0, 12).map(([k, v]) => ({ label: k, value: v })), { fmt: v => f(v, 0) })}</div></div>
  <div class="kartu"><div class="input"><label>Cari (kode, keputusan, isi aturan)<input id="at-cari" value="${esc(cari)}" placeholder="mis. LKH, bull trap, GPR" onkeydown="if(event.key==='Enter')buka('aturan')"></label>
    <label>Pakar<select id="at-pakar" onchange="buka('aturan')"><option value="">Semua pakar</option>${pakarN.map(([k]) => `<option ${k === pk ? "selected" : ""}>${esc(k)}</option>`).join("")}</select></label>
    <label>Jenis<select id="at-jenis" onchange="buka('aturan')"><option value="">Semua</option>${jenis.map(([k]) => `<option ${k === jn ? "selected" : ""}>${k}</option>`).join("")}</select></label><button onclick="buka('aturan')">Cari</button></div>
  <p class="catatan">${tampilA.length} aturan ditampilkan.</p>
  <div class="tabel-gulir"><table><tr><th>Kode</th><th>Pakar</th><th>Jenis</th><th>Keputusan</th><th>Aturan SWRL</th></tr>
  ${tampilA.slice(0, 200).map(r => `<tr><td class="kode">${esc(r.kode_aturan)}</td><td class="pakar">${esc(pakarDari(r.kode_aturan))}</td><td><span class="tag ${r.jenis === "Pakar" ? "pos" : "info"}">${esc(r.jenis)}</span></td><td>${esc(r.keputusan)}</td>
  <td><details><summary class="catatan" style="cursor:pointer">lihat</summary><code style="font-size:11.5px;white-space:pre-wrap">${esc(r.aturan_swrl)}</code></details></td></tr>`).join("")}</table></div></div>`);
}

// ------------------------------------------------------------------ open query (SPARQL)
const CONTOH_QUERY = {
  "Rekomendasi hari ini + skor": `SELECT ?kode ?skor WHERE {\n  ?e a ex:RekomendasiSekarang ; ex:kodeSaham ?kode ; ex:skorHorizonSekarang ?skor .\n} ORDER BY DESC(?skor) LIMIT 10`,
  "Semua kesimpulan pakar untuk ANTM": `SELECT ?kesimpulan ?sifat ?pakar WHERE {\n  ?e ex:kodeSaham "ANTM" ; a ?c .\n  ?c rdfs:label ?kesimpulan ; ex:sifatKesimpulan ?sifat .\n  OPTIONAL { ?c ex:prinsipPenentu ?p . ?p ex:dikemukakanOleh ?pk . ?pk rdfs:label ?pakar }\n}`,
  "Saham lolos kriteria Lo Kheng Hong": `SELECT ?kode ?per ?pbv WHERE {\n  ?e a ex:KandidatValueLKH ; ex:kodeSaham ?kode ; ex:per ?per ; ex:pbv ?pbv .\n} ORDER BY ?per`,
  "Angka acuan pakar (parameter)": `SELECT ?param ?nilai ?status WHERE {\n  ?x a ex:ParameterPakar ; ex:nilaiParameter ?nilai ; ex:statusValidasi ?status .\n  BIND(STRAFTER(STR(?x), "Param_") AS ?param)\n  FILTER(!STRSTARTS(?param, "R_"))\n} ORDER BY ?param`,
  "Pola bahaya (bull trap, false breakout)": `SELECT ?kode ?pola WHERE {\n  ?e ex:kodeSaham ?kode ; a ?c . ?c rdfs:label ?pola .\n  FILTER(?c IN (ex:BullTrapBahaya, ex:FalseBreakoutBahaya, ex:SinyalHindari))\n} ORDER BY ?kode`,
  "Kondisi pasar aktif (input awal)": `SELECT ?input ?nilai WHERE {\n  ?k a ex:KondisiPasarAktif ; ?p ?nilai . FILTER(isLiteral(?nilai))\n  BIND(STRAFTER(STR(?p), "#") AS ?input)\n} ORDER BY ?input`,
  "Rantai dampak geopolitik aktif": `SELECT ?pergerakan ?sektorUntung ?sektorRugi WHERE {\n  ?m a ex:PergerakanAktif ; rdfs:label ?pergerakan .\n  OPTIONAL { ?m ex:menguntungkanSektor ?s1 . ?s1 rdfs:label ?sektorUntung }\n  OPTIONAL { ?m ex:merugikanSektor ?s2 . ?s2 rdfs:label ?sektorRugi }\n}`,
  "Berita paling negatif 30 hari": `SELECT ?tgl ?judul ?media ?nada WHERE {\n  ?b a ex:Berita ; ex:judulBerita ?judul ; ex:namaMedia ?media ; ex:tanggalTerbit ?tgl ; ex:skorSentimenBerita ?nada .\n} ORDER BY ?nada LIMIT 15`,
  "Jumlah individu per kelas hasil inferensi": `SELECT ?kelas (COUNT(DISTINCT ?e) AS ?jumlah) WHERE {\n  ?e a ?c ; ex:kodeSaham ?k . ?c ex:sifatKesimpulan ?s ; rdfs:label ?kelas .\n} GROUP BY ?kelas ORDER BY DESC(?jumlah)`,
};
let HASIL_QUERY = null;
async function tugasQuery() {
  LOG = [];
  const awal = $("#oq-teks")?.value || CONTOH_QUERY["Rekomendasi hari ini + skor"];
  tampil(`<h1>Open query (SPARQL)</h1><p class="sub">Tanyakan apa saja langsung ke knowledge base. Prefix <code>ex:</code>, <code>rdfs:</code>, <code>xsd:</code> sudah otomatis. Dataset <b>/saham-pellet</b> = hasil penalaran Pellet; <b>/saham</b> = penalaran aturan Jena (ikut berubah saat simulasi).</p>
  <div class="kartu"><div class="input"><label>Contoh query<select id="oq-contoh" onchange="$('#oq-teks').value=CONTOH_QUERY[this.value]"><option value="">Pilih contoh…</option>${Object.keys(CONTOH_QUERY).map(k => `<option>${esc(k)}</option>`).join("")}</select></label>
    <label>Dataset<select id="oq-ds"><option value="saham-pellet">/saham-pellet (Pellet)</option><option value="saham">/saham (Jena, live)</option></select></label></div>
  <textarea class="sparql" id="oq-teks" spellcheck="false" onkeydown="if((event.metaKey||event.ctrlKey)&&event.key==='Enter')jalankanQuery()">${esc(awal)}</textarea>
  <p style="margin:10px 0 0"><button onclick="jalankanQuery()">▶ Jalankan (Ctrl/⌘+Enter)</button> <button class="ghost" onclick="unduhCSV()">⬇ Unduh CSV</button> <span class="catatan" id="oq-info"></span></p></div>
  <div id="oq-hasil"></div>`);
}
async function jalankanQuery() {
  const teks = $("#oq-teks").value, ds = $("#oq-ds").value, t0 = performance.now();
  $("#oq-hasil").innerHTML = '<div class="muat">Menjalankan…</div>';
  try {
    const full = /PREFIX\s+ex:/i.test(teks) ? teks : PFX + teks;
    const r = await fetch(`/fuseki/${ds}/query`, { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/sparql-results+json" }, body: "query=" + encodeURIComponent(full) });
    if (!r.ok) throw new Error((await r.text()).slice(0, 600));
    const j = await r.json(), ms = performance.now() - t0;
    if ("boolean" in j) { $("#oq-hasil").innerHTML = `<div class="vonis info"><b>ASK → ${j.boolean}</b></div>`; return; }
    const v = j.head.vars, b = j.results.bindings, pendek = x => x.type === "uri" ? x.value.replace(NS, "ex:") : x.value;
    HASIL_QUERY = { v, b: b.map(o => v.map(k => o[k] ? pendek(o[k]) : "")) };
    $("#oq-info").textContent = `${b.length} baris · ${f(ms, 0)} ms`;
    $("#oq-hasil").innerHTML = `<div class="kartu"><div class="tabel-gulir"><table><tr><th>#</th>${v.map(k => `<th>${esc(k)}</th>`).join("")}</tr>
      ${HASIL_QUERY.b.slice(0, 1000).map((r, i) => `<tr><td class="catatan">${i + 1}</td>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="${v.length + 1}">Tidak ada hasil.</td></tr>`}</table></div></div>`;
  } catch (e) { $("#oq-hasil").innerHTML = `<p class="galat">${esc(e.message)}</p>`; }
}
function unduhCSV() {
  if (!HASIL_QUERY) return alertHalus("Jalankan query dulu.");
  const c = x => `"${String(x).replace(/"/g, '""')}"`, isi = [HASIL_QUERY.v.map(c).join(","), ...HASIL_QUERY.b.map(r => r.map(c).join(","))].join("\n");
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([isi], { type: "text/csv" })); a.download = "hasil_query.csv"; a.click();
}
const alertHalus = t => { $("#oq-info") && ($("#oq-info").textContent = t); };

// ------------------------------------------------------------------ sumber data & pipeline
async function tugasSumber() {
  LOG = [];
  const st = await status() || {}, sm = st.sumber || {};
  const SUMBER = [
    ["harga_emiten", "Harga & teknikal 64 saham BEI", "Stream", "Yahoo Finance (yfinance)", "tiap " + (st.interval_menit || 30) + " menit", "MA50/200, RSI, MACD, ATR, volume, posisi 52 minggu"],
    ["pasar_global", "16 indeks, 8 komoditas, 5 kurs, UST 10Y", "Stream", "Yahoo Finance (yfinance)", "tiap " + (st.interval_menit || 30) + " menit", "VIX, DXY, MSCI EM, NASDAQ, emas, Brent, tembaga, USD/IDR"],
    ["berita", "Berita pasar & per emiten", "Stream", "Google News RSS, GDELT, NewsAPI", "tiap " + (st.interval_menit || 30) + " menit", "Sentimen × kredibilitas media × peluruhan waktu (Heston & Sinha)"],
    ["gpr", "Geopolitical Risk Index harian", "Stream", "Caldara & Iacoviello (matteoiacoviello.com)", "harian", "GPR global & subindeks ancaman, rata-rata 30 hari"],
    ["acled", "Kejadian konflik bersenjata", "Stream", "ACLED API (OAuth)", "harian–mingguan", "Jumlah kejadian 30 hari vs rata-rata normal per wilayah"],
    ["fundamental", "Laporan keuangan (rasio)", "Batch", "Yahoo Finance (yfinance)", "per kuartal", "PER, PBV, ROE, DER, NPM, EPS growth, dividen"],
  ];
  tampil(`<h1>Sumber data & pipeline</h1><p class="sub">Data mengalir dari sumber → disimpan sebagai input awal → ontologi dibangun ulang → aturan SWRL pakar dinalar (Pellet) → Fuseki dimuat ulang → dashboard menjawab tugas. Laporan keuangan diproses per kuartal (batch); harga, berita, dan geopolitik mengalir terus (stream).</p>
  <div class="kartu"><h3>Alur data</h3><div class="pipa">
    <div><b>1. Ambil</b>Yahoo Finance, Google News, GDELT, GPR, ACLED</div><div><b>2. Bersihkan & bobot</b>indikator teknikal, sentimen × kredibilitas × waktu</div>
    <div><b>3. Input awal</b>teknikal · fundamental · sentimen · geopolitik · makro</div><div><b>4. Bangun ontologi</b>OWL + 379 aturan SWRL pakar + 445 angka acuan</div>
    <div><b>5. Penalaran</b>Pellet (OWL 2 DL) & aturan Jena untuk simulasi</div><div><b>6. Jawab tugas</b>SPARQL dari dashboard ke Fuseki</div></div></div>
  <div class="kartu"><h3>Status setiap sumber <small>${esc(st.waktu_data || "")}</small></h3><table><tr><th>Data</th><th>Jenis</th><th>Sumber</th><th>Frekuensi</th><th>Status terakhir</th></tr>
  ${SUMBER.map(([k, nm, jenis, src, frek, isi]) => { const x = sm[k]; return `<tr><td><b>${nm}</b><div class="nama">${isi}</div></td><td><span class="tag ${jenis === "Batch" ? "info" : ""}">${jenis}</span></td><td>${src}</td><td>${frek}</td>
    <td>${x ? `<span class="tag ${x.ok ? "pos" : "neg"}">${x.ok ? "Berhasil" : "Gagal"}</span><div class="nama">${esc((x.waktu || "").slice(0, 16).replace("T", " "))} · ${esc(x.pesan || "")}</div>` : '<span class="tag info">Belum diambil</span>'}</td></tr>`; }).join("")}</table>
  <p style="margin:12px 0 0"><button onclick="perbaruiData()">↻ Perbarui semua data sekarang</button></p></div>`);
}

// ------------------------------------------------------------------ kamus istilah
const KAMUS = [
  ["PER (Price to Earnings Ratio)", "Harga saham dibagi laba per saham. PER 9× artinya modal kembali dari laba dalam ±9 tahun. Lo Kheng Hong mencari PER ≤ 9."],
  ["PBV (Price to Book Value)", "Harga saham dibagi nilai buku (ekuitas) per saham. PBV < 1 berarti dijual di bawah nilai bukunya."],
  ["ROE (Return on Equity)", "Laba bersih dibagi ekuitas. Mengukur seberapa efisien modal pemegang saham menghasilkan laba. Buffett menyukai ROE tinggi dan stabil."],
  ["DER (Debt to Equity Ratio)", "Utang dibagi ekuitas. Makin kecil makin aman."],
  ["PEG ratio", "PER dibagi pertumbuhan laba. Peter Lynch: PEG ≤ 1 berarti harga wajar terhadap pertumbuhannya."],
  ["Dividend yield", "Dividen per tahun dibagi harga saham (%). Prof. Lukas Setia Atmaja membandingkannya dengan yield SBN."],
  ["Payout ratio (DPR)", "Porsi laba yang dibagikan sebagai dividen. Terlalu tinggi = dividen sulit berlanjut."],
  ["Margin of safety", "Selisih antara nilai wajar dan harga pasar. Makin besar, makin aman jika perkiraan meleset (Graham, Timothy Ronald)."],
  ["MA50 / MA200", "Rata-rata harga 50 / 200 hari bursa. Harga di atas MA200 = tren jangka panjang naik."],
  ["RSI", "Relative Strength Index (0–100). Di atas 70 dianggap jenuh beli, di bawah 30 jenuh jual."],
  ["MACD", "Selisih dua rata-rata eksponensial; dipakai melihat perubahan momentum."],
  ["ATR", "Average True Range: rata-rata rentang gerak harian. Dipakai menentukan jarak cut loss."],
  ["Cut loss", "Menjual saat rugi mencapai batas tertentu agar kerugian tidak membesar. William O'Neil: maksimal 7–8%."],
  ["Bandarmology", "Membaca jejak pemain besar (bandar) dari data broker & volume: akumulasi (mengumpulkan) atau distribusi (melepas)."],
  ["Bull trap", "Harga tampak menembus naik (pola bagus) tetapi bandar justru distribusi, lalu harga jatuh. William Hartanto memperingatkannya."],
  ["False breakout", "Harga menembus resisten tanpa dukungan volume, lalu kembali turun (Andy Senjaya)."],
  ["Fibonacci retracement", "Level koreksi 38,2%, 50%, 61,8% dari gerak naik terakhir. Astronacci (Gema Goeyardi) memadukannya dengan siklus waktu."],
  ["Altman Z-Score", "Skor risiko kebangkrutan dari rasio keuangan. Zona distress = risiko tinggi."],
  ["Beneish M-Score", "Skor indikasi manipulasi laba. Di atas −1,78 patut dicurigai."],
  ["CAN SLIM", "Metode William O'Neil: laba kuartal & tahunan tumbuh, produk baru, permintaan kuat, pemimpin sektor, dukungan institusi, arah pasar."],
  ["IHSG / LQ45", "Indeks harga saham gabungan BEI / indeks 45 saham paling likuid."],
  ["VIX", "Indeks ketakutan pasar saham AS. Di atas 30 = pasar global sedang takut (Robert Whaley)."],
  ["DXY", "Indeks kekuatan dolar AS. Dolar kuat biasanya menekan rupiah dan arus dana ke negara berkembang (John Murphy)."],
  ["GPR (Geopolitical Risk Index)", "Indeks risiko geopolitik dari frekuensi berita perang/ancaman di surat kabar besar. Rata-rata historis = 100 (Caldara & Iacoviello)."],
  ["ACLED", "Basis data kejadian konflik bersenjata dan demonstrasi di seluruh dunia; dipakai mengukur eskalasi secara angka, bukan dari judul berita."],
  ["Sentimen berita", "Nada berita (−1 negatif s.d. +1 positif). Bobot = kredibilitas media × peluruhan waktu; berita negatif meluruh lebih lambat."],
  ["Regime pasar", "Keadaan pasar (normal, tertekan, krisis). Cara menimbang analisis berubah mengikuti regime (Ray Dalio)."],
  ["SWRL", "Semantic Web Rule Language: bahasa aturan JIKA–MAKA di atas ontologi. Di sini setiap aturan berasal dari prinsip seorang pakar."],
  ["Ontologi (OWL)", "Model pengetahuan: kelas (mis. Emiten, Sektor), relasi, dan individu. Reasoner menyimpulkan fakta baru darinya."],
  ["Pellet / Fuseki / SPARQL", "Pellet = mesin penalar OWL; Fuseki = server basis pengetahuan; SPARQL = bahasa untuk bertanya ke basis pengetahuan."],
];
function tugasKamus() {
  LOG = [];
  tampil(`<h1>Kamus istilah untuk pemula</h1><p class="sub">Istilah yang muncul di dashboard, dijelaskan singkat beserta pakar yang memakainya.</p>
  <div class="input"><label>Cari istilah<input id="km-cari" placeholder="mis. PER, cut loss, bandar" oninput="saringKamus(this.value)"></label><span class="catatan" id="km-n">${KAMUS.length} istilah</span></div>
  <div class="kartu"><dl class="kamus">${KAMUS.map(([a, b]) => `<div class="km"><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl><p class="catatan" id="km-kosong" style="display:none">Istilah tidak ditemukan.</p></div>`);
}
function saringKamus(c) {
  c = c.trim().toLowerCase(); let n = 0;
  document.querySelectorAll(".kamus .km").forEach(el => { const ok = !c || el.textContent.toLowerCase().includes(c); el.style.display = ok ? "" : "none"; n += ok; });
  $("#km-n").textContent = n + " istilah"; $("#km-kosong").style.display = n ? "none" : "";
}

// ------------------------------------------------------------------ navigasi
const PETA = { dashboard: tugasDashboard, sekarang: () => tugasHorizon("sekarang"), bulanan: () => tugasHorizon("bulanan"), tahunan: () => tugasHorizon("tahunan"), profil: tugasProfil, dividen: tugasDividen,
  pakarpilih: tugasPakarPilih, cek: tugasCek, rencana: tugasRencana, punya: tugasPunya, hindari: tugasHindari, pasar: tugasPasar, geo: tugasGeo, sektor: tugasSektor,
  pakar: tugasPakar, simulasi: tugasSimulasi, parameter: tugasParameter,
  biodata: tugasBiodata, aturan: tugasAturan, query: tugasQuery, sumber: tugasSumber, kamus: tugasKamus };
async function buka(t) {
  if (!(t in PETA)) t = "dashboard";
  TUGAS = t; LOG = [];
  document.querySelectorAll("#tugas a").forEach(a => a.classList.toggle("aktif", a.dataset.t === t));
  document.querySelectorAll("#tugas .grup").forEach(g => { const ada = !!g.querySelector(`a[data-t="${t}"]`); g.classList.toggle("aktif", ada); if (ada) g.classList.add("buka"); });
  if (location.hash !== "#" + t) history.replaceState(null, "", "#" + t);
  // tugas yang sama dimuat ulang (mis. ganti pilihan) → isi lama dibiarkan agar nilai input terbaca; tugas lain → kosongkan
  if (t === SEBELUM && $("#isi").children.length) $("#isi").classList.add("memuat");
  else $("#isi").innerHTML = '<div class="muat">Menanyai knowledge base…</div>';
  SEBELUM = t;
  try { await PETA[t](); } catch (e) { galat(e); } finally { $("#isi").classList.remove("memuat"); }
}
document.querySelectorAll("#tugas a").forEach(a => a.onclick = () => buka(a.dataset.t));
window.addEventListener("hashchange", () => { const t = location.hash.slice(1); if (t !== TUGAS) buka(t); });
(async () => {
  // Bila server sedang memperbarui data saat halaman dibuka, tampilkan ulang hasilnya begitu selesai
  let tadiJalan = !!(await status() || {}).sedang_berjalan;
  setInterval(async () => { const s = await status(); if (s && tadiJalan && !s.sedang_berjalan) { await muatSeri(); PASAR_DATA = (await (await fetch("/api/pasar")).json()).data || []; pasangTicker(PASAR_DATA); buka(TUGAS); } tadiJalan = !!(s && s.sedang_berjalan); }, 10000);
  try { const a = await (await fetch("/api/aset")).json(); ASET = { logo: new Set(a.logo), pakar: new Set(a.pakar) }; } catch (e) {}
  await muatSeri(); try { PASAR_DATA = (await (await fetch("/api/pasar")).json()).data || []; } catch (e) {} pasangTicker(PASAR_DATA);
  try { EMITEN = await q(`SELECT ?kode (SAMPLE(?l) AS ?label) WHERE { ?e a ex:Emiten ; ex:kodeSaham ?kode ; rdfs:label ?l FILTER NOT EXISTS { ?e a ex:EmitenUji } } GROUP BY ?kode ORDER BY ?kode`); }
  catch (e) { return galat(e); }
  $("#daftar-emiten").innerHTML = EMITEN.map(e => `<option value="${e.kode} (${esc(nama(e.label))})">`).join("");
  document.addEventListener("keydown", e => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("#cari-emiten").focus(); } });
  buka(location.hash.slice(1));
})();
