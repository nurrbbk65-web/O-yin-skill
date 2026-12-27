/* 1360 — Tarix xaritasi: ilova mantig‘i */
(function () {
  'use strict';

  var $ = function (sel) { return document.querySelector(sel); };
  var $$ = function (sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); };

  var STATES = window.STATES || [];
  var CITIES = window.CITIES || [];
  var EVENTS = window.EVENTS || [];
  var SOURCES = window.SOURCES || [];
  var REGIONS = window.REGIONS || [];
  var REGION_NAMES = window.REGION_NAMES || {};
  var INFO = window.APP_INFO || { version: '1.0.0' };
  var getFlagSvg = window.getFlagSvg || function () { return ''; };
  var getHeroSvg = window.getHeroSvg || function () { return ''; };
  var HEROES = window.HEROES || [];
  var HERO_BY_ID = window.HERO_BY_ID || {};
  var getRulerSvg = window.getRulerSvg || function () { return ''; };
  var RULERS = window.RULERS || [];
  var RULER_BY_STATE = window.RULER_BY_STATE || {};
  var RULER_BY_ID = window.RULER_BY_ID || {};

  var stateById = {};
  var cityById = {};
  STATES.forEach(function (s) { stateById[s.id] = s; });
  CITIES.forEach(function (c) { cityById[c.id] = c; });

  /* ---------- Yordamchi funksiyalar ---------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[‘’'`ʻʼ]/g, '').replace(/\s+/g, ' ').trim();
  }
  function hexToRgb(h) {
    h = String(h || '#888888').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
  }
  function hexA(hex, a) {
    var c = hexToRgb(hex);
    return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')';
  }
  function shortName(name) { return String(name || '').replace(/\s*\(.*$/, ''); }
  function rowHtml(label, value) {
    return '<div class="row"><div class="row-label">' + esc(label) + '</div><div class="row-val">' + value + '</div></div>';
  }
  function cityRuler(c) {
    var st = stateById[c.state] || {};
    return c.ruler || st.ruler || '';
  }
  function cityYears(c) {
    var st = stateById[c.state] || {};
    return c.years || st.years || '';
  }

  /* ---------- Proyeksiya (Merkator) ---------- */
  var RAD = Math.PI / 180;
  function projY(lat) {
    return -Math.log(Math.tan(Math.PI / 4 + lat * RAD / 2)) / RAD;
  }

  function ringAreaLL(r) {
    var a = 0;
    for (var i = 0, j = r.length - 1; i < r.length; j = i++) a += r[j][0] * r[i][1] - r[i][0] * r[j][1];
    return a / 2;
  }
  function pointInRingsLL(rings, x, y) {
    var inside = false;
    for (var ri = 0; ri < rings.length; ri++) {
      var ring = rings[ri];
      for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        var xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
        if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) inside = !inside;
      }
    }
    return inside;
  }
  function ringCentroid(r) {
    var a = 0, cx = 0, cy = 0;
    for (var i = 0, j = r.length - 1; i < r.length; j = i++) {
      var f = r[j][0] * r[i][1] - r[i][0] * r[j][1];
      a += f; cx += (r[j][0] + r[i][0]) * f; cy += (r[j][1] + r[i][1]) * f;
    }
    if (!a) return null;
    return [cx / (3 * a), cy / (3 * a)];
  }
  /* Davlat nomi uchun eng katta tashqi halqa ichidagi ishonchli nuqta */
  function poleLabel(polys) {
    var rings = polys || [];
    var best = null, bestA = 0;
    for (var i = 0; i < rings.length; i++) {
      var a = ringAreaLL(rings[i]);
      if (a > 0 && a > bestA) { bestA = a; best = rings[i]; }
    }
    if (!best) { if (!rings.length) return null; best = rings[0]; }
    var c = ringCentroid(best);
    if (c && pointInRingsLL(rings, c[0], c[1])) return c;
    var y0 = Infinity, y1 = -Infinity;
    for (var k = 0; k < best.length; k++) { if (best[k][1] < y0) y0 = best[k][1]; if (best[k][1] > y1) y1 = best[k][1]; }
    var bx = c ? c[0] : best[0][0], by = c ? c[1] : best[0][1], bLen = -1;
    for (var s = 1; s <= 9; s++) {
      var yy = y0 + (y1 - y0) * s / 10, xs = [];
      for (var q = 0, p = best.length - 1; q < best.length; p = q++) {
        var ya = best[p][1], yb = best[q][1];
        if ((ya > yy) !== (yb > yy)) xs.push(best[p][0] + (best[q][0] - best[p][0]) * (yy - ya) / (yb - ya));
      }
      xs.sort(function (u, v) { return u - v; });
      for (var t = 0; t + 1 < xs.length; t += 2) {
        var len = xs[t + 1] - xs[t], mx = (xs[t] + xs[t + 1]) / 2;
        if (len > bLen && pointInRingsLL(rings, mx, yy)) { bLen = len; bx = mx; by = yy; }
      }
    }
    return [bx, by];
  }

  STATES.forEach(function (s) {
    var rings = (s.polys || []).map(function (ring) {
      return ring.map(function (p) { return [p[0], projY(p[1])]; });
    });
    s._rings = rings;
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (var i = 0; i < rings.length; i++) {
      var ring = rings[i];
      for (var k = 0; k < ring.length; k++) {
        if (ring[k][0] < x0) x0 = ring[k][0];
        if (ring[k][0] > x1) x1 = ring[k][0];
        if (ring[k][1] < y0) y0 = ring[k][1];
        if (ring[k][1] > y1) y1 = ring[k][1];
      }
    }
    s._bbox = (isFinite(x0)) ? { x0: x0, y0: y0, x1: x1, y1: y1 } : null;
    var lp = poleLabel(s.polys);
    s._label = lp ? [lp[0], projY(lp[1])] : [0, 0];
  });

  CITIES.forEach(function (c) {
    c._x = c.lon;
    c._y = projY(c.lat);
  });

  var LAND_WORLD = (window.LAND || []).map(function (ring) {
    return ring.map(function (p) { return [p[0], projY(p[1])]; });
  });
  var LAKES_WORLD = (window.LAKES || []).map(function (l) {
    return { name: l[0], pts: l[1].map(function (p) { return [p[0], projY(p[1])]; }) };
  });
  var RIVERS_WORLD = (window.RIVERS || []).map(function (r) {
    return { rank: r[0], pts: r[1].map(function (p) { return [p[0], projY(p[1])]; }) };
  });

  function drawSpark(ctx, x, y, r) {
    ctx.beginPath();
    ctx.moveTo(x, y - r);
    ctx.quadraticCurveTo(x + r * 0.2, y - r * 0.2, x + r, y);
    ctx.quadraticCurveTo(x + r * 0.2, y + r * 0.2, x, y + r);
    ctx.quadraticCurveTo(x - r * 0.2, y + r * 0.2, x - r, y);
    ctx.quadraticCurveTo(x - r * 0.2, y - r * 0.2, x, y - r);
    ctx.closePath();
  }

  /* =========================================================
     XARITA
     ========================================================= */
  var MapView = (function () {
    var canvas = $('#mapCanvas');
    var wrap = $('#mapWrap');
    var ctx = canvas.getContext('2d');
    var cw = 0, ch = 0, dpr = 1;
    var view = { scale: 1, tx: 0, ty: 0 };
    var fitted = false;
    var selectedCity = null, selectedState = null;
    var anim = null, animRaf = 0;
    var hintHidden = false;

    var X_MIN = -14, X_MAX = 128.5;
    var TOP_Y = projY(66.5), BOTTOM_Y = projY(5);
    var WORLD_W = X_MAX - X_MIN, WORLD_H = BOTTOM_Y - TOP_Y;
    var FONT_SANS = 'system-ui, -apple-system, Roboto, "Noto Sans", sans-serif';
    var FONT_SERIF = 'Georgia, "Times New Roman", serif';
    var reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    function fitAllScale() { return Math.min((cw - 24) / WORLD_W, (ch - 24) / WORLD_H); }
    function minScale() { return fitAllScale() * 0.94; }
    function maxScale() { return fitAllScale() * 18; }
    function clampScale(s) { return Math.max(minScale(), Math.min(maxScale(), s)); }
    function sx(wx) { return wx * view.scale + view.tx; }
    function sy(wy) { return wy * view.scale + view.ty; }

    function clampPan() {
      var m = 56;
      var maxTx = cw - m - X_MIN * view.scale;
      var minTx = m - X_MAX * view.scale;
      var maxTy = ch - m - TOP_Y * view.scale;
      var minTy = m - BOTTOM_Y * view.scale;
      if (maxTx < minTx) view.tx = (maxTx + minTx) / 2;
      else view.tx = Math.min(maxTx, Math.max(minTx, view.tx));
      if (maxTy < minTy) view.ty = (maxTy + minTy) / 2;
      else view.ty = Math.min(maxTy, Math.max(minTy, view.ty));
    }

    function stopAnim() {
      if (animRaf) cancelAnimationFrame(animRaf);
      animRaf = 0; anim = null;
    }

    function animateTo(target, ms) {
      stopAnim();
      target.scale = clampScale(target.scale);
      /* pan chegaralarini hisobga olish */
      var sv = { scale: view.scale, tx: view.tx, ty: view.ty };
      view.scale = target.scale; view.tx = target.tx; view.ty = target.ty;
      clampPan();
      target.tx = view.tx; target.ty = view.ty;
      view.scale = sv.scale; view.tx = sv.tx; view.ty = sv.ty;
      if (reducedMotion || !ms) {
        view.scale = target.scale; view.tx = target.tx; view.ty = target.ty;
        draw();
        return;
      }
      anim = { from: { scale: view.scale, tx: view.tx, ty: view.ty }, to: target, t0: performance.now(), dur: ms };
      animRaf = requestAnimationFrame(stepAnim);
    }

    function stepAnim(now) {
      if (!anim) return;
      var t = Math.min(1, (now - anim.t0) / anim.dur);
      var e = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      view.scale = anim.from.scale + (anim.to.scale - anim.from.scale) * e;
      view.tx = anim.from.tx + (anim.to.tx - anim.from.tx) * e;
      view.ty = anim.from.ty + (anim.to.ty - anim.from.ty) * e;
      draw();
      if (t < 1) animRaf = requestAnimationFrame(stepAnim);
      else { anim = null; animRaf = 0; }
    }

    function regionBounds(region) {
      if (region === 'all') return { x0: X_MIN, y0: TOP_Y, x1: X_MAX, y1: BOTTOM_Y };
      var b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity };
      STATES.forEach(function (s) {
        if (s.region !== region || !s._bbox) return;
        b.x0 = Math.min(b.x0, s._bbox.x0); b.y0 = Math.min(b.y0, s._bbox.y0);
        b.x1 = Math.max(b.x1, s._bbox.x1); b.y1 = Math.max(b.y1, s._bbox.y1);
      });
      if (!isFinite(b.x0)) return regionBounds('all');
      return { x0: b.x0 - 1.2, y0: b.y0 - 1.2, x1: b.x1 + 1.2, y1: b.y1 + 1.2 };
    }

    function targetForBounds(b, pad) {
      pad = (pad == null) ? 14 : pad;
      var w = b.x1 - b.x0, h = b.y1 - b.y0;
      var s = Math.min((cw - pad * 2) / w, (ch - pad * 2) / h);
      s = clampScale(s);
      return { scale: s, tx: (cw - w * s) / 2 - b.x0 * s, ty: (ch - h * s) / 2 - b.y0 * s };
    }

    function fitRegion(region, animate, pad) {
      if (!cw || !ch) return;
      var t = targetForBounds(regionBounds(region), pad == null ? 16 : pad);
      if (animate === false) {
        stopAnim();
        view.scale = t.scale; view.tx = t.tx; view.ty = t.ty;
        clampPan(); draw();
      } else {
        animateTo(t, 460);
      }
    }

    function zoomAt(lx, ly, factor, animate) {
      var ns = clampScale(view.scale * factor);
      var wx = (lx - view.tx) / view.scale, wy = (ly - view.ty) / view.scale;
      var t = { scale: ns, tx: lx - wx * ns, ty: ly - wy * ns };
      if (animate && !reducedMotion) animateTo(t, 230);
      else { stopAnim(); view.scale = ns; view.tx = t.tx; view.ty = t.ty; clampPan(); draw(); }
    }

    function focusState(id) {
      var st = stateById[id];
      if (!st || !st._bbox || !cw) return;
      selectedState = id; selectedCity = null;
      var b = { x0: st._bbox.x0 - 0.3, y0: st._bbox.y0 - 0.3, x1: st._bbox.x1 + 0.3, y1: st._bbox.y1 + 0.3 };
      var pad = Math.min(cw, ch) * 0.16 + 22;
      animateTo(targetForBounds(b, pad), 480);
    }

    function focusCity(id) {
      var c = cityById[id];
      if (!c || !cw) return;
      selectedCity = id; selectedState = c.state;
      var ns = clampScale(Math.max(view.scale, fitAllScale() * 3.6));
      animateTo({ scale: ns, tx: cw / 2 - c._x * ns, ty: ch / 2 - c._y * ns }, 480);
    }

    /* ---------- Chizish ---------- */
    function drawGraticule() {
      ctx.beginPath();
      for (var lon = -10; lon <= 120; lon += 10) {
        ctx.moveTo(sx(lon), sy(TOP_Y));
        ctx.lineTo(sx(lon), sy(BOTTOM_Y));
      }
      for (var lat = 10; lat <= 60; lat += 10) {
        var y = sy(projY(lat));
        ctx.moveTo(sx(X_MIN), y);
        ctx.lineTo(sx(X_MAX), y);
      }
      ctx.strokeStyle = 'rgba(130, 175, 225, 0.055)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    function draw() {
      if (!cw || !ch) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      /* Okean */
      var g = ctx.createLinearGradient(0, 0, 0, ch);
      g.addColorStop(0, '#0b223b');
      g.addColorStop(0.55, '#081b2f');
      g.addColorStop(1, '#06121f');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, cw, ch);

      drawGraticule();

      /* Dunyo koordinatalarida */
      ctx.save();
      ctx.setTransform(dpr * view.scale, 0, 0, dpr * view.scale, dpr * view.tx, dpr * view.ty);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      /* Quruqlik */
      ctx.beginPath();
      for (var li = 0; li < LAND_WORLD.length; li++) {
        var lr = LAND_WORLD[li];
        ctx.moveTo(lr[0][0], lr[0][1]);
        for (var lj = 1; lj < lr.length; lj++) ctx.lineTo(lr[lj][0], lr[lj][1]);
        ctx.closePath();
      }
      ctx.fillStyle = '#22374f';
      ctx.fill();
      ctx.lineWidth = 1.15 / view.scale;
      ctx.strokeStyle = 'rgba(112, 152, 192, 0.55)';
      ctx.stroke();

      /* Davlatlar: avval tanlanmaganlari, oxirida tanlangani */
      var pass, si, st, isSel;
      for (pass = 0; pass < 2; pass++) {
        for (si = 0; si < STATES.length; si++) {
          st = STATES[si];
          isSel = (selectedState === st.id);
          if ((pass === 0 && isSel) || (pass === 1 && !isSel)) continue;
          if (!st._rings || !st._rings.length) continue;
          ctx.beginPath();
          for (var ri = 0; ri < st._rings.length; ri++) {
            var ring = st._rings[ri];
            ctx.moveTo(ring[0][0], ring[0][1]);
            for (var pi = 1; pi < ring.length; pi++) ctx.lineTo(ring[pi][0], ring[pi][1]);
            ctx.closePath();
          }
          ctx.fillStyle = hexA(st.color, isSel ? 0.66 : 0.4);
          ctx.fill();
          ctx.lineWidth = (isSel ? 2.6 : 1.3) / view.scale;
          ctx.strokeStyle = hexA(st.color, isSel ? 1 : 0.9);
          ctx.stroke();
        }
      }

      /* Daryolar */
      var rcls, rr, rv, rp, rk, anyR, rw, rcol;
      for (rcls = 0; rcls < 3; rcls++) {
        ctx.beginPath();
        anyR = false;
        for (rr = 0; rr < RIVERS_WORLD.length; rr++) {
          rv = RIVERS_WORLD[rr];
          if ((rv.rank <= 3 ? 0 : (rv.rank <= 5 ? 1 : 2)) !== rcls) continue;
          rp = rv.pts;
          if (rp.length < 2) continue;
          ctx.moveTo(rp[0][0], rp[0][1]);
          for (rk = 1; rk < rp.length; rk++) ctx.lineTo(rp[rk][0], rp[rk][1]);
          anyR = true;
        }
        if (!anyR) continue;
        rw = rcls === 0 ? 1.5 : (rcls === 1 ? 1.0 : 0.7);
        rcol = rcls === 0 ? 'rgba(118, 174, 232, 0.62)' : (rcls === 1 ? 'rgba(108, 162, 220, 0.52)' : 'rgba(100, 152, 210, 0.42)');
        ctx.lineWidth = rw / view.scale;
        ctx.strokeStyle = rcol;
        ctx.stroke();
      }

      /* Ko'llar */
      ctx.beginPath();
      var anyL = false, ll, lk, lm;
      for (ll = 0; ll < LAKES_WORLD.length; ll++) {
        lk = LAKES_WORLD[ll].pts;
        if (lk.length < 3) continue;
        ctx.moveTo(lk[0][0], lk[0][1]);
        for (lm = 1; lm < lk.length; lm++) ctx.lineTo(lk[lm][0], lk[lm][1]);
        ctx.closePath();
        anyL = true;
      }
      if (anyL) {
        ctx.fillStyle = '#0a2138';
        ctx.fill();
        ctx.lineWidth = 0.75 / view.scale;
        ctx.strokeStyle = 'rgba(112, 156, 205, 0.55)';
        ctx.stroke();
      }
      ctx.restore();

      /* Vinyetka */
      var vg = ctx.createRadialGradient(cw / 2, ch * 0.45, Math.min(cw, ch) * 0.25, cw / 2, ch * 0.45, Math.max(cw, ch) * 0.8);
      vg.addColorStop(0, 'rgba(0,0,0,0)');
      vg.addColorStop(1, 'rgba(0,0,0,0.44)');
      ctx.fillStyle = vg;
      ctx.fillRect(0, 0, cw, ch);

      drawLabels();
    }

    function drawLabels() {
      var placed = [];
      function overlap(a, b) {
        return a.x0 < b.x1 + 4 && a.x1 > b.x0 - 4 && a.y0 < b.y1 + 3 && a.y1 > b.y0 - 3;
      }
      function fitsCanvas(r) {
        return r.x0 >= 2 && r.x1 <= cw - 2 && r.y0 >= 1 && r.y1 <= ch - 1;
      }
      function reserve(r) {
        if (!fitsCanvas(r)) return false;
        for (var i = 0; i < placed.length; i++) if (overlap(r, placed[i])) return false;
        placed.push(r);
        return true;
      }

      /* Shahar nomini joylash: o‘ng, chap, tepa, past variantlari */
      function placeCityLabel(d, isSel) {
        var label = shortName(d.c.name);
        var isCap = !!d.c.capital;
        var fs = isCap ? 12 : 11;
        ctx.font = (isCap || isSel ? '700 ' : '500 ') + fs + 'px ' + FONT_SANS;
        var tw = ctx.measureText(label).width;
        var gap = isCap ? 10 : 7;
        var cands = [
          { x: d.x + gap, y: d.y + 0.5, align: 'left' },
          { x: d.x - gap, y: d.y + 0.5, align: 'right' },
          { x: d.x, y: d.y - gap - 3, align: 'center' },
          { x: d.x, y: d.y + gap + 4, align: 'center' }
        ];
        var chosen = null;
        for (var i = 0; i < cands.length; i++) {
          var cd = cands[i];
          var r0 = cd.align === 'left' ? cd.x - 1 : (cd.align === 'right' ? cd.x - tw - 3 : cd.x - tw / 2 - 2);
          var rc = { x0: r0, x1: r0 + tw + 5, y0: cd.y - 9, y1: cd.y + 9 };
          if (isSel) {
            if (fitsCanvas(rc)) { chosen = cd; break; }
          } else if (reserve(rc)) {
            chosen = cd; break;
          }
        }
        if (!chosen) {
          if (!isSel) return;
          chosen = cands[0];
        }
        ctx.textAlign = chosen.align;
        ctx.textBaseline = 'middle';
        ctx.lineWidth = 3.2;
        ctx.strokeStyle = 'rgba(6, 16, 29, 0.88)';
        ctx.strokeText(label, chosen.x, chosen.y);
        ctx.fillStyle = isSel ? '#ffe6a6' : (isCap ? '#f8edd4' : 'rgba(228, 236, 246, 0.9)');
        ctx.fillText(label, chosen.x, chosen.y);
      }

      /* Suv nomlari (dengizlar, yirik ko'llar) */
      var WATER_LABELS = [
        { n: 'Kaspiy dengizi', lon: 50.6, lat: 41.4, min: 0, s: 11 },
        { n: 'Qora dengiz', lon: 34.4, lat: 43.2, min: 0, s: 11 },
        { n: 'O‘rta dengiz', lon: 18.8, lat: 34.5, min: 0, s: 11 },
        { n: 'Qizil dengiz', lon: 38.2, lat: 20.8, min: 2.2, s: 9.5 },
        { n: 'Fors qo‘ltig‘i', lon: 51.4, lat: 26.7, min: 2.2, s: 9.5 },
        { n: 'Arab dengizi', lon: 64.2, lat: 15.6, min: 0.9, s: 10.5 },
        { n: 'Bengal qo‘ltig‘i', lon: 88.8, lat: 15.2, min: 0.9, s: 10.5 },
        { n: 'Hind okeani', lon: 76.5, lat: 7.4, min: 0, s: 11 },
        { n: 'Baykal', lon: 108.2, lat: 53.6, min: 3.2, s: 9.5 },
        { n: 'Bolxash', lon: 74.6, lat: 46.85, min: 3.2, s: 9.5 },
        { n: 'Ladoga', lon: 31.4, lat: 60.9, min: 3.4, s: 9 },
        { n: 'Onega', lon: 35.6, lat: 61.7, min: 3.4, s: 9 },
        { n: 'Orol dengizi', lon: 59.6, lat: 45.0, min: 2.4, s: 9 },
        { n: 'Issiqko‘l', lon: 77.25, lat: 42.45, min: 3.2, s: 9 },
        { n: 'Urmiya', lon: 45.3, lat: 37.7, min: 3.6, s: 8.5 }
      ];
      function placeWaterLabels() {
        var fsBase = fitAllScale();
        for (var wi = 0; wi < WATER_LABELS.length; wi++) {
          var wl = WATER_LABELS[wi];
          if (view.scale < fsBase * wl.min) continue;
          var wx = sx(wl.lon), wy = sy(projY(wl.lat));
          if (wx < -40 || wx > cw + 40 || wy < -20 || wy > ch + 20) continue;
          ctx.font = 'italic 600 ' + wl.s + 'px ' + FONT_SERIF;
          var ww = ctx.measureText(wl.n).width;
          var wr = { x0: wx - ww / 2 - 3, x1: wx + ww / 2 + 3, y0: wy - 8, y1: wy + 8 };
          if (!reserve(wr)) continue;
          ctx.lineWidth = 2.6;
          ctx.strokeStyle = 'rgba(6, 16, 29, 0.72)';
          ctx.strokeText(wl.n, wx, wy);
          ctx.fillStyle = 'rgba(142, 188, 232, 0.78)';
          ctx.fillText(wl.n, wx, wy);
        }
      }

      /* Davlat nomlari (poytaxtlardan keyin, bo‘sh joyga) */
      function placeStateLabels() {
        if (view.scale < 3.2) return;
        ctx.font = '600 10px ' + FONT_SERIF;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (var i = 0; i < STATES.length; i++) {
          var st = STATES[i];
          if (!st._bbox) continue;
          var x = sx(st._label[0]), y = sy(st._label[1]);
          if (x < -60 || x > cw + 60 || y < -20 || y > ch + 20) continue;
          var text = st.name.toUpperCase();
          var w = ctx.measureText(text).width;
          var rect = { x0: x - w / 2 - 2, x1: x + w / 2 + 2, y0: y - 8, y1: y + 8 };
          if (!reserve(rect)) continue;
          ctx.lineWidth = 3;
          ctx.strokeStyle = 'rgba(6, 16, 29, 0.72)';
          ctx.strokeText(text, x, y);
          ctx.fillStyle = 'rgba(238, 229, 208, 0.72)';
          ctx.fillText(text, x, y);
        }
      }

      /* Shahar nuqtalari */
      var dotR = Math.max(2.2, Math.min(4.4, 2.0 + (view.scale - 2.4) * 0.22));
      var dotMaxPri = view.scale >= 4.6 ? 3 : (view.scale >= 3.1 ? 2 : 1);
      var dots = [];
      for (var ci = 0; ci < CITIES.length; ci++) {
        var c = CITIES[ci];
        var cx = sx(c._x), cy = sy(c._y);
        if (cx < -12 || cx > cw + 12 || cy < -12 || cy > ch + 12) continue;
        dots.push({ c: c, x: cx, y: cy });
      }

      for (var di = 0; di < dots.length; di++) {
        var d0 = dots[di];
        var isSel0 = (d0.c.id === selectedCity);
        if ((d0.c.pri || 2) > dotMaxPri && !isSel0) continue;
        if (d0.c.capital) {
          drawSpark(ctx, d0.x, d0.y, 6.8);
          ctx.fillStyle = '#f4cf6f';
          ctx.fill();
          ctx.lineWidth = 1.3;
          ctx.strokeStyle = 'rgba(8, 17, 29, 0.92)';
          ctx.stroke();
        } else {
          ctx.beginPath();
          ctx.arc(d0.x, d0.y, dotR, 0, Math.PI * 2);
          ctx.fillStyle = '#f3ead6';
          ctx.fill();
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = 'rgba(8, 17, 29, 0.92)';
          ctx.stroke();
        }
      }

      /* Tanlangan shahar halqasi */
      var selC = selectedCity && cityById[selectedCity];
      if (selC) {
        var px = sx(selC._x), py = sy(selC._y);
        ctx.beginPath();
        ctx.arc(px, py, 11, 0, Math.PI * 2);
        ctx.strokeStyle = '#f4cf6f';
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(px, py, 17, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(244, 207, 111, 0.38)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      /* Nomlar: 1) poytaxtlar, 2) davlatlar, 3) boshqa shaharlar */
      var maxPri = view.scale >= 7.5 ? 3 : (view.scale >= 4.6 ? 2 : 1);
      dots.sort(function (a, b) {
        var da = (a.c.pri || 2) * 2 + (a.c.capital ? 0 : 1);
        var db = (b.c.pri || 2) * 2 + (b.c.capital ? 0 : 1);
        return da - db;
      });
      var k, d;
      for (k = 0; k < dots.length; k++) {
        d = dots[k];
        if (!d.c.capital) continue;
        if ((d.c.pri || 2) > maxPri && d.c.id !== selectedCity) continue;
        placeCityLabel(d, d.c.id === selectedCity);
      }
      placeWaterLabels();
      placeStateLabels();
      for (k = 0; k < dots.length; k++) {
        d = dots[k];
        if (d.c.capital) continue;
        if ((d.c.pri || 2) > maxPri && d.c.id !== selectedCity) continue;
        placeCityLabel(d, d.c.id === selectedCity);
      }
    }

    /* ---------- Moslash / o‘lcham ---------- */
    function resize() {
      var rect = wrap.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return;
      var oldW = cw, oldH = ch;
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      cw = rect.width; ch = rect.height;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      if (!fitted) {
        fitted = true;
        fitRegion('all', false);
      } else {
        if (oldW > 0 && oldH > 0) {
          view.tx += (cw - oldW) / 2;
          view.ty += (ch - oldH) / 2;
          view.scale = clampScale(view.scale);
        }
        clampPan();
        draw();
      }
    }

    /* ---------- Bosish / surish ---------- */
    /* Teshiklar (enklavlar) ham to‘g‘ri ishlashi uchun barcha halqalar bo‘yicha
       juft-toq qoidasi (even-odd) qo‘llanadi */
    function pointInState(st, wx, wy) {
      if (!st._rings) return false;
      var inside = false;
      for (var ri = 0; ri < st._rings.length; ri++) {
        var ring = st._rings[ri];
        for (var i = 0, j = ring.length - 1; i < ring.length; j = i++) {
          var xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
          if (((yi > wy) !== (yj > wy)) && (wx < (xj - xi) * (wy - yi) / (yj - yi) + xi)) inside = !inside;
        }
      }
      return inside;
    }

    function handleTap(lx, ly) {
      /* eng yaqin shahar */
      var best = null, bestD = 26;
      for (var i = 0; i < CITIES.length; i++) {
        var c = CITIES[i];
        var dx = sx(c._x) - lx, dy = sy(c._y) - ly;
        var d = Math.sqrt(dx * dx + dy * dy);
        if (d < bestD) { bestD = d; best = c; }
      }
      if (best) { App.openCity(best.id); return; }
      var wx = (lx - view.tx) / view.scale, wy = (ly - view.ty) / view.scale;
      for (var si = STATES.length - 1; si >= 0; si--) {
        if (pointInState(STATES[si], wx, wy)) { App.openState(STATES[si].id); return; }
      }
    }

    var pointers = {};
    var drag = null, pinch = null, tapInfo = null;

    function ptrDist(a, b) {
      var dx = a.x - b.x, dy = a.y - b.y;
      return Math.sqrt(dx * dx + dy * dy) || 1;
    }

    function onDown(e) {
      e.preventDefault();
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pointers);
      stopAnim();
      if (ids.length === 1) {
        drag = { id: e.pointerId, x: e.clientX, y: e.clientY, tx: view.tx, ty: view.ty, moved: false };
        tapInfo = { x: e.clientX, y: e.clientY, t: Date.now() };
        pinch = null;
      } else if (ids.length === 2) {
        var a = pointers[ids[0]], b = pointers[ids[1]];
        pinch = {
          d: ptrDist(a, b),
          mx: (a.x + b.x) / 2, my: (a.y + b.y) / 2,
          scale: view.scale, tx: view.tx, ty: view.ty
        };
        drag = null; tapInfo = null;
      }
    }

    function onMove(e) {
      if (!pointers[e.pointerId]) return;
      e.preventDefault();
      pointers[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pointers);
      var rect = wrap.getBoundingClientRect();
      if (ids.length === 1 && drag && drag.id === e.pointerId) {
        var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (Math.abs(dx) + Math.abs(dy) > 7) drag.moved = true;
        view.tx = drag.tx + dx; view.ty = drag.ty + dy;
        clampPan();
        draw();
      } else if (ids.length === 2 && pinch) {
        var a = pointers[ids[0]], b = pointers[ids[1]];
        var d = ptrDist(a, b);
        if (d < 10) return;
        var mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
        var ns = clampScale(pinch.scale * d / pinch.d);
        var lx0 = pinch.mx - rect.left, ly0 = pinch.my - rect.top;
        var wx = (lx0 - pinch.tx) / pinch.scale, wy = (ly0 - pinch.ty) / pinch.scale;
        var lx = mx - rect.left, ly = my - rect.top;
        view.scale = ns;
        view.tx = lx - wx * ns;
        view.ty = ly - wy * ns;
        clampPan();
        draw();
      }
    }

    function onUp(e) {
      if (!pointers[e.pointerId]) return;
      delete pointers[e.pointerId];
      var ids = Object.keys(pointers);
      if (ids.length === 0) {
        if (drag && !drag.moved && tapInfo && Date.now() - tapInfo.t < 650) {
          var rect = wrap.getBoundingClientRect();
          handleTap(tapInfo.x - rect.left, tapInfo.y - rect.top);
        }
        drag = null; pinch = null; tapInfo = null;
      } else if (ids.length === 1) {
        pinch = null;
        var rem = pointers[ids[0]];
        drag = { id: Number(ids[0]), x: rem.x, y: rem.y, tx: view.tx, ty: view.ty, moved: true };
        tapInfo = null;
      }
    }

    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    canvas.addEventListener('wheel', function (e) {
      e.preventDefault();
      var rect = wrap.getBoundingClientRect();
      var factor = Math.exp(-e.deltaY * 0.0015);
      zoomAt(e.clientX - rect.left, e.clientY - rect.top, factor, false);
    }, { passive: false });

    return {
      view: view,
      resize: resize,
      fitRegion: function (region, animate) { fitRegion(region, animate); },
      zoomBy: function (factor) { zoomAt(cw / 2, ch / 2, factor, true); },
      focusState: focusState,
      focusCity: focusCity,
      selectState: function (id) { selectedState = id; selectedCity = null; draw(); },
      selectCity: function (cid, sid) { selectedCity = cid; if (sid) selectedState = sid; draw(); },
      clearSelection: function () { selectedCity = null; selectedState = null; draw(); },
      getSelectedCity: function () { return selectedCity; },
      getSelectedState: function () { return selectedState; },
      hideHint: function () {
        if (hintHidden) return;
        hintHidden = true;
        var h = $('#mapHint');
        if (h) h.classList.add('gone');
      }
    };
  })();

  /* =========================================================
     ILOVA INTERFEYSI
     ========================================================= */
  var ui = {
    tab: 'map',
    flagRegion: 'all',
    flagQuery: '',
    cityRegion: 'all',
    cityQuery: '',
    cityState: null,
    heroMode: 'rulers',
    rulerRegion: 'all'
  };
  var overlay = $('#sheetOverlay');
  var sheet = $('#citySheet');
  var modal = $('#stateModal');
  var currentSheetCity = null;
  var currentModalState = null;
  var currentModalHero = null;
  var currentModalRuler = null;
  var overlayHistory = false;

  /* ---------- Chips ---------- */
  var MAP_CHIPS = [
    { id: 'all', name: 'Butun xarita' },
    { id: 'markaziy', name: 'Markaziy Osiyo' },
    { id: 'sharq', name: 'Yaqin Sharq' },
    { id: 'yevropa', name: 'Yevropa' },
    { id: 'janubiy', name: 'Janubiy Osiyo' },
    { id: 'sharqiy', name: 'Sharqiy Osiyo' },
    { id: 'afrika', name: 'Afrika' }
  ];

  function buildChips(container, items, activeId, onPick) {
    container.innerHTML = items.map(function (it) {
      return '<button type="button" class="chip' + (it.id === activeId ? ' active' : '') + '" data-id="' + it.id + '">' + esc(it.name) + '</button>';
    }).join('');
    container.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('.chip') : null;
      if (!btn || !container.contains(btn)) return;
      Array.prototype.forEach.call(container.children, function (ch) {
        ch.classList.toggle('active', ch === btn);
      });
      onPick(btn.getAttribute('data-id'));
    });
  }

  function setMapChip(id) {
    var cont = $('#mapChips');
    if (!cont) return;
    Array.prototype.forEach.call(cont.children, function (ch) {
      ch.classList.toggle('active', ch.getAttribute('data-id') === id);
    });
  }

  function buildMapChips() {
    buildChips($('#mapChips'), MAP_CHIPS, 'all', function (id) {
      MapView.hideHint();
      MapView.fitRegion(id, true);
    });
  }

  function buildFlagChips() {
    buildChips($('#flagChips'), REGIONS, 'all', function (id) {
      ui.flagRegion = id;
      renderFlags();
    });
  }

  function buildCityChips() {
    buildChips($('#cityChips'), REGIONS, 'all', function (id) {
      ui.cityRegion = id;
      ui.cityState = null;
      renderCities();
    });
  }

  /* ---------- Bayroqlar ro‘yxati ---------- */
  function renderFlags() {
    var q = norm(ui.flagQuery);
    var list = STATES.filter(function (s) {
      if (ui.flagRegion !== 'all' && s.region !== ui.flagRegion) return false;
      if (q) {
        var hay = norm(s.name + ' ' + (s.alt || '') + ' ' + s.ruler + ' ' + s.capital + ' ' + (REGION_NAMES[s.region] || ''));
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    $('#flagCount').textContent = list.length + ' ta davlat';
    var grid = $('#flagGrid');
    if (!list.length) {
      grid.innerHTML = '<div class="empty">Hech narsa topilmadi.<br>Boshqa so‘z bilan qidirib ko‘ring.</div>';
      return;
    }
    grid.innerHTML = list.map(function (s) {
      return '<button type="button" class="flag-card" data-state="' + s.id + '">' +
        '<div class="flag-frame">' + getFlagSvg(s.flag) + '</div>' +
        '<div class="fc-name">' + esc(s.name) + '</div>' +
        '<div class="fc-ruler">' + esc(s.ruler) + '</div>' +
        '<div class="fc-years">' + esc(s.years) + '</div>' +
        '</button>';
    }).join('');
  }

  /* ---------- Shaharlar ro‘yxati ---------- */
  function renderCities() {
    var q = norm(ui.cityQuery);
    var list = CITIES.filter(function (c) {
      var st = stateById[c.state] || {};
      if (ui.cityState && c.state !== ui.cityState) return false;
      if (ui.cityRegion !== 'all' && st.region !== ui.cityRegion) return false;
      if (q) {
        var hay = norm(c.name + ' ' + (st.name || '') + ' ' + (st.alt || '') + ' ' + cityRuler(c) + ' ' + (REGION_NAMES[st.region] || ''));
        if (hay.indexOf(q) === -1) return false;
      }
      return true;
    });
    list = list.slice().sort(function (a, b) {
      return a.name.localeCompare(b.name, 'uz');
    });
    $('#cityCount').textContent = list.length + ' ta shahar';
    var box = $('#cityList');
    if (!list.length) {
      box.innerHTML = '<div class="empty">Hech narsa topilmadi.<br>Boshqa so‘z bilan qidirib ko‘ring.</div>';
      return;
    }
    box.innerHTML = list.map(function (c) {
      var st = stateById[c.state] || {};
      var letter = shortName(c.name).charAt(0).toUpperCase();
      return '<button type="button" class="city-item" data-city="' + c.id + '">' +
        '<span class="city-badge" style="background:' + (st.color || '#d9a441') + '">' + esc(letter) + '</span>' +
        '<span class="city-info">' +
          '<span class="ci-name">' + esc(c.name) + (c.capital ? '<span class="ci-capital">Poytaxt</span>' : '') + '</span>' +
          '<span class="ci-sub">' + esc(st.name || '') + ' · <b>' + esc(cityRuler(c)) + '</b></span>' +
        '</span>' +
        '<span class="ci-arrow">›</span>' +
        '</button>';
    }).join('');
  }

  /* ---------- Skillar (hukmdorlar va qahramonlar) ---------- */
  function rulerCardHtml(r) {
    return '<button type="button" class="hero-card ruler-card" data-ruler="' + esc(r.stateId) + '" style="--hc:' + esc(r.color || '#e2b13c') + '">' +
      '<div class="hero-frame">' + getRulerSvg(r.id) + '</div>' +
      '<div class="hc-name">' + esc(r.name) + '</div>' +
      '<div class="hc-alt">' + esc(r.state) + ' · ' + esc(r.capital) + '</div>' +
      '<div class="hc-outfit">' + esc(r.years) + '</div>' +
      '<div class="hc-skill"><span class="hc-skill-dot"></span>' + esc(r.skill) + '</div>' +
      '</button>';
  }

  function renderHeroes() {
    var grid = $('#heroGrid');
    if (!grid) return;
    var countEl = $('#heroCount');
    var chips = $('#rulerChips');
    var showRulers = ui.heroMode !== 'heroes';
    if (chips) chips.classList.toggle('hidden', !showRulers);
    if (showRulers) {
      var list = RULERS.filter(function (r) { return ui.rulerRegion === 'all' || r.region === ui.rulerRegion; });
      if (countEl) countEl.textContent = list.length + ' ta hukmdor · 1360-yilgi poytaxtlar';
      grid.innerHTML = list.map(rulerCardHtml).join('');
    } else {
      if (countEl) countEl.textContent = HEROES.length + ' ta qahramon · turli kiyimlar va skillar';
      grid.innerHTML = HEROES.map(function (h) {
        return '<button type="button" class="hero-card" data-hero="' + esc(h.id) + '" style="--hc:' + esc(h.color || '#e2b13c') + '">' +
          '<div class="hero-frame">' + getHeroSvg(h.id) + '</div>' +
          '<div class="hc-name">' + esc(h.name) + '</div>' +
          '<div class="hc-alt">' + esc(h.alt || '') + '</div>' +
          '<div class="hc-outfit">' + esc(h.outfit) + '</div>' +
          '<div class="hc-skill"><span class="hc-skill-dot"></span>' + esc(h.skill) + '</div>' +
          '</button>';
      }).join('');
    }
  }

  /* ---------- Davr bo‘limi ---------- */
  function buildEra() {
    var stats = [
      { b: String(STATES.length), s: 'davlat' },
      { b: String(CITIES.length), s: 'shahar' },
      { b: String(RULERS.length + HEROES.length), s: 'personaj' },
      { b: '100%', s: 'oflayn' }
    ];
    $('#eraStats').innerHTML = stats.map(function (x) {
      return '<div class="stat"><b>' + esc(x.b) + '</b><span>' + esc(x.s) + '</span></div>';
    }).join('');
    $('#timeline').innerHTML = EVENTS.map(function (ev) {
      return '<div class="tl-item">' +
        '<div class="tl-icon">' + esc(ev.icon) + '</div>' +
        '<div class="tl-body">' +
          '<div class="tl-date">' + esc(ev.date) + '</div>' +
          '<div class="tl-title">' + esc(ev.title) + '</div>' +
          '<div class="tl-text">' + esc(ev.text) + '</div>' +
        '</div>' +
        '</div>';
    }).join('');
    $('#sourcesList').innerHTML = SOURCES.map(function (s, i) {
      return '<div class="src">' +
        '<div class="src-num">' + (i + 1) + '</div>' +
        '<div><div class="src-name">' + esc(s.name) + '</div><div class="src-note">' + esc(s.note) + '</div></div>' +
        '</div>';
    }).join('');
    $('#footerNote').textContent = '1360 — Tarix xaritasi · v' + INFO.version + ' · Oflayn ma’lumotnoma';
  }

  /* ---------- Overlay / sheet / modal ---------- */
  function syncOverlay() {
    var any = !sheet.classList.contains('hidden') || !modal.classList.contains('hidden');
    overlay.classList.toggle('hidden', !any);
  }

  function pushOverlayHistory() {
    if (overlayHistory) return;
    try { history.pushState({ overlay: 1 }, ''); overlayHistory = true; } catch (e) { /* ignore */ }
  }

  function closeAll(skipHistory) {
    sheet.classList.add('hidden');
    modal.classList.add('hidden');
    currentSheetCity = null;
    currentModalState = null;
    currentModalHero = null;
    currentModalRuler = null;
    syncOverlay();
    if (skipHistory !== true && overlayHistory) {
      overlayHistory = false;
      try { history.back(); } catch (e) { /* ignore */ }
    }
  }

  /* Android «Orqaga» tugmasi ochiq oynani yopadi */
  window.addEventListener('popstate', function () {
    if (overlayHistory) {
      overlayHistory = false;
      closeAll(true);
    }
  });

  function openCity(id) {
    var c = cityById[id];
    if (!c) return;
    var st = stateById[c.state] || {};
    var flag = c.flag || st.flag;
    var flagNote = c.flagNote || st.flagNote;
    var ruler = c.ruler || st.ruler;
    var years = c.years || st.years;
    currentSheetCity = id;
    currentModalState = null;
    currentModalHero = null;
    currentModalRuler = null;
    pushOverlayHistory();
    modal.classList.add('hidden');
    MapView.hideHint();
    MapView.selectCity(id, c.state);
    var rows = '';
    rows += rowHtml('Hukmdor', esc(ruler || '—'));
    rows += rowHtml('Hukmronlik', esc(years || '—'));
    rows += rowHtml('Davlat', '<span class="state-dot" style="background:' + (st.color || '#d9a441') + ';margin-right:6px"></span>' + esc(st.name || '—'));
    if (c.capital) rows += rowHtml('Maqomi', 'Davlat poytaxti');
    else if (st.capital) rows += rowHtml('Poytaxt', esc(st.capital));
    sheet.innerHTML =
      '<div class="sheet-handle"></div>' +
      '<div class="sheet-head">' +
        '<div class="flag-frame">' + getFlagSvg(flag) + '</div>' +
        '<div class="sheet-titles">' +
          '<h2>' + esc(c.name) + '</h2>' +
          '<div class="sheet-sub">' + (c.capital ? 'Poytaxt · ' : '') + esc(REGION_NAMES[st.region] || '') + '</div>' +
        '</div>' +
      '</div>' +
      '<div class="sheet-rows">' + rows + '</div>' +
      (c.desc ? '<p class="sheet-desc">' + esc(c.desc) + '</p>' : '') +
      (flagNote ? '<div class="flag-note">Bayroq: ' + esc(flagNote) + '</div>' : '') +
      '<div class="sheet-actions">' +
        (c.capital ? '<button type="button" class="btn" data-act="city-ruler">Hukmdor portreti</button>' : '') +
        '<button type="button" class="btn" data-act="state">Davlat haqida</button>' +
        '<button type="button" class="btn btn-primary" data-act="locate">Xaritada ko‘rish</button>' +
      '</div>';
    sheet.scrollTop = 0;
    sheet.classList.remove('hidden');
    syncOverlay();
  }

  function openState(id) {
    var st = stateById[id];
    if (!st) return;
    currentModalState = id;
    currentSheetCity = null;
    currentModalHero = null;
    currentModalRuler = null;
    pushOverlayHistory();
    sheet.classList.add('hidden');
    MapView.hideHint();
    MapView.selectState(id);
    var cityCount = CITIES.filter(function (c) { return c.state === id; }).length;
    modal.innerHTML =
      '<button type="button" class="modal-close" data-act="close" aria-label="Yopish">×</button>' +
      '<div class="flag-frame">' + getFlagSvg(st.flag) + '</div>' +
      '<h2>' + esc(st.name) + '</h2>' +
      '<div class="alt">' + esc(st.alt || '') + '</div>' +
      '<div class="badges">' +
        '<span class="badge">' + esc(REGION_NAMES[st.region] || '') + '</span>' +
        '<span class="badge">' + esc(st.years) + '</span>' +
      '</div>' +
      '<div class="sheet-rows">' +
        rowHtml('Hukmdor', esc(st.ruler)) +
        rowHtml('Hukmronlik', esc(st.years)) +
        rowHtml('Poytaxt', esc(st.capital)) +
      '</div>' +
      (st.desc ? '<p class="sheet-desc">' + esc(st.desc) + '</p>' : '') +
      (st.flagNote ? '<div class="flag-note">Bayroq: ' + esc(st.flagNote) + '</div>' : '') +
      '<div class="sheet-actions">' +
        (RULER_BY_STATE[id] ? '<button type="button" class="btn btn-primary" data-act="state-ruler">Hukmdor portreti</button>' : '') +
        '<button type="button" class="btn" data-act="locate">Xaritada ko‘rish</button>' +
        (cityCount ? '<button type="button" class="btn" data-act="cities">Shaharlari (' + cityCount + ')</button>' : '') +
      '</div>';
    modal.scrollTop = 0;
    modal.classList.remove('hidden');
    syncOverlay();
  }

  function openHero(id) {
    var h = HERO_BY_ID[id];
    if (!h) return;
    currentModalHero = id;
    currentModalState = null;
    currentModalRuler = null;
    currentSheetCity = null;
    pushOverlayHistory();
    sheet.classList.add('hidden');
    MapView.hideHint();
    modal.innerHTML =
      '<button type="button" class="modal-close" data-act="close" aria-label="Yopish">×</button>' +
      '<div class="hero-frame hero-modal-frame" style="--hc:' + esc(h.color || '#e2b13c') + '">' + getHeroSvg(id) + '</div>' +
      '<h2>' + esc(h.name) + '</h2>' +
      '<div class="alt">' + esc(h.alt || '') + '</div>' +
      '<div class="badges">' +
        '<span class="badge">Kiyim: ' + esc(h.outfit) + '</span>' +
        '<span class="badge">Qurol: ' + esc(h.weapon) + '</span>' +
      '</div>' +
      '<div class="skill-box" style="--hc:' + esc(h.color || '#e2b13c') + '">' +
        '<div class="skill-head"><span class="skill-mark">✦</span> Skil: ' + esc(h.skill) + '</div>' +
        '<p>' + esc(h.skillDesc) + '</p>' +
      '</div>' +
      '<p class="sheet-desc">' + esc(h.desc) + '</p>' +
      '<div class="sheet-actions">' +
        '<button type="button" class="btn btn-primary" data-act="close">Yopish</button>' +
      '</div>';
    modal.scrollTop = 0;
    modal.classList.remove('hidden');
    syncOverlay();
  }

  function openRuler(id) {
    var r = RULER_BY_ID[id] || RULER_BY_STATE[id];
    if (!r) return;
    currentModalRuler = r.stateId;
    currentModalState = null;
    currentModalHero = null;
    currentSheetCity = null;
    pushOverlayHistory();
    sheet.classList.add('hidden');
    MapView.hideHint();
    var accent = r.color || '#e2b13c';
    modal.innerHTML =
      '<button type="button" class="modal-close" data-act="close" aria-label="Yopish">×</button>' +
      '<div class="hero-frame hero-modal-frame ruler-modal-frame" style="--hc:' + esc(accent) + '">' + getRulerSvg(r.id) + '</div>' +
      '<h2>' + esc(r.name) + '</h2>' +
      '<div class="alt">' + esc(r.state) + ' · poytaxt ' + esc(r.capital) + '</div>' +
      '<div class="badges">' +
        '<span class="badge">Hukmronlik: ' + esc(r.years) + '</span>' +
        '<span class="badge">' + esc(REGION_NAMES[r.region] || '') + '</span>' +
        '<span class="badge">' + esc(r.outfit) + '</span>' +
      '</div>' +
      '<div class="sheet-rows">' +
        rowHtml('Hukmdor', esc(r.name)) +
        rowHtml('Davlat', '<span class="state-dot" style="background:' + esc(accent) + ';margin-right:6px"></span>' + esc(r.state)) +
        rowHtml('Poytaxt', esc(r.capital)) +
        rowHtml('Qurol', esc(r.weapon)) +
      '</div>' +
      '<div class="skill-box" style="--hc:' + esc(accent) + '">' +
        '<div class="skill-head"><span class="skill-mark">✦</span> Skil: ' + esc(r.skill) + '</div>' +
        '<p>' + esc(r.skillDesc) + '</p>' +
      '</div>' +
      '<p class="sheet-desc">' + esc(r.desc) + '</p>' +
      '<div class="sheet-actions">' +
        (stateById[r.stateId] ? '<button type="button" class="btn" data-act="ruler-state">Davlat haqida</button>' : '') +
        '<button type="button" class="btn btn-primary" data-act="close">Yopish</button>' +
      '</div>';
    modal.scrollTop = 0;
    modal.classList.remove('hidden');
    syncOverlay();
  }

  /* ---------- Tablar ---------- */
  function switchTab(name) {
    if (ui.tab === name) {
      if (name === 'map') MapView.resize();
      return;
    }
    ui.tab = name;
    $$('.tab-btn').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-tab') === name);
    });
    $$('.view').forEach(function (v) {
      v.classList.toggle('active', v.id === 'view-' + name);
    });
    if (name === 'map') {
      requestAnimationFrame(function () {
        MapView.resize();
        setTimeout(function () { MapView.resize(); }, 80);
      });
    }
  }

  /* ---------- Hodisalar ---------- */
  function bindEvents() {
    $$('.tab-btn').forEach(function (b) {
      b.addEventListener('click', function () { switchTab(b.getAttribute('data-tab')); });
    });

    $('#btnAbout').addEventListener('click', function () {
      switchTab('era');
      var sc = $('#eraScroll');
      if (sc) sc.scrollTop = 0;
    });

    $('#zoomIn').addEventListener('click', function () { MapView.hideHint(); MapView.zoomBy(1.55); });
    $('#zoomOut').addEventListener('click', function () { MapView.hideHint(); MapView.zoomBy(1 / 1.55); });
    $('#fitAll').addEventListener('click', function () {
      MapView.hideHint();
      setMapChip('all');
      MapView.fitRegion('all', true);
    });

    overlay.addEventListener('click', function () { closeAll(); });

    sheet.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!el) return;
      var act = el.getAttribute('data-act');
      var c = currentSheetCity && cityById[currentSheetCity];
      if (!c) return;
      if (act === 'state') {
        openState(c.state);
      } else if (act === 'city-ruler') {
        openRuler(c.state);
      } else if (act === 'locate') {
        var id = c.id;
        closeAll();
        switchTab('map');
        MapView.focusCity(id);
      }
    });

    modal.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-act]') : null;
      if (!el) return;
      var act = el.getAttribute('data-act');
      if (act === 'close') {
        closeAll();
        return;
      }
      if (act === 'ruler-state') {
        if (currentModalRuler) openState(currentModalRuler);
        return;
      }
      if (act === 'state-ruler') {
        if (currentModalState) openRuler(currentModalState);
        return;
      }
      var st = currentModalState && stateById[currentModalState];
      if (!st) return;
      if (act === 'locate') {
        var sid = st.id;
        closeAll();
        setMapChip(st.region);
        switchTab('map');
        MapView.focusState(sid);
      } else if (act === 'cities') {
        var stateName = st.name;
        closeAll();
        ui.cityRegion = 'all';
        ui.cityState = st.id;
        ui.cityQuery = stateName;
        var inp = $('#citySearch');
        if (inp) inp.value = stateName;
        var cont = $('#cityChips');
        if (cont) Array.prototype.forEach.call(cont.children, function (ch) {
          ch.classList.toggle('active', ch.getAttribute('data-id') === 'all');
        });
        renderCities();
        switchTab('cities');
      }
    });

    $('#flagSearch').addEventListener('input', function (e) {
      ui.flagQuery = e.target.value || '';
      renderFlags();
    });
    $('#citySearch').addEventListener('input', function (e) {
      ui.cityQuery = e.target.value || '';
      ui.cityState = null;
      renderCities();
    });

    $('#flagGrid').addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-state]') : null;
      if (el) openState(el.getAttribute('data-state'));
    });
    $('#cityList').addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-city]') : null;
      if (el) openCity(el.getAttribute('data-city'));
    });
    var heroGrid = $('#heroGrid');
    if (heroGrid) heroGrid.addEventListener('click', function (e) {
      var rc = e.target.closest ? e.target.closest('[data-ruler]') : null;
      if (rc) { openRuler(rc.getAttribute('data-ruler')); return; }
      var el = e.target.closest ? e.target.closest('[data-hero]') : null;
      if (el) openHero(el.getAttribute('data-hero'));
    });

    var heroSwitch = $('#heroSwitch');
    if (heroSwitch) heroSwitch.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('[data-hmode]') : null;
      if (!btn || !heroSwitch.contains(btn)) return;
      var mode = btn.getAttribute('data-hmode');
      if (ui.heroMode === mode) return;
      ui.heroMode = mode;
      Array.prototype.forEach.call(heroSwitch.children, function (b) {
        b.classList.toggle('active', b === btn);
      });
      renderHeroes();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAll();
    });
  }

  /* =========================================================
     ISHGA TUSHIRISH
     ========================================================= */
  function init() {
    buildMapChips();
    buildFlagChips();
    buildCityChips();
    var rulerChips = $('#rulerChips');
    if (rulerChips) {
      buildChips(rulerChips, REGIONS, ui.rulerRegion, function (id) {
        ui.rulerRegion = id;
        renderHeroes();
      });
    }
    var rcEl = $('#rulerSwitchCount');
    if (rcEl) rcEl.textContent = RULERS.length;
    var hcEl = $('#heroSwitchCount');
    if (hcEl) hcEl.textContent = HEROES.length;
    renderFlags();
    renderCities();
    renderHeroes();
    buildEra();
    bindEvents();

    MapView.resize();
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { MapView.resize(); });
      ro.observe($('#mapWrap'));
    }
    window.addEventListener('resize', function () { MapView.resize(); });
    window.addEventListener('orientationchange', function () {
      setTimeout(function () { MapView.resize(); }, 260);
    });
    setTimeout(function () {
      var h = $('#mapHint');
      if (h) h.classList.add('gone');
    }, 8000);
  }

  /* MapView ichidan chaqiriladigan ommaviy API */
  var App = {
    openCity: openCity,
    openState: openState,
    openHero: openHero,
    openRuler: openRuler
  };
  window.App = App;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
