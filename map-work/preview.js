/* Preview SVG generator */
const fs = require('fs');
const vm = require('vm');
const OUT = (__dirname + '/out/');
const PROJ = (__dirname + '/../');
const sb = { window: {} };
vm.runInNewContext(fs.readFileSync(PROJ + 'www/js/data.js', 'utf8'), sb);
const W = sb.window;
const RAD = Math.PI / 180;
const projY = lat => -Math.log(Math.tan(Math.PI / 4 + lat * RAD / 2)) / RAD;
const statePolys = JSON.parse(fs.readFileSync(OUT + 'state_polys.json', 'utf8'));
const land = JSON.parse(fs.readFileSync(OUT + 'land.json', 'utf8'));
const lakes = JSON.parse(fs.readFileSync(OUT + 'lakes.json', 'utf8'));
const rivers = JSON.parse(fs.readFileSync(OUT + 'rivers.json', 'utf8'));

const X_MIN = -14, X_MAX = 128.5, TOP_Y = projY(66.5), BOTTOM_Y = projY(5);
const WORLD_W = X_MAX - X_MIN, WORLD_H = BOTTOM_Y - TOP_Y;

const regions = {
  all: [-14, 5, 128.5, 66.5],
  yevropa: [-12, 34, 44, 62],
  sharq: [24, 12, 62, 48],
  markaziy: [44, 33, 92, 56],
  janubiy: [60, 5, 100, 36],
  sharqiy: [92, 17, 130, 55],
  afrika: [-14, 5, 42, 34],
  balkan: [8, 34, 32, 50],
  italiya: [5, 35, 22, 48],
  kichik: [24, 34, 48, 44],
  ganzhou: [90, 36, 104, 45],
  balkan: [8, 34, 32, 50],
  italy: [4, 35, 22, 48],
  kartid: [54, 28, 72, 40],
  qrim: [30, 42, 41, 48],
  kale: [0, 49, 5, 52.5],
  hijoz: [33, 17, 47, 33]
};
const which = process.argv[2] || 'all';
const r = regions[which];
const WIDTH = Number(process.argv[3] || 1600);
const sx0 = r[0], sx1 = r[2], sy0 = projY(r[3]), sy1 = projY(r[1]);
const k = Math.min((WIDTH - 20) / (sx1 - sx0), (WIDTH - 20) * (WORLD_H / WORLD_W) / (sy1 - sy0));
const HEIGHT = Math.round((sy1 - sy0) * k + 20);
const tx = (WIDTH - (sx1 - sx0) * k) / 2 - sx0 * k;
const ty = (HEIGHT - (sy1 - sy0) * k) / 2 - sy0 * k;
const px = x => ((x * k + tx)).toFixed(1);
const py = y => ((projY(y) * k + ty)).toFixed(1);

function pathRings(rings) {
  let d = '';
  for (const ring of rings) {
    for (let i = 0; i < ring.length; i++) d += (i ? 'L' : 'M') + px(ring[i][0]) + ' ' + py(ring[i][1]);
    d += 'Z';
  }
  return d;
}
const out = [];
out.push('<svg xmlns="http://www.w3.org/2000/svg" width="' + WIDTH + '" height="' + HEIGHT + '" viewBox="0 0 ' + WIDTH + ' ' + HEIGHT + '">');
out.push('<rect width="100%" height="100%" fill="#0a2038"/>');
out.push('<path d="' + pathRings(land) + '" fill="#22374f" fill-rule="nonzero" stroke="#6a94bd" stroke-opacity="0.55" stroke-width="' + (0.9 / Math.min(1, k / 11)) + '" stroke-linejoin="round"/>');
for (const st of W.STATES) {
  const rings = statePolys[st.id] || [];
  if (!rings.length) continue;
  out.push('<path d="' + pathRings(rings) + '" fill="' + st.color + '" fill-opacity="0.42" fill-rule="nonzero" stroke="' + st.color + '" stroke-opacity="0.95" stroke-width="' + (1.2 / Math.min(1, k / 11)) + '" stroke-linejoin="round"/>');
}
for (const [name, ring] of lakes) {
  out.push('<path d="' + pathRings([ring]) + '" fill="#0a2038" stroke="#6a94bd" stroke-opacity="0.6" stroke-width="' + (0.55 / Math.min(1, k / 11)) + '"/>');
}
for (const [rank, line] of rivers) {
  let d = '';
  for (let i = 0; i < line.length; i++) d += (i ? 'L' : 'M') + px(line[i][0]) + ' ' + py(line[i][1]);
  const w = rank <= 3 ? 1.5 : rank <= 5 ? 1.0 : 0.7;
  out.push('<path d="' + d + '" fill="none" stroke="#5b9bd6" stroke-opacity="0.62" stroke-width="' + (w / Math.min(1, k / 11)) + '" stroke-linejoin="round" stroke-linecap="round"/>');
}
/* cities */
for (const c of W.CITIES) {
  const x = (c.lon * k + tx), y = (projY(c.lat) * k + ty);
  if (x < -10 || x > WIDTH + 10 || y < -10 || y > HEIGHT + 10) continue;
  out.push('<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + (c.capital ? 3.4 : 2.2) + '" fill="' + (c.capital ? '#f4cf6f' : '#f3ead6') + '" stroke="#08111d" stroke-width="1"/>');
  if (k > 10) out.push('<text x="' + (x + 6).toFixed(1) + '" y="' + (y + 3.5).toFixed(1) + '" font-family="sans-serif" font-size="' + (c.capital ? 11 : 9.5) + '" font-weight="' + (c.capital ? 700 : 400) + '" fill="' + (c.capital ? '#ffe6a6' : '#dfe8f2') + '" stroke="#06101d" stroke-width="2.4" paint-order="stroke">' + c.name.replace(/&/g, '&amp;') + '</text>');
}
out.push('</svg>');
const f = (__dirname + '/preview/pv_' + which + '.svg');
fs.writeFileSync(f, out.join('\n'));
console.log(f, WIDTH + 'x' + HEIGHT, 'k=' + k.toFixed(2));
