/* Grafik ringan tanpa pustaka luar (SVG/HTML). Hanya dipakai untuk menjawab tugas:
   batang (skor, yield, perubahan), garis harga (dengan MA & level keputusan), sparkline, dan gauge. */
const WARNA = { utama: "#0f3460", aksen: "#2563a8", naik: "#137a43", turun: "#c0392b", kuning: "#b7791f", abu: "#8a94a6", garis: "#e3e8ef", teks: "#16202e", redup: "#5b6676" };
const _fmtAngka = (v, d = 1) => isNaN(v) ? "–" : Number(v).toLocaleString("id-ID", { maximumFractionDigits: d });

/* Batang horizontal.
   items: [{label, value, cls:'pos'|'neg'|'info'|'', note, logo, ref}]   (ref per item = penanda ambang masing-masing)
   opt  : {ref, refLabel, fmt(v), satuan, min, max} */
function grafikBatang(items, opt = {}) {
  if (!items.length) return '<p class="catatan">Tidak ada data untuk digambar.</p>';
  const nilai = items.flatMap(i => [i.value, i.ref]).concat(opt.ref).filter(v => !isNaN(v) && v !== undefined && v !== null);
  let min = Math.min(0, opt.min ?? Math.min(...nilai)), max = Math.max(opt.max ?? Math.max(...nilai), 0);
  if (max === min) max = min + 1;
  const pos = v => ((v - min) / (max - min)) * 100, nol = pos(0);
  const fmt = opt.fmt || (v => _fmtAngka(v) + (opt.satuan || ""));
  const garisRef = (v, lb) => isNaN(v) || v === undefined || v === null ? "" : `<i class="b-ref" style="left:${pos(v)}%" title="${lb || ""}"></i>`;
  return `<div class="batang">${items.map(i => {
    const v = Number(i.value), a = Math.min(pos(v), nol), w = Math.abs(pos(v) - nol);
    return `<div class="b-baris"><div class="b-label">${i.logo || ""}<span><b>${i.label}</b>${i.note ? `<small>${i.note}</small>` : ""}</span></div>
      <div class="b-jalur">${garisRef(opt.ref, opt.refLabel)}${garisRef(i.ref, "ambang")}<i class="b-isi ${i.cls || (v < 0 ? "neg" : "")}" style="left:${a}%;width:${Math.max(w, 0.6)}%"></i></div>
      <div class="b-nilai">${fmt(v)}</div></div>`;
  }).join("")}</div>${opt.ref !== undefined && !isNaN(opt.ref) ? `<p class="b-leg"><i class="b-ref-leg"></i>${opt.refLabel || "ambang"}: <b>${fmt(opt.ref)}</b></p>` : ""}`;
}

/* Garis (harga). t: tanggal[], seri: [{v:[], nama, warna, putus, tebal}], opt: {refs:[{v,label,warna}], tinggi, fmt, satuan} */
const _GRAFIK = {};
function grafikGaris(t, seri, opt = {}) {
  const id = "g" + Math.random().toString(36).slice(2, 8), W = 860, H = opt.tinggi || 280, L = 64, R = (opt.refs || []).some(r => r.label) ? 132 : 18, T = 16, B = 30;
  const semua = seri.flatMap(s => s.v).concat((opt.refs || []).map(r => r.v)).filter(v => v !== null && !isNaN(v));
  if (!semua.length || !t.length) return '<p class="catatan">Riwayat harga belum tersedia. Klik ↻ Perbarui data.</p>';
  let lo = Math.min(...semua), hi = Math.max(...semua); const pad = (hi - lo) * 0.06 || hi * 0.05 || 1; lo -= pad; hi += pad;
  const n = t.length, x = i => L + (i / Math.max(n - 1, 1)) * (W - L - R), y = v => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const fmt = opt.fmt || (v => _fmtAngka(v, v < 100 ? 2 : 0));
  let s = `<svg class="grafik" id="${id}" viewBox="0 0 ${W} ${H}">`;
  for (let k = 0; k <= 4; k++) { const v = lo + (hi - lo) * k / 4; s += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="g-grid"/><text x="${L - 8}" y="${y(v) + 4}" class="g-ax" text-anchor="end">${fmt(v)}</text>`; }
  const langkah = Math.max(1, Math.floor(n / 6));
  for (let i = 0; i < n; i += langkah) s += `<text x="${x(i)}" y="${H - 8}" class="g-ax" text-anchor="middle">${(t[i] || "").slice(2, 7).replace("-", "/")}</text>`;
  (opt.refs || []).filter(r => !isNaN(r.v) && r.v !== null).forEach(r => {
    s += `<line x1="${L}" x2="${W - R}" y1="${y(r.v)}" y2="${y(r.v)}" stroke="${r.warna || WARNA.abu}" stroke-dasharray="5 4" stroke-width="1.4"/>
    <text x="${W - R + 6}" y="${y(r.v) + 4}" class="g-ref" fill="${r.warna || WARNA.redup}">${r.label} ${fmt(r.v)}</text>`;
  });
  seri.forEach(sr => {
    let d = "", mulai = true;
    sr.v.forEach((v, i) => { if (v === null || isNaN(v)) { mulai = true; return; } d += (mulai ? "M" : "L") + x(i).toFixed(1) + "," + y(v).toFixed(1); mulai = false; });
    if (sr.area && d) {
      const idx = sr.v.map((v, i) => v === null || isNaN(v) ? -1 : i).filter(i => i >= 0), gid = id + "a";
      s += `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sr.warna || WARNA.utama}" stop-opacity=".22"/><stop offset="1" stop-color="${sr.warna || WARNA.utama}" stop-opacity="0"/></linearGradient></defs>
      <path d="${d}L${x(idx[idx.length - 1]).toFixed(1)},${H - B}L${x(idx[0]).toFixed(1)},${H - B}Z" fill="url(#${gid})" stroke="none"/>`;
    }
    s += `<path d="${d}" fill="none" stroke="${sr.warna || WARNA.utama}" stroke-width="${sr.tebal || 2}" ${sr.putus ? 'stroke-dasharray="4 3"' : ""} stroke-linejoin="round"/>`;
  });
  s += `<line class="g-kursor" x1="0" x2="0" y1="${T}" y2="${H - B}" style="display:none"/><rect x="${L}" y="${T}" width="${W - L - R}" height="${H - T - B}" fill="transparent" class="g-area"/></svg>`;
  _GRAFIK[id] = { t, seri, x, L, W, R, n, fmt };
  const leg = seri.filter(s => s.nama).map(s => `<span><i style="background:${s.warna || WARNA.utama}${s.putus ? ";opacity:.6" : ""}"></i>${s.nama}</span>`).join("");
  return `<div class="g-wrap">${s}<div class="g-tip" id="${id}-tip"></div></div>${leg ? `<div class="g-leg">${leg}</div>` : ""}`;
}
document.addEventListener("mousemove", e => {
  const svg = e.target.closest && e.target.closest("svg.grafik");
  document.querySelectorAll(".g-tip.on").forEach(tp => { if (!svg || tp.id !== svg.id + "-tip") { tp.classList.remove("on"); const k = document.querySelector(`#${tp.id.replace("-tip", "")} .g-kursor`); if (k) k.style.display = "none"; } });
  if (!svg || !_GRAFIK[svg.id]) return;
  const g = _GRAFIK[svg.id], r = svg.getBoundingClientRect(), px = (e.clientX - r.left) / r.width * g.W;
  const i = Math.max(0, Math.min(g.n - 1, Math.round((px - g.L) / (g.W - g.L - g.R) * (g.n - 1))));
  const k = svg.querySelector(".g-kursor"); k.style.display = ""; k.setAttribute("x1", g.x(i)); k.setAttribute("x2", g.x(i));
  const tp = document.getElementById(svg.id + "-tip"); tp.classList.add("on");
  tp.innerHTML = `<b>${g.t[i]}</b>` + g.seri.map(s => s.v[i] === null || isNaN(s.v[i]) ? "" : `<div><i style="background:${s.warna || WARNA.utama}"></i>${s.nama || "Harga"}: ${g.fmt(s.v[i])}</div>`).join("");
  tp.style.left = Math.min(r.width - 170, Math.max(0, g.x(i) / g.W * r.width + 12)) + "px";
});

function sparkline(v, w = 96, h = 28) {
  v = (v || []).filter(a => a !== null && !isNaN(a));
  if (v.length < 2) return "";
  const lo = Math.min(...v), hi = Math.max(...v), d = v.map((a, i) => `${(i / (v.length - 1) * w).toFixed(1)},${(h - 2 - (a - lo) / ((hi - lo) || 1) * (h - 4)).toFixed(1)}`).join(" ");
  const warna = v[v.length - 1] >= v[0] ? WARNA.naik : WARNA.turun;
  return `<svg class="spark" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><polyline points="${d}" fill="none" stroke="${warna}" stroke-width="1.6"/></svg>`;
}

/* Gauge setengah lingkaran. pita: [{sampai, warna, label}] */
function gauge(nilai, min, max, pita, judul, fmt = v => _fmtAngka(v, 0)) {
  const cx = 110, cy = 104, r = 84, sudut = v => Math.PI * (1 - (Math.min(max, Math.max(min, v)) - min) / (max - min));
  const titik = (a, rr = r) => [cx + rr * Math.cos(a), cy - rr * Math.sin(a)];
  let s = `<svg class="gauge" viewBox="0 0 220 132">`, dari = min;
  pita.forEach(p => {
    const [x1, y1] = titik(sudut(dari)), [x2, y2] = titik(sudut(p.sampai));
    s += `<path d="M${x1},${y1} A${r},${r} 0 0 1 ${x2},${y2}" stroke="${p.warna}" stroke-width="16" fill="none"/>`; dari = p.sampai;
  });
  const [nx, ny] = titik(sudut(nilai), r - 22);
  s += `<line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="${WARNA.teks}" stroke-width="3" stroke-linecap="round"/><circle cx="${cx}" cy="${cy}" r="5" fill="${WARNA.teks}"/>
  <text x="${cx}" y="${cy + 24}" text-anchor="middle" class="gauge-n">${fmt(nilai)}</text>
  <text x="${cx - r}" y="${cy + 16}" text-anchor="middle" class="g-ax">${fmt(min)}</text><text x="${cx + r}" y="${cy + 16}" text-anchor="middle" class="g-ax">${fmt(max)}</text></svg>`;
  const aktif = pita.find(p => nilai <= p.sampai) || pita[pita.length - 1];
  return `<div class="gauge-kotak">${s}<div class="gauge-j">${judul}</div><span class="tag" style="background:${aktif.warna}22;color:${aktif.warna}">${aktif.label}</span></div>`;
}

/* Rata-rata bergerak sederhana untuk garis MA di grafik harga */
function sma(v, n) { return v.map((_, i) => i + 1 < n ? null : v.slice(i + 1 - n, i + 1).reduce((a, b) => a + b, 0) / n); }
