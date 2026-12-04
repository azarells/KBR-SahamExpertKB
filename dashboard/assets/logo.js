// =====================================================================================
// LOGO EMITEN & INDEKS
// Urutan sumber logo (otomatis mencoba satu per satu):
//   1. file lokal  dashboard/logo/<KODE>.png  → isi otomatis dengan:  python3 tools/unduh_logo.py
//      (atau unduh logo resmi sendiri lewat browser lalu simpan dengan nama kode, mis. BBCA.png)
//   2. ikon situs resmi lewat layanan favicon Google (butuh internet)
//   3. lencana inisial (selalu tersedia, tanpa internet)
// =====================================================================================
const EMITEN_WEB = {
  AADI: 'adaroindonesia.com',
  PTBA: 'ptba.co.id',
  ITMG: 'itmg.co.id',
  MEDC: 'medcoenergi.com',
  PGAS: 'pgn.co.id',
  AKRA: 'akr.co.id',
  ANTM: 'antam.com',
  MDKA: 'merdekacoppergold.com',
  INCO: 'vale.com',
  NCKL: 'haritanickel.com',
  AMMN: 'amman.co.id',
  BRMS: 'bumiresourcesminerals.com',
  TINS: 'timah.com',
  INKP: 'asiapulppaper.com',
  SMGR: 'sig.id',
  ASII: 'astra.co.id',
  UNTR: 'unitedtractors.com',
  IMPC: 'impack-pratama.com',
  ICBP: 'indofoodcbp.com',
  INDF: 'indofood.com',
  MYOR: 'mayora.com',
  CPIN: 'cp.co.id',
  JPFA: 'japfacomfeed.co.id',
  AMRT: 'alfamart.co.id',
  AALI: 'astra-agro.co.id',
  LSIP: 'londonsumatra.com',
  DSNG: 'dsn.co.id',
  UNVR: 'unilever.co.id',
  MAPI: 'map.co.id',
  MAPA: 'mapactive.id',
  ACES: 'azko.id',
  ERAA: 'erajaya.com',
  AUTO: 'astra-otoparts.com',
  KLBF: 'kalbe.co.id',
  SIDO: 'sidomuncul.co.id',
  MIKA: 'mitrakeluarga.com',
  HEAL: 'herminahospitals.com',
  SILO: 'siloamhospitals.com',
  BBCA: 'bca.co.id',
  BBRI: 'bri.co.id',
  BMRI: 'bankmandiri.co.id',
  BBNI: 'bni.co.id',
  BRIS: 'bankbsi.co.id',
  BBTN: 'btn.co.id',
  CTRA: 'ciputra.com',
  BSDE: 'sinarmasland.com',
  PWON: 'pakuwon.com',
  SMRA: 'summarecon.com',
  DMAS: 'deltamas.id',
  GOTO: 'gotocompany.com',
  BUKA: 'bukalapak.com',
  DCII: 'dci-indonesia.com',
  MTDL: 'metrodata.co.id',
  EMTK: 'emtek.co.id',
  TLKM: 'telkom.co.id',
  ISAT: 'ioh.co.id',
  EXCL: 'xl.co.id',
  TOWR: 'protelindo.net',
  MTEL: 'mitratel.co.id',
  JSMR: 'jasamarga.co.id',
  BIRD: 'bluebirdgroup.com',
  ASSA: 'assa.id',
  SMDR: 'samudera.id',
  TMAS: 'temasline.com'
};
// simbol Yahoo → [nama pendek untuk ticker, situs penyedia indeks/bursa, kode negara bendera, lencana teks untuk komoditas]
const PASAR_INFO = {
  "^JKSE": ["IHSG", "idx.co.id", "ID"], "^JKLQ45": ["LQ45", "idx.co.id", "ID"], "^IXIC": ["NASDAQ", "nasdaq.com", "US"], "^GSPC": ["S&P 500", "spglobal.com", "US"],
  "^DJI": ["DOW JONES", "spglobal.com", "US"], "^N225": ["NIKKEI 225", "nikkei.com", "JP"], "^HSI": ["HANG SENG", "hsi.com.hk", "HK"], "000001.SS": ["SHANGHAI", "sse.com.cn", "CN"],
  "^KS11": ["KOSPI", "krx.co.kr", "KR"], "^STI": ["STI", "sgx.com", "SG"], "^FTSE": ["FTSE 100", "lseg.com", "GB"], "^GDAXI": ["DAX", "deutsche-boerse.com", "DE"],
  "^BSESN": ["SENSEX", "bseindia.com", "IN"], "EEM": ["MSCI EM", "ishares.com", "US"], "^VIX": ["VIX", "cboe.com", "US"], "DX-Y.NYB": ["DXY", "ice.com", "US"],
  "GC=F": ["EMAS", "", "", "Au"], "SI=F": ["PERAK", "", "", "Ag"], "BZ=F": ["BRENT", "", "", "Oil"], "CL=F": ["WTI", "", "", "Oil"], "NG=F": ["GAS ALAM", "", "", "Gas"],
  "HG=F": ["TEMBAGA", "", "", "Cu"], "ALI=F": ["ALUMINIUM", "", "", "Al"], "MTF=F": ["BATU BARA", "", "", "C"],
  "IDR=X": ["USD/IDR", "", "US"], "EURIDR=X": ["EUR/IDR", "", "EU"], "CNYIDR=X": ["CNY/IDR", "", "CN"], "JPYIDR=X": ["JPY/IDR", "", "JP"], "SGDIDR=X": ["SGD/IDR", "", "SG"],
  "^TNX": ["UST 10Y", "", "US"],
};
let ASET = { logo: new Set(), pakar: new Set() };   // berkas logo/foto lokal yang tersedia (dari /api/aset)
const bendera = cc => cc ? String.fromCodePoint(...[...cc.toUpperCase()].map(c => 0x1F1A5 + c.charCodeAt(0))) : "";
const logoSimbol = s => s.replace(/[^A-Za-z0-9]/g, "_");

function _logo(kunci, web, inisial, size, judul) {
  const src = [];
  if (ASET.logo.has(kunci + ".png")) src.push(`logo/${kunci}.png`);
  if (web) src.push(`https://www.google.com/s2/favicons?domain=${web}&sz=128`);
  if (!src.length) return `<span class="logo" style="width:${size}px;height:${size}px;font-size:${Math.max(9, Math.round(size * 0.36))}px" title="${judul}"><b>${inisial}</b></span>`;
  return `<span class="logo" style="width:${size}px;height:${size}px;font-size:${Math.max(9, Math.round(size * 0.36))}px" title="${judul}">` +
    `<img alt="" loading="lazy" data-src='${JSON.stringify(src.slice(1))}' src="${src[0]}" onerror="logoNext(this)" onload="logoOk(this)"><b>${inisial}</b></span>`;
}
function logoEmiten(kode, size = 30) { return _logo(kode, EMITEN_WEB[kode], kode.slice(0, 2), size, kode); }
function logoPasar(sim, size = 30) {
  const [nm, web, cc, lencana] = PASAR_INFO[sim] || [sim, "", ""];
  if (lencana) return `<span class="logo ok-teks kom" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.36)}px" title="${nm}"><b>${lencana}</b></span>`;
  if (!web) return `<span class="logo ok-teks bendera" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.6)}px" title="${nm}">${bendera(cc)}</span>`;
  return _logo(logoSimbol(sim), web, nm.slice(0, 2), size, nm);
}
function logoOk(img) {
  // layanan favicon memberi ikon bola dunia 16 px bila situs tak punya ikon → anggap gagal
  if (img.naturalWidth <= 16 && /favicons/.test(img.src)) return logoNext(img);
  img.parentNode.classList.add("ok");
}
function logoNext(img) {
  const rest = JSON.parse(img.dataset.src || "[]");
  if (!rest.length) { img.remove(); return; }
  img.dataset.src = JSON.stringify(rest.slice(1));
  img.src = rest[0];
}
