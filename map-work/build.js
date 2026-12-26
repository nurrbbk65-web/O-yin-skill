/* 1360 xarita ma'lumotlarini yig'ish: Natural Earth 10m asosida */
const fs = require('fs');
const vm = require('vm');
const pc = require('polygon-clipping');
const { assign } = require('./spec.js');

const DIR = (__dirname + '/mapdata/');
const OUT = (__dirname + '/out/');
const PROJ = (__dirname + '/../');
fs.mkdirSync(OUT, { recursive: true });

const BB = { x0: -15.5, y0: 4.5, x1: 130.5, y1: 67.5 };
const BOX = [[[BB.x0, BB.y0], [BB.x1, BB.y0], [BB.x1, BB.y1], [BB.x0, BB.y1]]];

const TOL = 0.011;        /* admin1 oldindan soddalashtirish */
const TOL_OUT = 0.011;    /* yakuniy soddalashtirish */
const TOL_LAND = 0.011;
const TOL_LAKE = 0.009;
const TOL_RIVER = 0.014;

/* ---------- geometriya yordamchilari ---------- */
function ringArea(ring) {
  let a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    a += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  }
  return a / 2;
}

function dp(pts, tol) {
  const n = pts.length;
  if (n < 3) return pts.slice();
  const keep = new Uint8Array(n);
  keep[0] = 1; keep[n - 1] = 1;
  const sq = tol * tol;
  const stack = [[0, n - 1]];
  while (stack.length) {
    const ij = stack.pop();
    const i = ij[0], j = ij[1];
    if (j <= i + 1) continue;
    const x1 = pts[i][0], y1 = pts[i][1];
    const dx = pts[j][0] - x1, dy = pts[j][1] - y1;
    const len2 = dx * dx + dy * dy;
    let md = -1, mi = -1;
    for (let k = i + 1; k < j; k++) {
      const px = pts[k][0] - x1, py = pts[k][1] - y1;
      let d2;
      if (len2 < 1e-18) d2 = px * px + py * py;
      else {
        let t = (px * dx + py * dy) / len2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
        const qx = px - t * dx, qy = py - t * dy;
        d2 = qx * qx + qy * qy;
      }
      if (d2 > md) { md = d2; mi = k; }
    }
    if (md > sq && mi > 0) {
      keep[mi] = 1;
      stack.push([i, mi], [mi, j]);
    }
  }
  const out = [];
  for (let k = 0; k < n; k++) if (keep[k]) out.push(pts[k]);
  return out;
}

function simClosed(ring, tol) {
  let n = ring.length;
  if (n > 1 && ring[0][0] === ring[n - 1][0] && ring[0][1] === ring[n - 1][1]) n--;
  if (n < 3) return null;
  const pts = new Array(n + 1);
  for (let i = 0; i < n; i++) pts[i] = ring[i];
  pts[n] = ring[0];
  const s = dp(pts, tol);
  s.pop();
  return s.length >= 3 ? s : null;
}

function mpBBox(mp) {
  let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
  for (const poly of mp) for (const ring of poly) for (const p of ring) {
    if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0];
    if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1];
  }
  return [x0, y0, x1, y1];
}

function prepMP(geom, tol, minOuter) {
  const polys = geom.type === 'Polygon' ? [geom.coordinates] : geom.coordinates;
  const out = [];
  for (const poly of polys) {
    const outer = simClosed(poly[0], tol);
    if (!outer) continue;
    if (Math.abs(ringArea(outer)) < minOuter) continue;
    const rings = [outer];
    for (let h = 1; h < poly.length; h++) {
      const hr = simClosed(poly[h], tol);
      if (!hr) continue;
      if (Math.abs(ringArea(hr)) < 0.00015) continue;
      rings.push(hr);
    }
    out.push(rings);
  }
  return out;
}

function clipBox(mp) {
  if (!mp.length) return mp;
  const b = mpBBox(mp);
  if (b[2] < BB.x0 || b[0] > BB.x1 || b[3] < BB.y0 || b[1] > BB.y1) return [];
  if (b[0] >= BB.x0 && b[2] <= BB.x1 && b[1] >= BB.y0 && b[3] <= BB.y1) return mp;
  try { return pc.intersection(mp, BOX); } catch (e) { console.error('  clip err:', e.message); return mp; }
}

function ringPerimeter(ring) {
  let p = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    p += Math.hypot(ring[i][0] - ring[j][0], ring[i][1] - ring[j][1]);
  }
  return p;
}

/* halqa ichidagi nol kenglikdagi "tish" (spike) larni olib tashlash */
function cleanSpikes(r, eps, maxArea, maxSpan) {
  let changed = true;
  while (changed && r.length > 3) {
    changed = false;
    const n = r.length;
    for (let i = 0; i < n && !changed; i++) {
      const a = r[i];
      const lim = Math.min(maxSpan, n - 2);
      for (let span = 2; span <= lim; span++) {
        const j = (i + span) % n;
        const c = r[j];
        if (Math.abs(c[0] - a[0]) <= eps && Math.abs(c[1] - a[1]) <= eps) {
          let ar = 0;
          for (let k = 0; k < span; k++) {
            const p = r[(i + k) % n], q = r[(i + k + 1) % n];
            ar += (p[0] - a[0]) * (q[1] - a[1]) - (q[0] - a[0]) * (p[1] - a[1]);
          }
          if (span === 2 || Math.abs(ar) < maxArea) {
            if (i + span < n) r.splice(i + 1, span);
            else {
              const tail = n - i - 1;
              r.splice(i + 1, tail);
              r.splice(0, span - tail + 1);
            }
            changed = true;
            break;
          }
        }
      }
    }
  }
  return r;
}

function finishRing(ring, tol, dec) {
  let mul = Math.pow(10, dec || 3);
  let r = simClosed(ring, tol);
  if (!r) return null;
  const o = [];
  for (const p of r) {
    const q = [Math.round(p[0] * mul) / mul, Math.round(p[1] * mul) / mul];
    const last = o[o.length - 1];
    if (!last || last[0] !== q[0] || last[1] !== q[1]) o.push(q);
  }
  while (o.length > 1 && o[0][0] === o[o.length - 1][0] && o[0][1] === o[o.length - 1][1]) o.pop();
  cleanSpikes(o, 0.02, 0.0012, 120);
  if (o.length < 3) return null;
  if (Math.abs(ringArea(o)) < 1e-9) return null;
  return o;
}

function finalize(mp, tol, minOuter, minHole, dec, checkSlivers) {
  const rings = [];
  for (const poly of mp) {
    if (!poly || !poly.length) continue;
    let outer = finishRing(poly[0], tol, dec);
    if (!outer) continue;
    let oa = ringArea(outer);
    if (Math.abs(oa) < minOuter) continue;
    if (oa < 0) outer.reverse();
    rings.push(outer);
    for (let h = 1; h < poly.length; h++) {
      let hole = finishRing(poly[h], tol, dec);
      if (!hole) continue;
      let ha = ringArea(hole);
      let ah = Math.abs(ha);
      if (ah < minHole) continue;
      if (checkSlivers) {
        /* juda ingichka / mayda teshiklar (ma'lumotdagi choklar) to'ldiriladi */
        const comp = 4 * Math.PI * ah / Math.pow(ringPerimeter(hole), 2);
        if (ah < 0.0045 || (ah < 0.03 && comp < 0.06)) continue;
      }
      if (ha > 0) hole.reverse();
      rings.push(hole);
    }
  }
  return rings;
}

function unionMP(list) {
  const items = [];
  for (const mp of list) for (const p of mp) items.push([p]);
  if (!items.length) return [];
  if (items.length === 1) return items[0];
  try {
    return pc.union(items[0], ...items.slice(1));
  } catch (e) {
    console.error('  union retry (' + items.length + '):', e.message);
    if (items.length === 2) return pc.union(items[0], items[1]);
    const mid = items.length >> 1;
    const a = unionMP(items.slice(0, mid));
    const b = unionMP(items.slice(mid));
    return pc.union(a, b);
  }
}

/* ---------- loyihadagi davlat idlari ---------- */
const sb = { window: {} };
vm.runInNewContext(fs.readFileSync(PROJ + 'www/js/data.js', 'utf8'), sb);
const stateIds = sb.window.STATES.map(s => s.id);
const ALIAS = { orda: 'golden_horde', mamluks: 'mamluk', ottomans: 'ottoman', rhodes: 'hospitaller', hafsids: 'hafsid', dehli: 'delhi' };

/* =========================================================
   1. DAVLATLAR
   ========================================================= */
const lists = {};
stateIds.forEach(id => { lists[id] = []; });
const a1 = JSON.parse(fs.readFileSync(DIR + 'slim_a1.json', 'utf8')).features;
let used = 0;
const t0 = Date.now();
for (const f of a1) {
  const p = f.properties;
  const sid = assign(p.admin, p.name);
  if (!sid) continue;
  let mp = prepMP(f.geometry, TOL, 0.0005);
  if (!mp.length) continue;
  mp = clipBox(mp);
  if (!mp.length) continue;
  if (sid === 'KARNATAKA_SPLIT') {
    const north = pc.intersection(mp, [[[[72, 15.5], [82, 15.5], [82, 22], [72, 22]]]]);
    const south = pc.intersection(mp, [[[[72, 10], [82, 10], [82, 15.5], [72, 15.5]]]]);
    if (north.length) lists.bahmani.push(north);
    if (south.length) lists.vijayanagara.push(south);
    continue;
  }
  if (sid === 'RHODES_CLIP') {
    const rh = pc.intersection(mp, [[[[26.2, 34.8], [30.5, 34.8], [30.5, 37.6], [26.2, 37.6]]]]);
    if (rh.length) lists.hospitaller.push(rh);
    continue;
  }
  const id = ALIAS[sid] || sid;
  if (!lists[id]) { console.error('NOMA\'LUM state:', sid, p.admin, p.name); continue; }
  lists[id].push(mp);
  used++;
}
console.error('admin1 ishlatildi:', used, 'vaqt', ((Date.now() - t0) / 1000).toFixed(1) + 's');

/* admin0 qo'shimchalari (kichik davlatlar / orol hududlari) */
const A0 = {
  'Vatican': 'papal', 'Monaco': 'genoa', 'Jersey': 'england', 'Guernsey': 'england',
  'Hong Kong S.A.R.': 'yuan', 'Macao S.A.R': 'yuan',
  'Dhekelia Sovereign Base Area': 'cyprus', 'Akrotiri Sovereign Base Area': 'cyprus',
  'Cyprus': 'cyprus', 'Northern Cyprus': 'cyprus', 'Cyprus No Mans Area': 'cyprus',
  'Palestine': 'mamluk'
};
const a0 = JSON.parse(fs.readFileSync(DIR + 'slim_a0.json', 'utf8')).features;
for (const f of a0) {
  const id = A0[f.properties.admin];
  if (!id) continue;
  let mp = prepMP(f.geometry, TOL, 0.0003);
  mp = clipBox(mp);
  if (mp.length) lists[id].push(mp);
}

/* Genuya koloniyalari: Qrimning janubiy qirg'og'i (Kaffa) va Angliyaning Kale qal'asi */
function carveOut(fromId, toId, ring) {
  const box = [[ring]];
  const keep = [], move = [];
  for (const mp of lists[fromId]) {
    try {
      const it = pc.intersection(mp, box);
      const df = pc.difference(mp, box);
      if (it && it.length) move.push(it);
      if (df && df.length) keep.push(df);
    } catch (e) { keep.push(mp); }
  }
  if (!move.length) { console.error('carveOut bo\'sh:', fromId, '->', toId); return; }
  lists[fromId] = keep;
  lists[toId].push(...move);
  console.error('carveOut:', fromId, '->', toId, 'polygons:', move.length);
}
const CRIMEA_SOUTH = [
  [32.0, 43.0], [36.62, 43.0], [36.62, 45.42], [36.3, 45.30], [36.0, 45.20], [35.7, 45.17],
  [35.3, 45.10], [34.8, 44.97], [34.4, 44.80], [34.0, 44.66], [33.7, 44.68], [33.35, 44.70], [32.0, 44.65]
];
const KALE_PALE = [[1.55, 50.80], [2.15, 50.80], [2.15, 51.10], [1.55, 51.10]];
carveOut('golden_horde', 'genoa', CRIMEA_SOUTH);
carveOut('france', 'england', KALE_PALE);

const statePolys = {};
for (const id of stateIds) {
  const t = Date.now();
  let mp;
  try { mp = unionMP(lists[id]); }
  catch (e) { console.error('UNION FAIL', id, e.message); mp = [].concat(...lists[id]); }
  const rings = finalize(mp, TOL_OUT, 0.0012, 0.001, 3, true);
  statePolys[id] = rings;
  const pts = rings.reduce((a, r) => a + r.length, 0);
  console.error(('  ' + id).padEnd(18), 'polys:' + lists[id].length, 'rings:' + rings.length, 'pts:' + pts, ((Date.now() - t) / 1000).toFixed(1) + 's', rings.length ? '' : '*** BO\'SH ***');
}
fs.writeFileSync(OUT + 'state_polys.json', JSON.stringify(statePolys));

/* =========================================================
   2. QURUQLIK
   ========================================================= */
{
  const t = Date.now();
  const raw = JSON.parse(fs.readFileSync(DIR + 'ne_10m_land.geojson', 'utf8')).features;
  const land = [];
  for (const f of raw) {
    let mp = prepMP(f.geometry, TOL_LAND, 0.0004);
    if (!mp.length) continue;
    mp = clipBox(mp);
    if (!mp.length) continue;
    const rings = finalize(mp, TOL_LAND, 0.0012, 0.0009, 2, false);
    for (const r of rings) land.push(r);
  }
  fs.writeFileSync(OUT + 'land.json', JSON.stringify(land));
  console.error('land: rings=' + land.length, 'pts=' + land.reduce((a, r) => a + r.length, 0), ((Date.now() - t) / 1000).toFixed(1) + 's');
}

/* =========================================================
   3. KO'LLAR
   ========================================================= */
{
  const t = Date.now();
  const raw = JSON.parse(fs.readFileSync(DIR + 'ne_10m_lakes.geojson', 'utf8')).features;
  const LAKE_RE = /reservoir|shuiku|baraj|bgeni|embalse|marios|saktagychy|canal/i;
  const LAKE_EX = new Set(['ijsselmeer', 'sarygamysh köli', 'lake nasser', 'lake volta', 'kakhovka', 'kremenchuk', 'kiev', 'rybinsk', 'gorky', 'cheboksary', 'ivankovo', 'uglich', 'saratov', 'volgograd', 'votkinsk', 'nizhnekamsk', 'kama', 'samara', 'novosibirsk', 'krasnoyarsk', 'bratsk', 'ust-ilimsk', 'vilyuy', 'zeya', 'tsimlyansk', 'kapchagay', 'mingevir', 'shardara', 'tarbela', 'krishna raja sagar', 'bhadra', 'tungabhadra', 'gandhi sagar dam', 'gobind sagar', 'nagarjuna sagar dam', 'koka', 'keban', 'ataturk', 'buhayrat ath tharthar', 'lake habbaniyah', 'hinakud dam', 'siri kit dam', 'roseires', 'khashm el girba dam', 'xinanjiang', 'danjiangkou', 'guanting', 'xinfengjiang', 'chao nen dam', 'supung', 'ubolratna', 'nam ngum', 'baidagang', 'saksak dagi', 'obanbori qayroqum', 'ondozero', 'kauno marios', 'kaliningradskiy zaliv', 'zalew wislany', 'lauwerszee', 'm\'bakaou', 'lac de kossou', 'lac de buyo', 'stanley', 'senanayake samudra', 'bhumphol k. k. nam', 'kaptai', 'sulemanki', 'ferenc csatorna', 'great bitter lake', 'lake hammar']);
  const lakes = [];
  for (const f of raw) {
    const p = f.properties;
    const nm = p.name || '';
    if (LAKE_RE.test(nm) || LAKE_EX.has(nm.toLowerCase())) continue;
    const b0 = mpBBox(f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates);
    if (b0[2] < BB.x0 || b0[0] > BB.x1 || b0[3] < BB.y0 || b0[1] > BB.y1) continue;
    let mp = prepMP(f.geometry, TOL_LAKE, 0.0004);
    if (!mp.length) continue;
    mp = clipBox(mp);
    if (!mp.length) continue;
    const rings = finalize(mp, TOL_LAKE, 0.0022, 0.01, 2, false);
    for (const r of rings) {
      const a = Math.abs(ringArea(r));
      if (nm) { if (a < 0.0028) continue; }
      else { if (a < 0.1) continue; }
      lakes.push({ n: nm, a: a, r: r });
    }
  }
  lakes.sort((x, y) => y.a - x.a);
  const out = lakes.map(o => [o.n, o.r]);
  fs.writeFileSync(OUT + 'lakes.json', JSON.stringify(out));
  console.error('lakes: n=' + out.length, 'pts=' + out.reduce((a, o) => a + o[1].length, 0), ((Date.now() - t) / 1000).toFixed(1) + 's');
  console.error('  yirik ko\'llar:', lakes.slice(0, 40).map(o => o.n + '(' + o.a.toFixed(2) + ')').join(', '));
}

/* =========================================================
   4. DARYOLAR
   ========================================================= */
function clipLine(pts, bb) {
  const parts = [];
  let cur = null;
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i], b = pts[i + 1];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    let t0 = 0, t1 = 1;
    const pp = [-dx, dx, -dy, dy];
    const qq = [a[0] - bb.x0, bb.x1 - a[0], a[1] - bb.y0, bb.y1 - a[1]];
    let ok = true;
    for (let k = 0; k < 4; k++) {
      if (pp[k] === 0) { if (qq[k] < 0) { ok = false; break; } }
      else {
        const r = qq[k] / pp[k];
        if (pp[k] < 0) { if (r > t1) { ok = false; break; } if (r > t0) t0 = r; }
        else { if (r < t0) { ok = false; break; } if (r < t1) t1 = r; }
      }
    }
    if (!ok) { cur = null; continue; }
    const p0 = [a[0] + dx * t0, a[1] + dy * t0];
    const p1 = [a[0] + dx * t1, a[1] + dy * t1];
    if (cur && t0 === 0) cur.push(b);
    else { cur = [p0, p1]; parts.push(cur); }
    if (t1 < 1) cur = null;
  }
  return parts;
}

{
  const t = Date.now();
  const raw = JSON.parse(fs.readFileSync(DIR + 'ne_10m_rivers_lake_centerlines.geojson', 'utf8')).features;
  const EXTRA = new Set(['Desna', 'Donets', 'Kuban', 'Oka', 'Pripyat', 'Prut', 'Sava', 'Morava', 'Mosel', 'Weser', 'Neman', 'Neris', 'Kura', 'Aras', 'Sakarya', 'Southern Bug', 'Guadiana', 'Drau', 'Ile', 'Ishim', 'Tevere', 'Vltava', 'Marne', 'Warta', 'Mures', 'Olt', 'Sura', 'Belaya', 'Vyatka', 'Tsna', 'Dordogne', 'Kiz?lirmak', 'Zayandeh', 'Karun', 'Dez', 'Sefid', 'Qezel Owzan', 'Kabul', 'Kunar', 'Swat', 'Jhelum', 'Chenab', 'Ravi', 'Beas', 'Sutlej', 'Krishna', 'Tungabhadra', 'Cauvery', 'Pennar', 'Godavari', 'Indravati', 'Wainganga', 'Penganga', 'Tapi', 'Mahi', 'Sabarmati', 'Banas', 'Chambal', 'Betwa', 'Ken', 'Son', 'Gandak', 'Kosi', 'Teesta', 'Tista', 'Manas', 'Subansiri', 'Dibang', 'Lohit', 'Salween', 'Sittaung', 'Chindwin', 'Yom', 'Ping', 'Wang', 'Nan', 'Chao Phraya', 'Red River', 'Srepok', 'Sreng', 'Tonle Sap', 'Xiang', 'Gan', 'Yuan', 'Min', 'Han', 'Huai', 'Fuchun', 'Wei', 'Fen', 'Jialing', 'Yalong', 'Dadu', 'Wu', 'Hong', 'Bei', 'Dong', 'Han', 'Lancang', 'Nu', 'Yarlung', 'Dihang', 'Brahmaputra', 'Ganges']);
  const rivers = [];
  for (const f of raw) {
    const p = f.properties;
    const nm = p.name || '';
    const sr = p.scalerank;
    const keep = sr <= 6 || (sr <= 8 && EXTRA.has(nm));
    if (!keep) continue;
    if (/canal|channel/i.test(nm)) continue;
    const g = f.geometry;
    const lines = g.type === 'LineString' ? [g.coordinates] : g.coordinates;
    for (const line of lines) {
      if (!line || line.length < 2) continue;
      const parts = clipLine(line, BB);
      for (const part of parts) {
        if (part.length < 2) continue;
        const s = dp(part, TOL_RIVER);
        const o = [];
        for (const q of s) {
          const pt = [Math.round(q[0] * 100) / 100, Math.round(q[1] * 100) / 100];
          const last = o[o.length - 1];
          if (!last || last[0] !== pt[0] || last[1] !== pt[1]) o.push(pt);
        }
        if (o.length < 2) continue;
        let len = 0;
        for (let i = 1; i < o.length; i++) len += Math.hypot(o[i][0] - o[i - 1][0], o[i][1] - o[i - 1][1]);
        if (len < 0.15) continue;
        rivers.push([sr, o]);
      }
    }
  }
  fs.writeFileSync(OUT + 'rivers.json', JSON.stringify(rivers));
  console.error('rivers: n=' + rivers.length, 'pts=' + rivers.reduce((a, o) => a + o[1].length, 0), ((Date.now() - t) / 1000).toFixed(1) + 's');
}

console.error('TAYYOR', ((Date.now() - t0) / 1000).toFixed(1) + 's');
