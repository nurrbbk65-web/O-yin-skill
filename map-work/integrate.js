/* Yangi xarita ma'lumotlarini loyihaga yozish */
const fs = require('fs');
const vm = require('vm');
const OUT = (__dirname + '/out/');
const PROJ = (__dirname + '/../');

const statePolys = JSON.parse(fs.readFileSync(OUT + 'state_polys.json', 'utf8'));
const land = JSON.parse(fs.readFileSync(OUT + 'land.json', 'utf8'));
const lakes = JSON.parse(fs.readFileSync(OUT + 'lakes.json', 'utf8'));
const rivers = JSON.parse(fs.readFileSync(OUT + 'rivers.json', 'utf8'));

const sb = { window: {} };
vm.runInNewContext(fs.readFileSync(PROJ + 'www/js/data.js', 'utf8'), sb);
const W = sb.window;

for (const st of W.STATES) {
  const polys = statePolys[st.id];
  if (!polys || !polys.length) throw new Error('polys yo\'q: ' + st.id);
  st.polys = polys;
}
for (const ic of W.CITIES) { if (ic.id === 'gdansk') ic.state = 'teutonic'; }
W.APP_INFO.version = '1.2.0';
const src = W.SOURCES[W.SOURCES.length - 1];
if (/Natural Earth/.test(src.name)) {
  src.name = 'Natural Earth 10m/50m (land, admin-1, lakes, rivers)';
  src.note = 'Xarita uchun yuqori aniqlikdagi quruqlik konturlari, tarixiy davlat chegaralari, ko‘llar va daryolar (jamoat mulki).';
}

function fmt(v, ind, compact) {
  if (v === null) return 'null';
  if (Array.isArray(v)) {
    if (compact) return '[' + v.map(x => fmt(x, '', true)).join(',') + ']';
    if (!v.length) return '[]';
    return '[\n' + v.map(x => ind + '  ' + fmt(x, ind + '  ', false)).join(',\n') + '\n' + ind + ']';
  }
  if (typeof v === 'object') {
    const keys = Object.keys(v);
    return '{\n' + keys.map(k => ind + '  ' + JSON.stringify(k) + ': ' + fmt(v[k], ind + '  ', k === 'polys')).join(',\n') + '\n' + ind + '}';
  }
  if (typeof v === 'string') return JSON.stringify(v);
  return String(v);
}

let out = '/* 1360 — Tarix xaritasi: davlatlar, hukmdorlar, shaharlar va voqealar ma\'lumotlari */\n(function () {\n  \'use strict\';\n\n';
for (const k of ['APP_INFO', 'REGIONS', 'REGION_NAMES', 'STATES', 'CITIES', 'EVENTS', 'SOURCES']) {
  out += '  window.' + k + ' = ' + fmt(W[k], '  ', false) + ';\n\n';
}
out += '})();\n';
fs.writeFileSync(PROJ + 'www/js/data.js', out);

fs.writeFileSync(PROJ + 'www/js/land.js', '/* Quruqlik konturlari: Natural Earth 10m */\nwindow.LAND = ' + JSON.stringify(land) + ';\n');
fs.writeFileSync(PROJ + 'www/js/lakes.js', '/* Ko\'llar: Natural Earth 10m */\nwindow.LAKES = ' + JSON.stringify(lakes) + ';\n');
fs.writeFileSync(PROJ + 'www/js/rivers.js', '/* Daryolar: Natural Earth 10m */\nwindow.RIVERS = ' + JSON.stringify(rivers) + ';\n');
console.log('Yozildi. data.js', fs.statSync(PROJ + 'www/js/data.js').size, 'land.js', fs.statSync(PROJ + 'www/js/land.js').size, 'lakes.js', fs.statSync(PROJ + 'www/js/lakes.js').size, 'rivers.js', fs.statSync(PROJ + 'www/js/rivers.js').size);
