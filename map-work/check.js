const fs = require('fs');
const dir = (__dirname + '/mapdata/');
const a1 = JSON.parse(fs.readFileSync(dir + 'slim_a1.json', 'utf8')).features;
const { assign } = require('./spec.js');
const by = {}, cnt = {}, sample = {};
for (const f of a1) {
  const p = f.properties;
  const k = p.admin + '|' + p.name;
  if (!(k in by)) { by[k] = assign(p.admin, p.name); sample[k] = f.geometry.type; }
  const st = by[k] || '(none)';
  cnt[st] = (cnt[st] || 0) + 1;
}
const names = Object.keys(cnt).sort();
console.log('STATES:', names.length);
for (const n of names) console.log(' ', n, cnt[n]);
if (process.argv[2] === 'all') {
  for (const k of Object.keys(by).sort()) console.log(by[k] || '-', k, sample[k]);
}
if (process.argv[2] === 'state') {
  const t = process.argv[3];
  for (const k of Object.keys(by).sort()) if (by[k] === t) console.log(' ', k);
}
