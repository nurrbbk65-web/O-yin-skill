const fs = require('fs');
const dir = (__dirname + '/mapdata/');
function load(f) { return JSON.parse(fs.readFileSync(dir + f, 'utf8')); }
function bboxOf(geom) {
  let x0 = 999, y0 = 999, x1 = -999, y1 = -999;
  function walk(c) {
    if (typeof c[0] === 'number') {
      if (c[0] < x0) x0 = c[0]; if (c[0] > x1) x1 = c[0];
      if (c[1] < y0) y0 = c[1]; if (c[1] > y1) y1 = c[1];
    } else c.forEach(walk);
  }
  walk(geom.coordinates);
  return [x0, y0, x1, y1];
}
const mode = process.argv[2];
if (mode === 'a0') {
  const a0 = load('admin0.geojson');
  const out = { type: 'FeatureCollection', features: [] };
  for (const f of a0.features) {
    const p = f.properties;
    const n = p.ADMIN || p.NAME;
    const bb = bboxOf(f.geometry);
    if (bb[2] < -25 || bb[0] > 145 || bb[3] < 0 || bb[1] > 75) continue;
    out.features.push({ type: 'Feature', properties: { admin: n, iso: p.ISO_A3, name: p.NAME }, geometry: f.geometry });
  }
  fs.writeFileSync(dir + 'slim_a0.json', JSON.stringify(out));
  console.log('a0', out.features.length);
} else if (mode === 'a1') {
  const a1 = load('admin1.geojson');
  const out = { type: 'FeatureCollection', features: [] };
  for (const f of a1.features) {
    const p = f.properties;
    const bb = bboxOf(f.geometry);
    if (bb[2] < -25 || bb[0] > 145 || bb[3] < 0 || bb[1] > 75) continue;
    out.features.push({ type: 'Feature', properties: { admin: p.admin, name: p.name, type: p.type_en }, geometry: f.geometry });
  }
  fs.writeFileSync(dir + 'slim_a1.json', JSON.stringify(out));
  console.log('a1', out.features.length);
} else if (mode === 'names') {
  const a1 = load('slim_a1.json');
  const by = {};
  for (const f of a1.features) { const p = f.properties; (by[p.admin] = by[p.admin] || []).push(p.name); }
  let out = '';
  for (const c of Object.keys(by).sort()) out += '### ' + c + ' (' + by[c].length + '): ' + by[c].join(', ') + '\n';
  fs.writeFileSync(dir + 'admin1_names.txt', out);
  console.log('names', out.length, Object.keys(by).length);
}
