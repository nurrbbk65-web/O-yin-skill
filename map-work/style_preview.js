/* Yangi uslubdagi xaritaning SVG preview’i (tekshirish uchun).
 * node style_preview.js all 1600 && rsvg-convert -o preview/pv_style_all.png preview/pv_style_all.svg
 */
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const PROJ = path.join(__dirname, '..');
const sb = { window: {} };
vm.runInNewContext(fs.readFileSync(PROJ + '/www/js/data.js', 'utf8'), sb);
const W = sb.window;
const RAD = Math.PI / 180;
const projY = lat => -Math.log(Math.tan(Math.PI / 4 + lat * RAD / 2)) / RAD;
const X_MIN = -14, X_MAX = 128.5, TOP_Y = projY(66.5), BOTTOM_Y = projY(5);
const WORLD_W = X_MAX - X_MIN, WORLD_H = BOTTOM_Y - TOP_Y;
const land = JSON.parse(fs.readFileSync(path.join(__dirname, 'out/land.json'), 'utf8'));
const lakes = JSON.parse(fs.readFileSync(path.join(__dirname, 'out/lakes.json'), 'utf8'));
const rivers = JSON.parse(fs.readFileSync(path.join(__dirname, 'out/rivers.json'), 'utf8'));

const regions = {
  all: [-14, 5, 128.5, 66.5],
  markaziy: [42, 32, 92, 57],
  khwarazm: [48, 33, 84, 52],
  yevropa: [-12, 34, 44, 62],
  sharq: [24, 12, 62, 48],
  janubiy: [60, 5, 100, 36],
  sharqiy: [92, 17, 130, 55],
  afrika: [-14, 5, 42, 34]
};
const which = process.argv[2] || 'all';
const r = regions[which] || regions.all;
const WIDTH = Number(process.argv[3] || 1600);
const sx0 = r[0], sx1 = r[2], sy0 = projY(r[3]), sy1 = projY(r[1]);
const k = Math.min((WIDTH - 20) / (sx1 - sx0), (WIDTH - 20) * (WORLD_H / WORLD_W) / (sy1 - sy0));
const HEIGHT = Math.round((sy1 - sy0) * k + 20);
const tx = (WIDTH - (sx1 - sx0) * k) / 2 - sx0 * k;
const ty = (HEIGHT - (sy1 - sy0) * k) / 2 - sy0 * k;
const px = x => (x * k + tx).toFixed(1);
const py = y => (projY(y) * k + ty).toFixed(1);
const wx = x => (x * k + tx).toFixed(1);
const wy = y => (y * k + ty).toFixed(1);

function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function rgbToHsl(r, g, b) {
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b);
  let h = 0, s = 0; const l = (mx + mn) / 2, d = mx - mn;
  if (d > 0) { s = d / (1 - Math.abs(2 * l - 1)); if (mx === r) h = ((g - b) / d) % 6; else if (mx === g) h = (b - r) / d + 2; else h = (r - g) / d + 4; h *= 60; if (h < 0) h += 360; }
  return [h, s, l];
}
function hslToHex(h, s, l) {
  h = ((h % 360) + 360) % 360; s = clamp(s, 0, 1); l = clamp(l, 0, 1);
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  let rr = 0, gg = 0, bb = 0;
  if (h < 60) { rr = c; gg = x; } else if (h < 120) { rr = x; gg = c; } else if (h < 180) { gg = c; bb = x; } else if (h < 240) { gg = x; bb = c; } else if (h < 300) { rr = x; bb = c; } else { rr = c; bb = x; }
  const h2 = v => { let n = Math.round((v + m) * 255); n = clamp(n, 0, 255); const q = n.toString(16); return q.length < 2 ? '0' + q : q; };
  return '#' + h2(rr) + h2(gg) + h2(bb);
}
function mapFillColor(hex) {
  const h = hex.replace('#', '');
  const c = [parseInt(h.substr(0, 2), 16) / 255, parseInt(h.substr(2, 2), 16) / 255, parseInt(h.substr(4, 2), 16) / 255];
  const hsl = rgbToHsl(c[0], c[1], c[2]);
  return hslToHex(hsl[0], Math.min(1, Math.max(hsl[1], hsl[1] * 1.06 + 0.07)), clamp(hsl[2], 0.5, 0.63));
}
function pathRings(rings, fnx, fny) {
  let d = '';
  for (const ring of rings) {
    for (let i = 0; i < ring.length; i++) d += (i ? 'L' : 'M') + fnx(ring[i][0]) + ' ' + fny(ring[i][1]);
    d += 'Z';
  }
  return d;
}
function ringArea(r) { let a = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1]; return a / 2; }
function pointInRings(rings, x, y) { let inside = false; for (const ring of rings) for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) { const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1]; if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside; } return inside; }
function ringCentroid(r) { let a = 0, cx = 0, cy = 0; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const f = r[j][0] * r[i][1] - r[i][0] * r[j][1]; a += f; cx += (r[j][0] + r[i][0]) * f; cy += (r[j][1] + r[i][1]) * f; } return a ? [cx / (3 * a), cy / (3 * a)] : null; }
function poleLabel(polys) {
  let best = null, bestA = 0;
  for (const ring of polys) { const a = ringArea(ring); if (a > 0 && a > bestA) { bestA = a; best = ring; } }
  if (!best) best = polys[0];
  const c = ringCentroid(best); if (c && pointInRings(polys, c[0], c[1])) return c;
  return c || best[0];
}

const terrainB64 = fs.readFileSync(PROJ + '/www/img/terrain.jpg').toString('base64');
const out = [];
out.push(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${WIDTH}" height="${HEIGHT}" viewBox="0 0 ${WIDTH} ${HEIGHT}">`);
out.push('<defs>');
out.push(`<clipPath id="mapclip"><rect x="${tx + X_MIN * k}" y="${ty + TOP_Y * k}" width="${WORLD_W * k}" height="${WORLD_H * k}"/></clipPath>`);
out.push('</defs>');
out.push(`<rect width="100%" height="100%" fill="#103e60"/>`);
out.push('<g clip-path="url(#mapclip)">');
out.push(`<image x="${(tx + X_MIN * k).toFixed(1)}" y="${(ty + TOP_Y * k).toFixed(1)}" width="${(WORLD_W * k).toFixed(1)}" height="${(WORLD_H * k).toFixed(1)}" preserveAspectRatio="none" href="data:image/jpeg;base64,${terrainB64}"/>`);
const landD = pathRings(land, wx, y => wy(projY(y)));
out.push(`<path d="${landD}" fill="none" stroke="none"/>`);
for (const st of W.STATES) {
  const d = pathRings(st.polys, wx, y => wy(projY(y)));
  const col = mapFillColor(st.color);
  out.push(`<path d="${d}" fill="${col}" fill-opacity="0.46" fill-rule="nonzero"/>`);
}
out.push(`<path d="${landD}" fill="#000" fill-opacity="0.1"/>`);
for (const st of W.STATES) {
  const d = pathRings(st.polys, wx, y => wy(projY(y)));
  out.push(`<path d="${d}" fill="none" stroke="rgba(28,22,13,0.80)" stroke-width="3" stroke-linejoin="round"/>`);
}
for (const st of W.STATES) {
  const d = pathRings(st.polys, wx, y => wy(projY(y)));
  out.push(`<path d="${d}" fill="none" stroke="${mapFillColor(st.color)}" stroke-opacity="0.92" stroke-width="1.1" stroke-linejoin="round"/>`);
}
out.push(`<path d="${landD}" fill="none" stroke="rgba(30,24,15,0.78)" stroke-width="1.3" stroke-linejoin="round"/>`);
for (const [rank, line] of rivers) {
  let d = '';
  for (let i = 0; i < line.length; i++) d += (i ? 'L' : 'M') + wx(line[i][0]) + ' ' + wy(projY(line[i][1]));
  const wdt = rank <= 3 ? 1.5 : rank <= 5 ? 1.0 : 0.72;
  const col = rank <= 3 ? 'rgba(88,164,210,0.78)' : rank <= 5 ? 'rgba(80,152,198,0.68)' : 'rgba(72,142,188,0.58)';
  out.push(`<path d="${d}" fill="none" stroke="${col}" stroke-width="${wdt}" stroke-linejoin="round" stroke-linecap="round"/>`);
}
let lakeD = '';
for (const [name, ring] of lakes) { for (let i = 0; i < ring.length; i++) lakeD += (i ? 'L' : 'M') + wx(ring[i][0]) + ' ' + wy(projY(ring[i][1])); lakeD += 'Z'; }
out.push(`<path d="${lakeD}" fill="#1d5b80" stroke="rgba(190,228,236,0.5)" stroke-width="0.8" fill-rule="nonzero"/>`);

/* state labels (soddalashtirilgan) */
const fsBase = 12;
const areaOf = st => { let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9; for (const ring of st.polys) for (const p of ring) { const X=p[0]*k+tx, Y=projY(p[1])*k+ty; if(X<x0)x0=X; if(X>x1)x1=X; if(Y<y0)y0=Y; if(Y>y1)y1=Y; } return {x0,x1,y0,y1,bw:x1-x0,bh:y1-y0}; };
const infos = [];
for (const st of W.STATES) {
  const b = areaOf(st); const area = Math.max(0,b.bw)*Math.max(0,b.bh);
  if (area < 260) continue;
  const lp = poleLabel(st.polys); const x = lp[0]*k+tx, y = projY(lp[1])*k+ty;
  if (x < -40 || x > WIDTH+40 || y < -20 || y > HEIGHT+20) continue;
  let fs = clamp(Math.sqrt(area)*0.17, 8.5, 16);
  const maxW = Math.max(44, b.bw*0.9);
  const words = st.name.toUpperCase().split(/\s+/);
  let lines = [], cur = words[0];
  for (let i=1;i<words.length;i++){ const test=cur+' '+words[i]; if (test.length*fs*0.62 <= maxW) cur=test; else { lines.push(cur); cur=words[i]; } }
  lines.push(cur);
  if (lines.length>2){ const mid=Math.ceil(words.length/2); lines=[words.slice(0,mid).join(' '),words.slice(mid).join(' ')]; }
  let maxLen = Math.max(...lines.map(l=>l.length));
  if (maxLen*fs*0.62 > maxW) fs = Math.max(6.5, maxW/(maxLen*0.62));
  if (fs < 8) continue;
  infos.push({name:st.name.toUpperCase(),x,y,fs,lines,lh:fs*1.08,area});
}
infos.sort((a,b)=>b.area-a.area);
const placed = [];
function overlaps(a,b){return a.x0<b.x1+4&&a.x1>b.x0-4&&a.y0<b.y1+2&&a.y1>b.y0-2;}
for (const inf of infos) {
  const totalH=(inf.lines.length-1)*inf.lh; const maxW=Math.max(...inf.lines.map(l=>l.length*inf.fs*0.64));
  const r0={x0:inf.x-maxW/2-3,x1:inf.x+maxW/2+3,y0:inf.y-totalH/2-inf.fs*0.6,y1:inf.y+totalH/2+inf.fs*0.6};
  if (placed.some(p=>overlaps(r0,p))) continue; placed.push(r0);
  let tyy = inf.y-totalH/2;
  for (let i=0;i<inf.lines.length;i++) {
    out.push(`<text x="${inf.x.toFixed(1)}" y="${(tyy+i*inf.lh+inf.fs*0.34).toFixed(1)}" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="${inf.fs.toFixed(1)}" letter-spacing="${(inf.fs*0.05).toFixed(1)}" fill="rgba(255,247,224,0.94)" stroke="rgba(32,24,13,0.78)" stroke-width="${Math.max(2.6,inf.fs*0.27).toFixed(1)}" paint-order="stroke" stroke-linejoin="round">${inf.lines[i]}</text>`);
  }
}
/* cities */
const dots = [];
for (const c of W.CITIES) {
  const x = c.lon*k+tx, y = projY(c.lat)*k+ty;
  if (x < -14 || x > WIDTH+14 || y < -14 || y > HEIGHT+14) continue;
  dots.push({c,x,y});
}
for (const d of dots) {
  if ((d.c.pri||2) > 2) continue;
  if (d.c.capital) {
    out.push(`<g transform="translate(${d.x.toFixed(1)},${d.y.toFixed(1)}) scale(0.9)"><path d="M-7.4 6.2L-7.4 -3.2L-5.8 -3.2L-5.8 -5.8L-3.6 -5.8L-3.6 -3.2L-1.9 -3.2L-1.9 -8.6L1.9 -8.6L1.9 -3.2L3.6 -3.2L3.6 -5.8L5.8 -5.8L5.8 -3.2L7.4 -3.2L7.4 6.2Z" fill="#143c45" stroke="rgba(255,244,212,0.94)" stroke-width="1.55" stroke-linejoin="round"/><path d="M-2 6.2L-2 1.7Q0 -1.2 2 1.7L2 6.2Z" fill="#f8d27c"/></g>`);
  } else {
    out.push(`<circle cx="${d.x.toFixed(1)}" cy="${d.y.toFixed(1)}" r="2.5" fill="#fff3d6" stroke="rgba(34,24,12,0.92)" stroke-width="1.2"/>`);
  }
}
dots.sort((a,b)=>{const da=(a.c.pri||2)*2+(a.c.capital?0:1), db=(b.c.pri||2)*2+(b.c.capital?0:1); return da-db;});
function putLabel(d) {
  if ((d.c.pri||2) > 2) return;
  const isCap = !!d.c.capital; const fs = isCap ? 12.5 : 11.2;
  const text = d.c.name.replace(/\s*\(.*$/, '').replace(/&/g, '&amp;');
  const w = text.length * fs * 0.55 + 6;
  const gap = isCap ? 10 : 8;
  const cands = [{x:d.x+gap,y:d.y,anchor:'start',r:{x0:d.x+gap,x1:d.x+gap+w,y0:d.y-9,y1:d.y+9}},{x:d.x-gap,y:d.y,anchor:'end',r:{x0:d.x-gap-w,x1:d.x-gap,y0:d.y-9,y1:d.y+9}},{x:d.x,y:d.y-gap-4,anchor:'middle',r:{x0:d.x-w/2,x1:d.x+w/2,y0:d.y-gap-13,y1:d.y-gap+4}},{x:d.x,y:d.y+gap+5,anchor:'middle',r:{x0:d.x-w/2,x1:d.x+w/2,y0:d.y+gap-4,y1:d.y+gap+13}}];
  for (const cd of cands) {
    if (placed.some(p=>overlaps(cd.r,p))) continue; placed.push(cd.r);
    out.push(`<text x="${cd.x.toFixed(1)}" y="${(cd.y+fs*0.34).toFixed(1)}" text-anchor="${cd.anchor}" font-family="system-ui,Roboto,sans-serif" font-weight="${isCap?700:600}" font-size="${fs}" fill="${isCap?'#fff4da':'#f8eed8'}" stroke="rgba(30,22,12,0.90)" stroke-width="3.3" paint-order="stroke" stroke-linejoin="round">${text}</text>`);
    return;
  }
}
for (const d of dots) if (d.c.capital) putLabel(d);
for (const d of dots) if (!d.c.capital) putLabel(d);
out.push('</g></svg>');
const f = path.join(__dirname, 'preview', 'pv_style_' + which + '.svg');
fs.writeFileSync(f, out.join('\n'));
console.log('Yozildi:', f, WIDTH + 'x' + HEIGHT, 'k=' + k.toFixed(2));
