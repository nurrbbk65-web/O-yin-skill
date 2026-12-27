/* 1360 xarita uchun relyef fonini tayyorlash.
 * Manba: Natural Earth 50m grayscale shaded relief with water (jamoat mulki).
 * mapdata/GRAY_50M_SR_W.tif -> www/img/terrain.jpg (Merkator, ilova chegaralari bilan aynan mos).
 *
 * Ishlatish:
 *   node --max-old-space-size=3000 terrain.js
 */
const fs = require('fs');
const path = require('path');
const UTIF = require('utif');
const jpeg = require('jpeg-js');

const RAD = Math.PI / 180;
const projY = lat => -Math.log(Math.tan(Math.PI / 4 + lat * RAD / 2)) / RAD;
const invProjY = wy => (2 * Math.atan(Math.exp(-wy * RAD)) - Math.PI / 2) / RAD;

/* Ilovadagi dunyo chegaralari bilan aynan bir xil */
const X_MIN = -14, X_MAX = 128.5;
const TOP_Y = projY(66.5), BOTTOM_Y = projY(5);
const WORLD_W = X_MAX - X_MIN, WORLD_H = BOTTOM_Y - TOP_Y;

const W = Number(process.env.TW || 3000);
const H = Math.round(W * WORLD_H / WORLD_W);
const SS = 2; /* quruqlik niqobi uchun supersampling */

const OUT = path.join(__dirname, '..', 'www', 'img', 'terrain.jpg');
const PREVIEW = path.join(__dirname, 'preview', 'pv_terrain.jpg');

function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
function lerp(a, b, t) { return a + (b - a) * t; }
function smooth(e0, e1, x) { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); }
function mix3(a, b, t) { return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)]; }
function hex(s) { return [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)]; }

/* ---------- 1. Quruqlik niqobi (land.json halqalaridan) ---------- */
function ringArea(ring) {
  let a = 0;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    a += ring[j][0] * ring[i][1] - ring[i][0] * ring[j][1];
  }
  return a / 2;
}

function buildLandMask() {
  const land = JSON.parse(fs.readFileSync(path.join(__dirname, 'out', 'land.json'), 'utf8'));
  const lakes = JSON.parse(fs.readFileSync(path.join(__dirname, 'out', 'lakes.json'), 'utf8'));
  const mw = W * SS, mh = H * SS;
  const hi = new Uint8Array(mw * mh);
  const cover = 1 / WORLD_W * mw, coverY = 1 / WORLD_H * mh;

  function paintRing(ring, value) {
    if (!ring || ring.length < 3) return;
    const pts = ring.map(p => [(p[0] - X_MIN) * cover, (projY(p[1]) - TOP_Y) * coverY]);
    let y0 = Infinity, y1 = -Infinity;
    for (const p of pts) { if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
    const ya = Math.max(0, Math.floor(y0)), yb = Math.min(mh - 1, Math.ceil(y1));
    const xs = [];
    for (let y = ya; y <= yb; y++) {
      const yc = y + 0.5;
      xs.length = 0;
      for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
        const a = pts[j], b = pts[i];
        if ((a[1] > yc) !== (b[1] > yc)) {
          xs.push(a[0] + (b[0] - a[0]) * (yc - a[1]) / (b[1] - a[1]));
        }
      }
      if (xs.length < 2) continue;
      xs.sort((u, v) => u - v);
      for (let k = 0; k + 1 < xs.length; k += 2) {
        let xa = Math.max(0, Math.ceil(xs[k] - 0.5));
        let xb = Math.min(mw - 1, Math.floor(xs[k + 1] - 0.5));
        const row = y * mw;
        for (let x = xa; x <= xb; x++) hi[row + x] = value;
      }
    }
  }

  /* Tashqi halqalar — quruqlik; manfiy maydonli halqalar — teshiklar (Kaspiy kabi). */
  const holes = [];
  for (const ring of land) {
    if (!ring || ring.length < 3) continue;
    if (ringArea(ring) < 0) holes.push(ring);
    else paintRing(ring, 1);
  }
  for (const ring of holes) paintRing(ring, 0);
  /* Ko‘llar ham suv bo‘lishi kerak (Aral, Baykal va h.k.). */
  for (const lk of lakes) {
    const ring = lk && lk[1];
    if (ring && ring.length >= 3) paintRing(ring, 0);
  }

  /* 2x2 dan 1x ga: yumshoq qirrali niqob */
  const mask = new Float32Array(W * H);
  for (let y = 0; y < H; y++) {
    const r0 = (y * SS) * mw, r1 = (y * SS + 1) * mw;
    for (let x = 0; x < W; x++) {
      const x0 = x * SS;
      mask[y * W + x] = (hi[r0 + x0] + hi[r0 + x0 + 1] + hi[r1 + x0] + hi[r1 + x0 + 1]) * 0.25;
    }
  }
  return mask;
}

/* Ikki bosqichli box blur (qirg‘oq sayozligi uchun) */
function boxBlur(src, w, h, r) {
  const tmp = new Float32Array(w * h);
  const dst = new Float32Array(w * h);
  const win = 2 * r + 1;
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let sum = 0;
    for (let x = -r; x <= r; x++) sum += src[row + clamp(x, 0, w - 1)];
    for (let x = 0; x < w; x++) {
      tmp[row + x] = sum / win;
      sum += src[row + clamp(x + r + 1, 0, w - 1)] - src[row + clamp(x - r, 0, w - 1)];
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0;
    for (let y = -r; y <= r; y++) sum += tmp[clamp(y, 0, h - 1) * w + x];
    for (let y = 0; y < h; y++) {
      dst[y * w + x] = sum / win;
      sum += tmp[clamp(y + r + 1, 0, h - 1) * w + x] - tmp[clamp(y - r, 0, h - 1) * w + x];
    }
  }
  return dst;
}

/* ---------- 2. Relyef manbasini o‘qish ---------- */
function loadRelief() {
  const b = fs.readFileSync(path.join(__dirname, 'mapdata', 'GRAY_50M_SR_W.tif'));
  const ab = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  const ifds = UTIF.decode(ab);
  UTIF.decodeImage(ab, ifds[0]);
  const d = ifds[0];
  console.log('Manba relyef:', d.width + 'x' + d.height, 'grayscale');
  return { w: d.width, h: d.height, data: d.data };
}

/* ---------- 3. Tabiiy zonalar va balandlik ranglari ---------- */
const C = {
  deepSea: hex('#123f5e'),
  midSea: hex('#1e5b7e'),
  shelf: hex('#56a4b7'),
  steppe: hex('#a7a56c'),
  meadow: hex('#8fa569'),
  taiga: hex('#6f8b62'),
  tundra: hex('#94a084'),
  desert: hex('#d7bd89'),
  sand: hex('#dcc590'),
  dryOlive: hex('#b8ab78'),
  india: hex('#9aab68'),
  china: hex('#84a36b'),
  rock: hex('#b3a288'),
  snow: hex('#e9e6da')
};

function landColor(lon, lat, g) {
  /* Asosiy biom rangi */
  let col = C.steppe.slice();
  const north = smooth(48, 59, lat);
  col = mix3(col, C.taiga, north);
  col = mix3(col, C.tundra, smooth(61, 67, lat) * 0.55);
  /* Yevropa — yashilroq */
  const europe = (1 - smooth(42, 58, lon)) * smooth(38, 47, lat);
  col = mix3(col, C.meadow, europe * 0.75);
  /* O‘rta yer dengizi qirg‘oqlari — quruq zaytun */
  const medit = (1 - smooth(34, 43, lat)) * smooth(28, 38, lat) * (1 - smooth(34, 46, lon));
  col = mix3(col, C.dryOlive, medit * 0.65);
  /* Sahro va Arabiston */
  const sahara = (1 - smooth(28, 35, lat)) * smooth(13, 19, lat) * (1 - smooth(28, 40, lon));
  const arabia = (1 - smooth(27, 34, lat)) * smooth(13, 19, lat) * smooth(34, 40, lon) * (1 - smooth(56, 62, lon));
  const iran = (1 - smooth(29, 36, lat)) * smooth(22, 28, lat) * smooth(46, 53, lon) * (1 - smooth(63, 71, lon));
  col = mix3(col, C.desert, clamp(sahara + arabia, 0, 1) * 0.92);
  col = mix3(col, C.dryOlive, iran * 0.55);
  /* Markaziy Osiyo dasht va qumloqlari */
  const kyzyl = (1 - smooth(41, 46, lat)) * smooth(34, 39, lat) * smooth(50, 57, lon) * (1 - smooth(68, 77, lon));
  const takla = (1 - smooth(41, 46, lat)) * smooth(34, 39, lat) * smooth(74, 82, lon) * (1 - smooth(106, 116, lon));
  col = mix3(col, C.sand, clamp(kyzyl * 0.55 + takla * 0.66, 0, 1));
  /* Hindiston va Janubi-Sharqiy Osiyo */
  const india = smooth(67, 74, lon) * (1 - smooth(88, 97, lon)) * (1 - smooth(26, 33, lat)) * smooth(6, 12, lat);
  col = mix3(col, C.india, india * 0.78);
  const thar = (1 - smooth(27, 32, lat)) * smooth(23, 27, lat) * smooth(67, 71, lon) * (1 - smooth(77, 82, lon));
  col = mix3(col, C.sand, thar * 0.5);
  const china = smooth(96, 108, lon) * (1 - smooth(29, 35, lat)) * smooth(16, 23, lat);
  col = mix3(col, C.china, china * 0.75);

  /* Relyef yorug‘ligi: g qiymati balandlik + qiyalik soyasini beradi */
  const rough = clamp((g - 128) / 112, 0, 1);
  const high = smooth(178, 224, g);
  col = mix3(col, C.rock, high * 0.82);
  col = mix3(col, C.snow, smooth(222, 244, g));
  const shade = clamp(0.55 + rough * 0.78, 0.5, 1.34);
  /* Soyada sal sovuqroq, yorug‘likda sal iliqroq */
  const warm = (rough - 0.45) * 10;
  return [
    clamp(col[0] * shade + warm, 0, 255),
    clamp(col[1] * shade + warm * 0.55, 0, 255),
    clamp(col[2] * shade - warm * 0.35, 0, 255)
  ];
}

/* ---------- 4. Yakuniy rasm ---------- */
function main() {
  const t0 = Date.now();
  const landMask = buildLandMask();
  console.log('Quruqlik niqobi tayyor:', (Date.now() - t0) + ' ms');
  const softMask = boxBlur(landMask, W, H, 2);      /* qirralarni yumshatish */
  const shelfMask = boxBlur(landMask, W, H, 14);    /* qirg‘oq sayozligi */
  console.log('Niqob yumshatildi:', (Date.now() - t0) + ' ms');

  const rel = loadRelief();
  const srcW = rel.w, srcH = rel.h, src = rel.data;
  const srcX = new Float32Array(W);
  for (let x = 0; x < W; x++) {
    const lon = X_MIN + (x + 0.5) / W * WORLD_W;
    srcX[x] = clamp((lon + 180) / 360 * srcW - 0.5, 0, srcW - 1);
  }
  const srcY = new Float32Array(H);
  const latRow = new Float32Array(H);
  for (let y = 0; y < H; y++) {
    const wy = TOP_Y + (y + 0.5) / H * WORLD_H;
    const lat = invProjY(wy);
    latRow[y] = lat;
    srcY[y] = clamp((90 - lat) / 180 * srcH - 0.5, 0, srcH - 1);
  }

  const rgba = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) {
    const fy = srcY[y], y0 = Math.floor(fy), y1 = Math.min(srcH - 1, y0 + 1), ty = fy - y0;
    const lat = latRow[y];
    const row0 = y0 * srcW, row1 = y1 * srcW;
    for (let x = 0; x < W; x++) {
      const fx = srcX[x], x0 = Math.floor(fx);
      const x1 = Math.min(srcW - 1, x0 + 1), tx = fx - x0;
      const g = (src[row0 + x0] * (1 - tx) + src[row0 + x1] * tx) * (1 - ty) +
                (src[row1 + x0] * (1 - tx) + src[row1 + x1] * tx) * ty;
      const i = y * W + x;
      const m = softMask[i];
      const lon = X_MIN + (x + 0.5) / W * WORLD_W;

      /* Okean: chuqurlikdan sayozlikka gradient + qirg‘oq turkuzi */
      const seaGrad = clamp((y / H), 0, 1);
      let oc = mix3(C.midSea, C.deepSea, smooth(0.15, 0.95, seaGrad));
      const shelf = smooth(0.035, 0.34, shelfMask[i]);
      oc = mix3(oc, C.shelf, shelf * 0.72);
      /* mayda to‘lqin teksturasi */
      const wn = Math.sin(x * 0.115 + y * 0.071) * Math.sin(x * 0.037 - y * 0.093);
      const wmod = 1 + wn * 0.018;
      oc = [oc[0] * wmod, oc[1] * wmod, oc[2] * wmod];

      let r, gg, b;
      if (m >= 0.999) {
        const lc = landColor(lon, lat, g);
        r = lc[0]; gg = lc[1]; b = lc[2];
      } else if (m <= 0.001) {
        r = oc[0]; gg = oc[1]; b = oc[2];
      } else {
        const lc = landColor(lon, lat, g);
        r = oc[0] * (1 - m) + lc[0] * m;
        gg = oc[1] * (1 - m) + lc[1] * m;
        b = oc[2] * (1 - m) + lc[2] * m;
      }
      const o = i * 4;
      rgba[o] = clamp(r, 0, 255) | 0;
      rgba[o + 1] = clamp(gg, 0, 255) | 0;
      rgba[o + 2] = clamp(b, 0, 255) | 0;
      rgba[o + 3] = 255;
    }
  }

  const jpg = jpeg.encode({ data: rgba, width: W, height: H }, 82);
  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  fs.mkdirSync(path.dirname(PREVIEW), { recursive: true });
  fs.writeFileSync(OUT, jpg.data);
  fs.writeFileSync(PREVIEW, jpg.data);
  console.log('Yozildi:', path.relative(process.cwd(), OUT), W + 'x' + H, (jpg.data.length / 1024).toFixed(0) + ' KB', ((Date.now() - t0) / 1000).toFixed(1) + ' s');
}

main();
