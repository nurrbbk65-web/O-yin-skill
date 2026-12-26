const fs = require('fs');
const src = fs.readFileSync(__dirname + '/spec.js', 'utf8');
const a1 = JSON.parse(fs.readFileSync((__dirname + '/mapdata/slim_a1.json'), 'utf8')).features;
const allNames = {};
for (const f of a1) { const p = f.properties; if (!allNames[p.name]) allNames[p.name] = new Set(); allNames[p.name].add(p.admin); }
const re = /const (\w+) = S\(\[([\s\S]*?)\]\);/g;
let m;
while ((m = re.exec(src))) {
  const name = m[1];
  const items = [...m[2].matchAll(/'((?:[^'\\]|\\.)*)'/g)].map(x => x[1].replace(/\\'/g, "'"));
  const missing = items.filter(x => !allNames[x]);
  console.log(name, items.length, missing.length ? 'MISSING: ' + JSON.stringify(missing) : 'ok');
  const dup = items.filter((x, i) => items.indexOf(x) !== i);
  if (dup.length) console.log('   dup:', JSON.stringify(dup));
}
