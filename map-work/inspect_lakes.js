const fs = require('fs');
const dir = (__dirname + '/mapdata/');
const B = [-17, 1, 133, 70.5];
function inB(bb) { return bb[2] >= B[0] && bb[0] <= B[2] && bb[3] >= B[1] && bb[1] <= B[3]; }
function bbOf(g) { let x0=999,y0=999,x1=-999,y1=-999; (function w(c){ if(typeof c[0]==='number'){ if(c[0]<x0)x0=c[0]; if(c[0]>x1)x1=c[0]; if(c[1]<y0)y0=c[1]; if(c[1]>y1)y1=c[1]; } else c.forEach(w); })(g.coordinates); return [x0,y0,x1,y1]; }
const lakes = JSON.parse(fs.readFileSync(dir + 'ne_10m_lakes.geojson', 'utf8')).features;
let out = [];
for (const f of lakes) {
  const bb = bbOf(f.geometry);
  if (!inB(bb)) continue;
  const p = f.properties;
  out.push({ n: p.name || p.name_alt || '', sr: p.scalerank, bb: bb.map(x => Math.round(x)) });
}
out.sort((a, b) => a.n.localeCompare(b.n));
console.log('lakes in bbox', out.length, 'keys', Object.keys(lakes[0].properties).join(','));
const grouped = {};
for (const o of out) { const k = o.n || '(unnamed)'; (grouped[k] = grouped[k] || []).push(o.sr); }
for (const k of Object.keys(grouped).sort()) console.log(k, 'x' + grouped[k].length, 'sr' + JSON.stringify(grouped[k].sort()));
