/* 1360 — Tarix xaritasi: davlatlar bayroqlari (SVG)
   Diqqat: 1360-yilda ko‘p davlatlarda yagona rasmiy davlat bayrog‘i bo‘lmagan.
   Bu yerdagi tasvirlar Kataloniya atlasi (1375), Dulcert/Soler portolanlari va
   o‘sha davr geraldikasi asosidagi badiiy rekonstruksiyalardir. */
(function () {
  'use strict';

  var GOLD = '#e2b13c';
  var GOLD2 = '#d9a441';
  var RED = '#b02a1e';
  var CRIMSON = '#c8102e';
  var BLUE = '#1e3a8a';
  var NAVY = '#17335f';
  var WHITE = '#f6f1e4';
  var PAPER = '#f4efe2';
  var BLACK = '#141210';
  var GREEN = '#14532d';
  var GREEN2 = '#3f8f5a';
  var TEAL = '#0e7490';
  var PURPLE = '#5b1a1a';
  var MAROON = '#7a1f2b';
  var SKY = '#1f5fa8';
  var YELLOW = '#e8c547';

  function bg(c) { return '<rect width="300" height="200" fill="' + c + '"/>'; }

  function crescent(cx, cy, s, fill, rotate) {
    var d = 'M ' + (cx + 27.7 * s).toFixed(1) + ' ' + (cy - 41.6 * s).toFixed(1) +
      ' A ' + (50 * s) + ' ' + (50 * s) + ' 0 1 0 ' + (cx + 27.7 * s).toFixed(1) + ' ' + (cy + 41.6 * s).toFixed(1) +
      ' A ' + (42 * s) + ' ' + (42 * s) + ' 0 1 1 ' + (cx + 27.7 * s).toFixed(1) + ' ' + (cy - 41.6 * s).toFixed(1) + ' Z';
    var p = '<path d="' + d + '" fill="' + fill + '"/>';
    if (rotate) p = '<g transform="rotate(' + rotate + ' ' + cx + ' ' + cy + ')">' + p + '</g>';
    return p;
  }

  function star8(cx, cy, r, fill) {
    var pts = [];
    for (var i = 0; i < 16; i++) {
      var a = Math.PI * i / 8 - Math.PI / 2;
      var rr = (i % 2 === 0) ? r : r * 0.42;
      pts.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1));
    }
    return '<polygon points="' + pts.join(' ') + '" fill="' + fill + '"/>';
  }

  function star5(cx, cy, r, fill) {
    var pts = [];
    for (var i = 0; i < 10; i++) {
      var a = Math.PI * i / 5 - Math.PI / 2;
      var rr = (i % 2 === 0) ? r : r * 0.4;
      pts.push((cx + rr * Math.cos(a)).toFixed(1) + ',' + (cy + rr * Math.sin(a)).toFixed(1));
    }
    return '<polygon points="' + pts.join(' ') + '" fill="' + fill + '"/>';
  }

  function tamga(cx, cy, s, color) {
    return '<g transform="translate(' + cx + ',' + cy + ') scale(' + s + ')" fill="none" stroke="' + color + '" stroke-linecap="square" stroke-linejoin="miter">' +
      '<circle cx="0" cy="-46" r="11" stroke-width="8"/>' +
      '<path d="M0 -35 V-5" stroke-width="9"/>' +
      '<path d="M-40 -5 H38" stroke-width="9"/>' +
      '<path d="M-40 -5 V67" stroke-width="9"/>' +
      '<path d="M38 -5 V67" stroke-width="9"/>' +
      '<path d="M38 57 L72 4" stroke-width="9"/>' +
      '</g>';
  }

  function fleur(cx, cy, s, fill) {
    return '<g transform="translate(' + cx + ',' + cy + ') scale(' + s + ')" fill="' + fill + '">' +
      '<path d="M0 -36 C9 -28 11 -15 5 -4 L5 12 L17 12 L17 21 L-17 21 L-17 12 L-5 12 L-5 -4 C-11 -15 -9 -28 0 -36 Z"/>' +
      '<path d="M-1 -9 C-13 -17 -25 -10 -25 3 C-25 11 -19 17 -12 16 C-17 9 -12 2 -1 -3 Z"/>' +
      '<path d="M1 -9 C13 -17 25 -10 25 3 C25 11 19 17 12 16 C17 9 12 2 1 -3 Z"/>' +
      '<rect x="-2.5" y="5" width="5" height="10" rx="2.5"/>' +
      '</g>';
  }

  function crown(cx, cy, s, fill) {
    return '<g transform="translate(' + cx + ',' + cy + ') scale(' + s + ')" fill="' + fill + '">' +
      '<path d="M-22 10 L-25 -8 L-11 2 L0 -14 L11 2 L25 -8 L22 10 Z"/>' +
      '<rect x="-23" y="10" width="46" height="6" rx="2"/>' +
      '<circle cx="-25" cy="-9" r="3.5"/><circle cx="0" cy="-16" r="3.5"/><circle cx="25" cy="-9" r="3.5"/>' +
      '</g>';
  }

  /* Ikki boshli burgut (serbiya, Muqaddas Rim imperiyasi bayroqlari uchun) */
  function doubleEagle(cx, cy, s, fill, accent) {
    var g = '<g transform="translate(' + cx + ',' + cy + ') scale(' + s + ')">';
    /* qanotlar */
    g += '<path d="M-12 -22 C-32 -44 -60 -56 -92 -54 L-104 -44 L-86 -40 L-108 -28 L-84 -27 L-106 -12 L-80 -15 L-98 2 L-72 -6 L-88 14 L-64 3 L-76 26 L-56 15 L-62 38 L-46 26 L-44 46 L-30 34 L-26 50 L-14 36 L-6 22 Z" fill="' + fill + '"/>';
    g += '<path d="M12 -22 C32 -44 60 -56 92 -54 L104 -44 L86 -40 L108 -28 L84 -27 L106 -12 L80 -15 L98 2 L72 -6 L88 14 L64 3 L76 26 L56 15 L62 38 L46 26 L44 46 L30 34 L26 50 L14 36 L6 22 Z" fill="' + fill + '"/>';
    /* tana */
    g += '<path d="M0 -30 C14 -24 18 -10 14 6 L20 30 L10 24 L0 46 L-10 24 L-20 30 L-14 6 C-18 -10 -14 -24 0 -30 Z" fill="' + fill + '"/>';
    /* bo‘yinlar va boshlar */
    g += '<path d="M-4 -28 C-10 -42 -20 -48 -30 -46 L-40 -52 L-34 -44 L-46 -42 L-32 -38 C-22 -36 -16 -34 -10 -24 Z" fill="' + fill + '"/>';
    g += '<path d="M4 -28 C10 -42 20 -48 30 -46 L40 -52 L34 -44 L46 -42 L32 -38 C22 -36 16 -34 10 -24 Z" fill="' + fill + '"/>';
    if (accent) {
      g += '<circle cx="-34" cy="-46" r="2" fill="' + accent + '"/><circle cx="34" cy="-46" r="2" fill="' + accent + '"/>';
    }
    /* panjalar */
    g += '<path d="M-14 6 L-30 18 L-24 22 L-34 26 L-18 24 L-10 16 Z" fill="' + fill + '"/>';
    g += '<path d="M14 6 L30 18 L24 22 L34 26 L18 24 L10 16 Z" fill="' + fill + '"/>';
    if (accent) {
      g += '<path d="M-36 -2 L-50 2 L-36 6 Z" fill="' + accent + '"/><path d="M36 -2 L50 2 L36 6 Z" fill="' + accent + '"/>';
    }
    g += '</g>';
    return g;
  }

  /* Bir boshli burgut (Polsha, Trapezund) */
  function singleEagle(cx, cy, s, fill, beak) {
    var g = '<g transform="translate(' + cx + ',' + cy + ') scale(' + s + ')">';
    g += '<path d="M-10 -20 C-28 -40 -56 -52 -90 -50 L-102 -40 L-84 -36 L-106 -24 L-82 -23 L-104 -8 L-78 -11 L-96 6 L-70 -2 L-86 18 L-62 7 L-74 30 L-54 19 L-60 42 L-44 30 L-42 50 L-28 38 L-24 54 L-12 40 L-4 24 Z" fill="' + fill + '"/>';
    g += '<path d="M10 -20 C28 -40 56 -52 90 -50 L102 -40 L84 -36 L106 -24 L82 -23 L104 -8 L78 -11 L96 6 L70 -2 L86 18 L62 7 L74 30 L54 19 L60 42 L44 30 L42 50 L28 38 L24 54 L12 40 L4 24 Z" fill="' + fill + '"/>';
    g += '<path d="M0 -26 C13 -22 16 -8 12 8 L18 32 L9 25 L0 48 L-9 25 L-18 32 L-12 8 C-16 -8 -13 -22 0 -26 Z" fill="' + fill + '"/>';
    /* bosh (chapga qaragan) */
    g += '<path d="M4 -24 C0 -40 -8 -50 -18 -52 C-10 -58 2 -56 10 -48 C14 -40 12 -30 8 -22 Z" fill="' + fill + '"/>';
    g += '<path d="M-16 -53 L-34 -48 L-18 -45 Z" fill="' + beak + '"/>';
    /* panjalar */
    g += '<path d="M-12 8 L-28 20 L-22 24 L-32 28 L-16 26 L-8 18 Z" fill="' + beak + '"/>';
    g += '<path d="M12 8 L28 20 L22 24 L32 28 L16 26 L8 18 Z" fill="' + beak + '"/>';
    g += '</g>';
    return g;
  }

  /* Geral'dik sher (rampant) — 100x140 atrofida, markazi (0,0) */
  function lionRampant(cx, cy, s, fill, crownFill) {
    var g = '<g transform="translate(' + cx + ',' + cy + ') scale(' + s + ')" fill="' + fill + '">';
    /* tana va orqa oyoqlar */
    g += '<path d="M-6 -34 C8 -36 18 -24 16 -8 C14 6 22 16 28 32 L40 34 L34 44 L18 40 L10 22 C2 26 -8 24 -14 14 L-26 30 L-38 34 L-32 42 L-18 40 L-8 28 C-16 18 -16 4 -12 -8 C-16 -18 -14 -28 -6 -34 Z"/>';
    /* oldingi oyoqlar */
    g += '<path d="M-10 -14 L-30 -22 L-36 -16 L-28 -12 L-34 -4 L-24 -2 L-10 -6 Z"/>';
    g += '<path d="M2 -18 L24 -30 L32 -26 L24 -20 L32 -14 L20 -10 L2 -8 Z"/>';
    /* bosh va yelka */
    g += '<path d="M-4 -34 C-16 -46 -14 -62 -2 -68 C8 -74 20 -68 22 -58 C28 -56 28 -48 22 -46 C24 -38 14 -30 4 -30 Z"/>';
    g += '<path d="M22 -62 C32 -70 40 -68 44 -62 L36 -58 C34 -54 26 -54 20 -56 Z"/>';
    /* dumi */
    g += '<path d="M14 26 C30 30 40 18 38 6 C36 -4 26 -6 22 0 C30 0 32 8 30 14 C28 20 20 20 12 16 Z"/>';
    if (crownFill) {
      g += '<path d="M-6 -76 L-10 -88 L-2 -82 L4 -92 L10 -82 L18 -88 L14 -76 Z" fill="' + crownFill + '"/>';
      g += '<circle cx="-14" cy="-52" r="2.2" fill="#141210"/>';
    } else {
      g += '<circle cx="-10" cy="-54" r="2.2" fill="#141210"/>';
    }
    g += '</g>';
    return g;
  }

  /* Qal’a (Kastiliya gerbi uchun) */
  function castle(cx, cy, s, fill, door) {
    return '<g transform="translate(' + cx + ',' + cy + ') scale(' + s + ')">' +
      '<path d="M-26 24 L-26 -4 L-30 -4 L-30 -18 L-19 -18 L-19 -10 L-9 -10 L-9 -18 L-3 -18 L0 -28 L3 -18 L9 -18 L9 -10 L19 -10 L19 -18 L30 -18 L30 -4 L26 -4 L26 24 Z" fill="' + fill + '"/>' +
      '<path d="M-8 24 L-8 8 C-8 2 -3 0 0 0 C3 0 8 2 8 8 L8 24 Z" fill="' + door + '"/>' +
      '<rect x="-19" y="-24" width="5" height="10" fill="' + fill + '"/><rect x="-2" y="-34" width="4" height="12" fill="' + fill + '"/><rect x="14" y="-24" width="5" height="10" fill="' + fill + '"/>' +
      '</g>';
  }

  /* Oltin kalit (Papa davlati bayrog‘i uchun) */
  function key(cx, cy, s, rot, fill) {
    return '<g transform="translate(' + cx + ',' + cy + ') rotate(' + rot + ') scale(' + s + ')" fill="' + fill + '">' +
      '<rect x="-4" y="-42" width="8" height="84" rx="3"/>' +
      '<circle cx="0" cy="-54" r="14" fill="none" stroke="' + fill + '" stroke-width="7"/>' +
      '<rect x="4" y="12" width="14" height="7"/><rect x="4" y="24" width="10" height="7"/>' +
      '</g>';
  }

  var builders = {};

  builders.chagatai = function () {
    return bg(PAPER) + '<rect x="105" y="55" width="90" height="90" fill="#e8b323"/>';
  };

  builders.golden_horde = function () {
    return bg(WHITE) + crescent(92, 125, 0.86, RED) + tamga(165, 90, 0.98, RED);
  };

  builders.khwarazm = function () {
    return bg(TEAL) +
      '<rect x="10" y="10" width="280" height="180" fill="none" stroke="' + GOLD + '" stroke-width="4"/>' +
      crescent(126, 100, 1.0, GOLD) + star8(205, 100, 26, GOLD);
  };

  builders.jalayirids = function () {
    return bg(BLACK) +
      '<rect x="10" y="10" width="280" height="180" fill="none" stroke="' + GOLD2 + '" stroke-width="4"/>' +
      crescent(108, 102, 0.72, GOLD2) + tamga(178, 102, 0.92, GOLD2);
  };

  builders.muzaffarids = function () {
    return bg(BLUE) +
      crescent(132, 102, 1.05, GOLD) + star8(205, 96, 25, GOLD);
  };

  builders.kartids = function () {
    var g = bg(PURPLE);
    g += '<g transform="translate(150,100)">';
    for (var i = 0; i < 8; i++) {
      g += '<ellipse cx="0" cy="-34" rx="11" ry="22" fill="' + GOLD + '" transform="rotate(' + (i * 45) + ')"/>';
    }
    g += '<circle r="22" fill="' + PURPLE + '"/><circle r="22" fill="none" stroke="' + GOLD + '" stroke-width="6"/><circle r="6" fill="' + GOLD + '"/>';
    g += '</g>';
    return g;
  };

  builders.sarbadars = function () {
    return bg(GREEN) +
      crescent(150, 92, 1.18, '#c8102e') +
      '<rect x="145" y="26" width="10" height="104" rx="3" fill="' + WHITE + '"/>' +
      '<polygon points="150,16 160,34 140,34" fill="' + WHITE + '"/>' +
      '<rect x="120" y="126" width="60" height="9" rx="4" fill="' + GOLD + '"/>' +
      '<rect x="146" y="135" width="8" height="34" rx="3" fill="' + GOLD + '"/>' +
      '<circle cx="150" cy="173" r="8" fill="' + GOLD + '"/>';
  };

  builders.mamluk = function () {
    return bg(YELLOW) + crescent(150, 100, 1.35, BLUE);
  };

  builders.ottoman = function () {
    return bg('#b91c1c') + crescent(150, 100, 1.35, WHITE);
  };

  builders.byzantium = function () {
    var g = bg('#8b1a1a');
    g += '<rect x="138" y="26" width="24" height="148" fill="' + GOLD + '"/>';
    g += '<rect x="56" y="88" width="188" height="24" fill="' + GOLD + '"/>';
    g += '<g fill="' + GOLD + '" font-family="Georgia, \'Times New Roman\', serif" font-weight="bold" font-size="46" text-anchor="middle">';
    g += '<text x="88" y="76">B</text><text x="212" y="76">B</text>';
    g += '<text x="88" y="162">B</text><text x="212" y="162">B</text>';
    g += '</g>';
    return g;
  };

  builders.trebizond = function () {
    var g = bg('#8f1d1d');
    g += '<rect x="10" y="10" width="280" height="180" fill="none" stroke="' + GOLD + '" stroke-width="4"/>';
    g += singleEagle(150, 104, 1.22, GOLD, '#f6e2ae');
    return g;
  };

  builders.bulgaria = function () {
    var g = bg(PAPER);
    g += '<g fill="#c8102e">';
    g += '<path d="M96 58 L124 58 L124 74 L110 82 L124 90 L110 98 L124 106 L124 132 L96 132 Z"/>';
    g += '<path d="M204 58 L176 58 L176 74 L190 82 L176 90 L190 98 L176 106 L176 132 L204 132 Z"/>';
    g += '<polygon points="146,150 146,54 158,32 170,54 170,150"/>';
    g += '<polygon points="124,70 134,60 162,102 152,112"/>';
    g += '<rect x="96" y="132" width="108" height="16"/>';
    g += '</g>';
    return g;
  };

  builders.serbia = function () {
    return bg('#f2dfae') + doubleEagle(150, 104, 1.28, '#c8102e', '#e2b13c');
  };

  builders.georgia = function () {
    var g = bg(PAPER);
    g += '<g fill="' + RED + '">';
    g += '<rect x="134" y="24" width="32" height="152"/>';
    g += '<rect x="28" y="84" width="244" height="32"/>';
    var cs = [[74, 50], [226, 50], [74, 150], [226, 150]];
    for (var i = 0; i < cs.length; i++) {
      g += '<rect x="' + (cs[i][0] - 6) + '" y="' + (cs[i][1] - 19) + '" width="12" height="38"/>';
      g += '<rect x="' + (cs[i][0] - 19) + '" y="' + (cs[i][1] - 6) + '" width="38" height="12"/>';
    }
    g += '</g>';
    return g;
  };

  builders.shirvan = function () {
    return bg('#1b3a6b') + crescent(128, 102, 1.0, GOLD) + star8(203, 100, 25, GOLD);
  };

  builders.cyprus = function () {
    return bg(WHITE) + crown(150, 40, 0.8, GOLD) + lionRampant(150, 112, 1.15, '#c8102e');
  };

  builders.hospitaller = function () {
    var g = bg('#a51f1f');
    g += '<g transform="translate(150,100) scale(1.35)" fill="' + WHITE + '">';
    for (var i = 0; i < 4; i++) {
      g += '<path d="M-9 0 L-22 -48 L-13 -38 L-7 -50 L-2 -42 L0 -52 L2 -42 L7 -50 L13 -38 L22 -48 L9 0 Z" transform="rotate(' + (i * 90) + ')"/>';
    }
    g += '</g>';
    return g;
  };

  builders.hungary = function () {
    var g = bg(CRIMSON);
    for (var i = 0; i < 4; i++) {
      g += '<rect x="0" y="' + (i * 50 + 25) + '" width="300" height="25" fill="' + WHITE + '"/>';
    }
    /* yashil uch tepalik */
    g += '<g fill="#2f7d4a"><ellipse cx="150" cy="168" rx="62" ry="22"/><ellipse cx="112" cy="172" rx="34" ry="18"/><ellipse cx="188" cy="172" rx="34" ry="18"/></g>';
    /* oltin ikki xoch */
    g += '<g fill="' + GOLD + '"><rect x="144" y="42" width="12" height="120"/><rect x="124" y="62" width="52" height="10"/><rect x="112" y="84" width="76" height="12"/></g>';
    g += '<polygon points="150,28 162,46 150,44 138,46" fill="' + GOLD + '"/>';
    return g;
  };

  builders.poland = function () {
    return bg(CRIMSON) + crown(150, 36, 0.95, GOLD) + singleEagle(150, 114, 1.05, WHITE, GOLD);
  };

  builders.lithuania = function () {
    var g = bg(CRIMSON);
    g += '<g fill="' + WHITE + '">';
    /* ot */
    g += '<path d="M78 128 C84 108 104 100 128 102 L176 96 C192 94 202 100 206 112 L214 140 L226 158 L212 160 L200 138 L188 162 L174 160 L182 134 L150 136 L136 164 L122 162 L130 136 L110 140 L96 164 L82 162 L96 132 Z"/>';
    /* ot boshi va bo‘yni */
    g += '<path d="M104 112 C96 100 96 86 104 76 L112 62 L122 70 L112 86 L118 100 L132 102 Z"/>';
    /* dumi */
    g += '<path d="M206 108 C222 100 236 104 242 116 L232 116 C226 112 218 114 208 120 Z"/>';
    /* chavandoz */
    g += '<circle cx="156" cy="62" r="11"/>';
    g += '<path d="M148 72 L166 70 L174 96 L162 112 L142 108 L138 88 Z"/>';
    /* ko‘tarilgan qo‘l va qilich */
    g += '<path d="M164 76 L184 60 L190 64 L174 84 Z"/>';
    g += '<path d="M180 60 L206 26 L212 30 L190 66 Z"/>';
    g += '<rect x="176" y="58" width="24" height="6" transform="rotate(-50 176 58)"/>';
    /* qalqon */
    g += '<path d="M136 86 L156 84 L158 108 L146 118 L134 108 Z" fill="#c8102e"/>';
    g += '<path d="M140 86 V112 M146 84 V116 M152 84 V116 M136 96 H158 M136 104 H156" stroke="' + GOLD + '" stroke-width="2.5" fill="none"/>';
    g += '</g>';
    return g;
  };

  builders.teutonic = function () {
    return bg(WHITE) + '<rect x="130" y="0" width="40" height="200" fill="#141210"/><rect x="0" y="80" width="300" height="40" fill="#141210"/>';
  };

  builders.hre = function () {
    return bg(GOLD) + doubleEagle(150, 104, 1.3, BLACK, '#f6f1e4');
  };

  builders.austria = function () {
    return bg(CRIMSON) + '<rect x="0" y="67" width="300" height="66" fill="' + WHITE + '"/>';
  };

  builders.papal = function () {
    var g = bg('#b91c1c');
    g += key(150, 118, 1.05, 42, GOLD) + key(150, 118, 1.05, -42, GOLD);
    /* tiara */
    g += '<g fill="' + WHITE + '" stroke="' + GOLD + '" stroke-width="3">';
    g += '<path d="M126 78 C126 52 140 34 150 26 C160 34 174 52 174 78 Z"/>';
    g += '<path d="M122 78 H178 L174 66 H126 Z"/>';
    g += '</g>';
    g += '<rect x="124" y="56" width="52" height="5" fill="' + GOLD + '"/><rect x="131" y="44" width="38" height="5" fill="' + GOLD + '"/>';
    return g;
  };

  builders.naples = function () {
    return bg(BLUE) + fleur(105, 76, 1.25, GOLD) + fleur(195, 76, 1.25, GOLD) + fleur(150, 142, 1.25, GOLD);
  };

  builders.venice = function () {
    var g = bg(MAROON);
    g += '<g fill="' + GOLD + '">';
    /* qanot */
    g += '<path d="M128 92 C120 56 142 26 188 18 C176 34 172 44 176 52 C190 42 206 38 222 40 C204 52 196 62 196 72 C208 66 220 66 232 72 C214 78 204 88 200 98 Z"/>';
    /* tana */
    g += '<path d="M64 104 C80 92 104 86 132 88 C160 90 184 96 202 108 L206 128 L188 132 L180 152 L166 150 L170 130 L128 132 L118 154 L104 152 L110 130 L82 132 L72 148 L60 146 L68 128 C62 120 60 112 64 104 Z"/>';
    /* bosh va yelka */
    g += '<path d="M64 104 C52 96 44 96 34 102 L42 112 L30 118 L46 120 C54 126 66 126 76 118 Z"/>';
    /* kitob */
    g += '<rect x="48" y="128" width="46" height="34" rx="4" fill="' + WHITE + '" stroke="' + GOLD + '" stroke-width="4"/>';
    g += '<rect x="69" y="128" width="4" height="34" fill="' + GOLD + '"/>';
    /* dumi */
    g += '<path d="M200 112 C224 110 240 124 236 146 C232 134 220 128 206 132 Z"/>';
    g += '</g>';
    return g;
  };

  builders.genoa = function () {
    return bg(WHITE) + '<rect x="128" y="0" width="44" height="200" fill="' + CRIMSON + '"/><rect x="0" y="78" width="300" height="44" fill="' + CRIMSON + '"/>';
  };

  builders.france = function () {
    return bg('#1f4fbf') + fleur(106, 72, 1.3, GOLD) + fleur(194, 72, 1.3, GOLD) + fleur(150, 138, 1.3, GOLD);
  };

  builders.england = function () {
    return bg(WHITE) + '<rect x="130" y="0" width="40" height="200" fill="' + CRIMSON + '"/><rect x="0" y="80" width="300" height="40" fill="' + CRIMSON + '"/>';
  };

  builders.scotland = function () {
    var g = bg('#f2c94c');
    g += lionRampant(150, 112, 1.25, '#c8102e', null);
    g += '<rect x="12" y="12" width="276" height="176" fill="none" stroke="#c8102e" stroke-width="5"/>';
    g += '<rect x="24" y="24" width="252" height="152" fill="none" stroke="#c8102e" stroke-width="3"/>';
    return g;
  };

  builders.castile = function () {
    var g = bg(WHITE);
    /* choraklar */
    g += '<rect x="0" y="0" width="150" height="100" fill="#a51f1f"/>';
    g += '<rect x="150" y="100" width="150" height="100" fill="#a51f1f"/>';
    g += castle(75, 52, 1.05, GOLD, '#7a1010');
    g += castle(225, 152, 1.05, GOLD, '#7a1010');
    g += lionRampant(225, 52, 0.62, '#c8102e', GOLD);
    g += lionRampant(75, 152, 0.62, '#c8102e', GOLD);
    return g;
  };

  builders.aragon = function () {
    var g = bg('#f2c94c');
    for (var i = 0; i < 4; i++) g += '<rect x="' + (54 + i * 52) + '" y="0" width="26" height="200" fill="#c8102e"/>';
    return g;
  };

  builders.portugal = function () {
    var g = bg(WHITE);
    g += '<rect x="0" y="0" width="300" height="200" fill="none" stroke="#c8102e" stroke-width="20"/>';
    /* oltin qal’alar */
    var cs = [[40, 40], [150, 30], [260, 40], [40, 160], [150, 170], [260, 160], [30, 100], [270, 100]];
    for (var i = 0; i < cs.length; i++) {
      g += '<rect x="' + (cs[i][0] - 8) + '" y="' + (cs[i][1] - 8) + '" width="16" height="16" fill="' + GOLD + '"/>';
      g += '<rect x="' + (cs[i][0] - 3) + '" y="' + (cs[i][1] - 13) + '" width="3" height="6" fill="' + GOLD + '"/><rect x="' + (cs[i][0] + 2) + '" y="' + (cs[i][1] - 13) + '" width="3" height="6" fill="' + GOLD + '"/>';
    }
    /* ko‘k qalqonchalar */
    var qs = [[150, 62], [150, 138], [112, 100], [188, 100], [150, 100]];
    for (var j = 0; j < qs.length; j++) {
      g += '<path d="M' + (qs[j][0] - 16) + ' ' + (qs[j][1] - 20) + ' h32 v24 c0 12 -16 20 -16 20 s-16 -8 -16 -20 Z" fill="#1e3a8a"/>';
      g += '<circle cx="' + qs[j][0] + '" cy="' + (qs[j][1] - 2) + '" r="3" fill="' + WHITE + '"/>';
    }
    return g;
  };

  builders.navarre = function () {
    var g = bg('#b91c1c');
    g += '<g stroke="' + GOLD + '" stroke-width="5" fill="none">';
    for (var i = 1; i <= 5; i++) {
      g += '<line x1="' + (i * 50) + '" y1="0" x2="' + (i * 50) + '" y2="200"/>';
      g += '<line x1="0" y1="' + (i * 33.3) + '" x2="300" y2="' + (i * 33.3) + '"/>';
    }
    g += '<line x1="0" y1="0" x2="300" y2="200"/><line x1="300" y1="0" x2="0" y2="200"/>';
    g += '</g><g fill="' + GOLD + '" stroke="#7a1a12" stroke-width="2">';
    var pts = [[50, 33], [100, 66], [150, 100], [200, 133], [250, 166], [50, 100], [100, 100], [200, 100], [250, 100], [150, 33], [150, 166], [100, 33], [200, 66], [100, 133], [200, 133], [150, 66], [150, 133]];
    for (var k = 0; k < pts.length; k++) g += '<circle cx="' + pts[k][0] + '" cy="' + pts[k][1] + '" r="6"/>';
    g += '</g>';
    g += '<rect x="6" y="6" width="288" height="188" fill="none" stroke="' + GOLD + '" stroke-width="10"/>';
    return g;
  };

  builders.granada = function () {
    return bg('#a51f1f') + crescent(144, 100, 1.18, GOLD) + star8(218, 100, 22, GOLD);
  };

  builders.denmark = function () {
    return bg(CRIMSON) + '<rect x="112" y="0" width="34" height="200" fill="' + WHITE + '"/><rect x="0" y="82" width="300" height="36" fill="' + WHITE + '"/>';
  };

  builders.sweden = function () {
    return bg(SKY) + '<rect x="112" y="0" width="34" height="200" fill="#f2c94c"/><rect x="0" y="82" width="300" height="36" fill="#f2c94c"/>';
  };

  builders.hafsid = function () {
    return bg(WHITE) + crescent(150, 100, 1.35, BLUE);
  };

  builders.delhi = function () {
    return bg('#8f9aa8') + '<rect x="132" y="0" width="36" height="200" fill="#141210"/>';
  };

  builders.bahmani = function () {
    return bg(WHITE) +
      '<rect x="8" y="8" width="284" height="184" fill="none" stroke="' + GOLD + '" stroke-width="5"/>' +
      crescent(150, 100, 1.3, '#1f6f78');
  };

  builders.vijayanagara = function () {
    var g = bg('#e8b323');
    /* quyosh */
    g += '<g transform="translate(150,76)" fill="#c8102e">';
    for (var i = 0; i < 12; i++) {
      g += '<polygon points="0,-30 -8,-56 0,-48 8,-56" transform="rotate(' + (i * 30) + ')"/>';
    }
    g += '<circle r="28"/></g>';
    g += crescent(150, 142, 0.62, '#c8102e', -90);
    return g;
  };

  builders.yuan = function () {
    return bg(PAPER) +
      crescent(96, 62, 0.66, RED, -90) +
      crescent(204, 62, 0.66, RED, -90) +
      crescent(150, 136, 0.66, RED, -90);
  };

  builders.timur = function () {
    var g = bg(PAPER);
    /* qizil tishli yalov */
    g += '<polygon points="58,30 290,30 272,52 246,46 262,70 232,66 250,92 214,86 236,114 210,112 232,142 204,138 222,168 58,168" fill="#c8102e"/>';
    /* qora tug‘ (yakkahokim belgisi) */
    g += '<g fill="none" stroke="#141210" stroke-linecap="round">';
    g += '<path d="M70 18 C92 44 56 70 80 98 C100 122 64 146 76 178" stroke-width="12"/>';
    g += '<path d="M84 20 C104 48 74 76 96 104 C112 128 84 152 92 180" stroke-width="8"/>';
    g += '<path d="M58 24 C74 52 44 78 62 108 C76 132 48 154 58 176" stroke-width="7"/>';
    g += '</g>';
    /* oltin yarim oy va shar */
    g += crescent(62, 34, 0.42, GOLD, -90) + '<circle cx="56" cy="34" r="8" fill="' + GOLD + '"/>';
    return g;
  };

  /* Public API */
  window.FLAG_BUILDERS = builders;
  var cache = {};
  window.getFlagInner = function (id) {
    if (!builders[id]) return bg('#334455');
    if (!cache[id]) cache[id] = builders[id]();
    return cache[id];
  };
  window.getFlagSvg = function (id, cls) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200" class="' + (cls || 'flag-svg') + '" aria-hidden="true">' + window.getFlagInner(id) + '</svg>';
  };
})();
