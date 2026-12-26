/* 1360 — Tarix xaritasi: «Skillar» bo‘limi
   Amir Temur o‘yinidagi qahramon (feruza libos, oltin zirh, toj-dubulga) asosida
   har xil kiyimdagi personajlarning SVG rasmlari va ularning skillari. */
(function () {
  'use strict';

  var SKIN = '#e3ac7e';
  var SKIN_D = '#c48c60';
  var SKIN_L = '#f2c79b';
  var INK = '#241710';
  var GOLD = '#d4a347';
  var GOLD_L = '#f7df9b';
  var GOLD_D = '#8f6220';
  var STEEL = '#9aa6b2';
  var STEEL_L = '#d7e0e8';
  var STEEL_D = '#56616e';

  var ARMOR = {
    gold: { base: '#d4a347', light: '#f7df9b', mid: '#b98833', dark: '#8f6220' },
    steel: { base: '#8f9bab', light: '#d7e0e8', mid: '#74808f', dark: '#4f5a67' },
    dark: { base: '#3d4657', light: '#7c8aa0', mid: '#2c3546', dark: '#1b2230' },
    bronze: { base: '#a8743a', light: '#e3b477', mid: '#8c5c28', dark: '#6b4419' },
    leather: { base: '#8a5a2e', light: '#c08a55', mid: '#6f4620', dark: '#4f3115' }
  };

  /* ============================================================
     PERSONAJLAR
     ============================================================ */
  var HEROES = [
    {
      id: 'sohibqiron',
      name: 'Sohibqiron',
      alt: 'Amir Temur',
      outfit: 'Feruza libos',
      skill: 'Saltanat shavkati',
      weapon: 'Qilich va oltin qalqon',
      color: '#2e9bd6',
      desc: 'Asosiy qahramon kiyimi: feruza-ko‘k chopon, oltin ko‘krak zirhi, qizil kokilli toj-dubulga, oltin qalqon va qiyshiq qilich. O‘yinda Amir Temur aynan shu libosda boshlaydi.',
      skillDesc: 'Jang maydonida atrofga qo‘rquv soladi: dushmanlar bir zum chalkashib, himoyasi zaiflashadi.',
      o: {
        bg0: '#12395d', bg1: '#081829', accent: '#4fb6ec',
        tunic: '#154360', tunicDark: '#0a2a42', tunicLight: '#2a6d99',
        armor: 'gold', emblem: '#0f3a5c', gem: '#0f3a5c',
        cape: '#134a70', capeDark: '#0b2e48',
        head: { type: 'crownHelmet', plume: '#b3261e' },
        shield: { color: '#154360', rim: '#d4a347', boss: '#d4a347' },
        weapon: 'saber'
      }
    },
    {
      id: 'jangchi',
      name: 'Jangchi',
      alt: 'Qirmizi choponli botir',
      outfit: 'Qirmizi chopon',
      skill: 'Shiddatli zarba',
      weapon: 'Qilich va teri qalqon',
      color: '#e2584d',
      desc: 'Qirmizi chopon, po‘lat zirh va oq kokilli dubulga. Qo‘lida teri qalqon hamda og‘ir qilich — yaqin jangning ashaddiy ustasi.',
      skillDesc: 'Qilichni yelkadan tushiradi: bitta zarba bir necha dushmanni yiqitadi.',
      o: {
        bg0: '#4a1714', bg1: '#1d0908', accent: '#f0685c',
        tunic: '#8c231c', tunicDark: '#57120e', tunicLight: '#b9423a',
        armor: 'steel', emblem: '#d4a347', gem: '#8c231c',
        cape: '#5d1610', capeDark: '#3a0d0a',
        head: { type: 'spikeHelmet', plume: '#f5f0e6' },
        shield: { color: '#7a4a24', rim: '#9aa6b2', boss: '#d4a347' },
        weapon: 'saber'
      }
    },
    {
      id: 'bahodir',
      name: 'Bahodir',
      alt: 'Po‘lat zirhli qo‘riqchi',
      outfit: 'Ko‘k po‘lat zirh',
      skill: 'Temir iroda',
      weapon: 'Qilich va ko‘k qalqon',
      color: '#57a7dd',
      desc: 'Ko‘k chopon ustidan og‘ir po‘lat zirh, yelkalarida keng po‘lat yopinchalar, dubulg‘asi bronza hoshiyali. Himoyada tengsiz og‘ir jangchi.',
      skillDesc: 'Temir iroda: zarbalar uning kuchini kamaytirib, qalqonini yanada mustahkam qiladi.',
      o: {
        bg0: '#143c5e', bg1: '#07192b', accent: '#62b4e8',
        tunic: '#1f618d', tunicDark: '#123c59', tunicLight: '#3b86b5',
        armor: 'steel', heavy: true, emblem: '#d4a347', gem: '#1f618d',
        cape: null,
        head: { type: 'spikeHelmet', plume: null, band: 'bronze', tail: '#2c3546' },
        shield: { color: '#154360', rim: '#9aa6b2', boss: '#d4a347' },
        weapon: 'saber'
      }
    },
    {
      id: 'suvoriy',
      name: 'Suvoriy',
      alt: 'Otliq sarkarda',
      outfit: 'Oltin sariq chopon',
      skill: 'Chopqir tulpor',
      weapon: 'Bayroqli nayza',
      color: '#e0a83c',
      desc: 'Oltin-sariq chopon, bronza zirh va qirmizi yopinchiq. Yonida qora tulpori, qo‘lida uch halqali temuriylar bayrog‘i ko‘tarilgan nayza.',
      skillDesc: 'Chopqir tulpor: jang maydonini bir zumda kesib o‘tib, orqadan kutilmagan zarba beradi.',
      o: {
        bg0: '#4d3612', bg1: '#1c1206', accent: '#f0bf5a',
        tunic: '#a0691f', tunicDark: '#6b4210', tunicLight: '#c98f3c',
        armor: 'bronze', emblem: '#f7df9b', gem: '#8c231c',
        cape: '#8c231c', capeDark: '#5a140f',
        head: { type: 'spikeHelmet', plume: null, band: 'gold', tail: '#f5f0e6' },
        shield: null,
        weapon: 'banner', flag: '#154360',
        horse: true
      }
    },
    {
      id: 'hukmdor',
      name: 'Hukmdor',
      alt: 'Toj va oltin libos',
      outfit: 'Oq saltanat libosi',
      skill: 'Adolat farmoni',
      weapon: 'Oltin hassa',
      color: '#f0c465',
      desc: 'Oq-sut rang chopon, zarhal ko‘krak zirhi, qirmizi yopinchiq va mo‘ynali toj. Saltanat kengashlari va tantanalar libosi.',
      skillDesc: 'Adolat farmoni: adolatli hukm atrofidagi qo‘shinlarning ruhini ko‘taradi.',
      o: {
        bg0: '#4a3418', bg1: '#1b1108', accent: '#f6d27a',
        tunic: '#efe1c2', tunicDark: '#b9a37a', tunicLight: '#fff6e2',
        armor: 'gold', emblem: '#8c231c', gem: '#8c231c',
        cape: '#8c1c2b', capeDark: '#56101a',
        head: { type: 'royalCrown', cap: '#f5e6c4', fur: '#4a3527', feather: '#fff8ea' },
        shield: null,
        weapon: 'staff'
      }
    },
    {
      id: 'mergan',
      name: 'Mergan',
      alt: 'Cho‘l kamondori',
      outfit: 'Zaytun libos',
      skill: 'Aniq o‘q',
      weapon: 'Kamon va o‘qlar',
      color: '#b7a94a',
      desc: 'Zaytun rang cho‘l libosi, yengil teri zirh, mo‘ynali qalpoq va kamon. Uzoq masofadan nishonga aniq uradigan mergan.',
      skillDesc: 'Aniq o‘q: kamondan otilgan o‘q nishonni chetlab o‘tib, eng ojiz joyiga tegadi.',
      o: {
        bg0: '#33401a', bg1: '#121807', accent: '#c8bb5c',
        tunic: '#5c6b2f', tunicDark: '#38421b', tunicLight: '#82924a',
        armor: 'leather', emblem: '#f7df9b', gem: '#5c6b2f',
        cape: '#3c4720', capeDark: '#232a11',
        head: { type: 'furHat', cap: '#5c6b2f', fur: '#6d5236', feather: '#f7df9b' },
        shield: null,
        weapon: 'bow', quiver: true
      }
    },
    {
      id: 'qorovul',
      name: 'Tungi qo‘riqchi',
      alt: 'Soyada yuruvchi',
      outfit: 'Qora tun',
      skill: 'Soyada yurish',
      weapon: 'Egri xanjar',
      color: '#8ea2c4',
      desc: 'Qora-kulrang tun, to‘q po‘lat zirh va qalqonsiz yengil kiyim. Yuzining pastki qismi niqob bilan yopilgan — tunda ko‘rinmas qo‘riqchi.',
      skillDesc: 'Soyada yurish: qorong‘ilikda ko‘rinmas bo‘lib, dushman orqasidan jimgina yaqinlashadi.',
      o: {
        bg0: '#1a2338', bg1: '#070b14', accent: '#7f95bb',
        tunic: '#1b2233', tunicDark: '#0b101b', tunicLight: '#34415c',
        armor: 'dark', emblem: '#c2d3ec', gem: '#8ea6d2',
        cape: '#0d1322', capeDark: '#060a13',
        head: { type: 'hood', cloth: '#161d2e', trim: '#7f95bb', mask: true },
        shield: null,
        weapon: 'dagger'
      }
    },
    {
      id: 'elchi',
      name: 'Elchi',
      alt: 'Saltanat vakili',
      outfit: 'Yashil yo‘l libosi',
      skill: 'Uch til',
      weapon: 'Oltin tamg‘ali hassa',
      color: '#4fbf8f',
      desc: 'Yashil chopon, zarhal kamar, oq salla va qo‘lida uchi oltin bilan bezalgan hassa. Uzoq mamlakatlarga yuboriladigan elchi libosi.',
      skillDesc: 'Uch til: har qanday hukmdor bilan muzokara olib borib, urushsiz kelishuvga erishadi.',
      o: {
        bg0: '#123a2c', bg1: '#071810', accent: '#58cf9d',
        tunic: '#1f6b4f', tunicDark: '#10402f', tunicLight: '#3b9372',
        armor: 'gold', emblem: '#0f3a2c', gem: '#1f6b4f',
        cape: '#154a37', capeDark: '#0b2a1f',
        head: { type: 'turban', cloth: '#f3ecdc', shadow: '#cdbf9f', jewel: '#1f6b4f' },
        shield: null,
        weapon: 'staff', staffGold: true
      }
    }
  ];

  /* ============================================================
     SVG QISMLARI
     ============================================================ */
  function defs(h) {
    var o = h.o, id = h.id;
    return '<defs>' +
      '<linearGradient id="hbg-' + id + '" x1="0" y1="0" x2="0" y2="1">' +
        '<stop offset="0" stop-color="' + o.bg0 + '"/><stop offset="1" stop-color="' + o.bg1 + '"/>' +
      '</linearGradient>' +
      '<radialGradient id="hglow-' + id + '" cx="0.5" cy="0.36" r="0.62">' +
        '<stop offset="0" stop-color="' + o.accent + '" stop-opacity="0.42"/>' +
        '<stop offset="1" stop-color="' + o.accent + '" stop-opacity="0"/>' +
      '</radialGradient>' +
      '<linearGradient id="hsteel-' + id + '" x1="0" y1="0" x2="1" y2="1">' +
        '<stop offset="0" stop-color="#f2f6fa"/><stop offset="0.5" stop-color="#b8c4d0"/><stop offset="1" stop-color="#7b8896"/>' +
      '</linearGradient>' +
      '<radialGradient id="horb-' + id + '" cx="0.4" cy="0.35" r="0.7">' +
        '<stop offset="0" stop-color="#ffe9a8"/><stop offset="0.6" stop-color="' + GOLD + '"/><stop offset="1" stop-color="' + GOLD_D + '"/>' +
      '</radialGradient>' +
    '</defs>';
  }

  function arch(o) {
    return '<g fill="none">' +
      '<path d="M34 330 L34 150 Q34 78 150 30 Q266 78 266 150 L266 330" stroke="' + o.accent + '" stroke-opacity="0.3" stroke-width="2.5"/>' +
      '<path d="M48 330 L48 154 Q48 90 150 46 Q252 90 252 154 L252 330" stroke="#e2b13c" stroke-opacity="0.42" stroke-width="1.6" stroke-dasharray="2 7" stroke-linecap="round"/>' +
      '<circle cx="150" cy="30" r="4" fill="' + GOLD + '" fill-opacity="0.8"/>' +
      '<path d="M20 330 L20 146 Q20 66 150 14 Q280 66 280 146 L280 330" stroke="#e2b13c" stroke-opacity="0.14" stroke-width="2"/>' +
    '</g>';
  }

  function cape(color, dark) {
    return '<path d="M86 198 Q46 240 30 330 L270 330 Q254 240 214 198 Q188 178 150 178 Q112 178 86 198 Z" fill="' + color + '" stroke="' + dark + '" stroke-width="2.5"/>' +
      '<path d="M72 238 Q58 280 54 330" stroke="' + dark + '" stroke-width="3" fill="none" opacity="0.65"/>' +
      '<path d="M228 238 Q242 280 246 330" stroke="' + dark + '" stroke-width="3" fill="none" opacity="0.65"/>';
  }

  function horse() {
    var coat = '#3b2310', coatD = '#24150a', coatL = '#5a3a20';
    var s = '<g transform="translate(-16,-54) scale(1.1)">';
    /* yopinchiq (egar) */
    s += '<path d="M6 400 Q14 300 52 286 Q90 282 104 306 L104 400 Z" fill="#154360" stroke="#0c2a44" stroke-width="2.5"/>';
    s += '<path d="M22 318 Q56 300 96 316" stroke="#d4a347" stroke-width="3" fill="none"/>';
    /* bo‘yin */
    s += '<path d="M12 400 Q20 280 58 226 L104 246 Q96 300 100 400 Z" fill="' + coat + '" stroke="' + coatD + '" stroke-width="2.5"/>';
    /* yele */
    s += '<path d="M60 224 L38 246 L54 246 L36 270 L56 268 L40 294 L64 288 L52 314 L74 304 L72 250 Z" fill="' + coatD + '"/>';
    /* bosh */
    s += '<path d="M58 222 Q62 194 86 186 L82 170 L96 186 Q122 190 142 220 Q150 240 132 248 Q110 250 96 236 Q74 240 58 222 Z" fill="' + coat + '" stroke="' + coatD + '" stroke-width="2.5"/>';
    s += '<path d="M88 188 L92 172 L100 188 Z" fill="' + coat + '"/>';
    /* yuz va ko‘z */
    s += '<path d="M110 244 Q128 250 142 234 Q146 226 142 218" fill="none" stroke="' + coatL + '" stroke-width="3" opacity="0.7"/>';
    s += '<circle cx="104" cy="212" r="3.4" fill="#120a05"/><circle cx="105" cy="211" r="1.1" fill="#fff3d6"/>';
    s += '<circle cx="132" cy="234" r="2.2" fill="' + coatD + '"/>';
    /* jilov */
    s += '<path d="M74 200 Q96 222 134 230" stroke="#d4a347" stroke-width="4" fill="none" stroke-linecap="round"/>';
    s += '<path d="M84 240 Q104 224 120 202" stroke="#d4a347" stroke-width="3" fill="none" stroke-linecap="round"/>';
    s += '<circle cx="96" cy="220" r="5" fill="#d4a347"/><circle cx="96" cy="220" r="2" fill="#8f6220"/>';
    s += '</g>';
    return s;
  }

  function emblem(type, pal, o) {
    var c = o.emblem || GOLD;
    if (type === 'star') {
      var pts = '';
      for (var i = 0; i < 16; i++) {
        var r = (i % 2 === 0) ? 15 : 6.5;
        var a = (Math.PI / 8) * i - Math.PI / 2;
        pts += (150 + Math.cos(a) * r).toFixed(1) + ',' + (246 + Math.sin(a) * r).toFixed(1) + ' ';
      }
      return '<polygon points="' + pts + '" fill="' + c + '"/><circle cx="150" cy="246" r="4" fill="' + pal.dark + '"/>';
    }
    /* Temuriylar uch halqasi */
    return '<g fill="none" stroke="' + c + '" stroke-width="3">' +
      '<circle cx="150" cy="234" r="8.5"/><circle cx="137" cy="254" r="8.5"/><circle cx="163" cy="254" r="8.5"/>' +
      '</g>' +
      '<g fill="' + pal.light + '" fill-opacity="0.55">' +
      '<circle cx="150" cy="231" r="1.6"/><circle cx="137" cy="251" r="1.6"/><circle cx="163" cy="251" r="1.6"/>' +
      '</g>';
  }

  function pauldron(cx, cy, pal, dir, heavy) {
    var s = '';
    var k = heavy ? 1.18 : 1;
    s += '<g transform="translate(' + cx + ',' + cy + ') scale(' + (dir * k) + ',' + k + ')">' +
      '<path d="M-6 -12 Q-26 -14 -30 8 Q-26 24 -4 24 Q8 14 8 -2 Z" fill="' + pal.mid + '" stroke="' + pal.dark + '" stroke-width="2.2"/>' +
      '<path d="M-22 -2 Q-26 10 -14 18" stroke="' + pal.light + '" stroke-width="3" fill="none" opacity="0.75"/>' +
      '<path d="M-28 8 Q-18 26 2 26 L4 33 Q-22 34 -34 14 Z" fill="' + pal.dark + '"/>' +
      '<circle cx="-14" cy="4" r="2.4" fill="' + GOLD_L + '"/>' +
    '</g>';
    return s;
  }

  /* --- Bosh kiyimlari --- */
  function headBack(o, pal) {
    var hd = o.head, s = '';
    if (hd.type === 'spikeHelmet' || hd.type === 'crownHelmet') {
      var p = hd.band === 'bronze' ? ARMOR.bronze : (hd.band === 'dark' ? ARMOR.dark : ARMOR.steel);
      /* dubulg‘a ostidagi zanjirli to‘r */
      s += '<path d="M112 104 Q104 142 120 170 L132 162 Q122 138 126 106 Z" fill="' + p.dark + '" stroke="' + p.dark + '" stroke-width="2"/>';
      s += '<path d="M188 104 Q196 142 180 170 L168 162 Q178 138 174 106 Z" fill="' + p.dark + '" stroke="' + p.dark + '" stroke-width="2"/>';
      s += '<path d="M113 120 L125 120 M114 132 L126 132 M116 144 L128 144 M118 156 L130 156 M187 120 L175 120 M186 132 L174 132 M184 144 L172 144 M182 156 L170 156" stroke="' + p.light + '" stroke-width="1.6" opacity="0.45"/>';
    }
    if (hd.type === 'hood') {
      s += '<path d="M102 134 Q92 48 150 38 Q208 48 198 134 L192 168 Q178 158 178 126 Q170 94 150 92 Q130 94 122 126 Q122 158 108 168 Z" fill="' + hd.cloth + '" stroke="#05080f" stroke-width="2.5"/>';
      s += '<path d="M100 120 Q94 52 150 42" stroke="' + hd.trim + '" stroke-width="2" fill="none" opacity="0.55"/>';
    }
    if (hd.type === 'turban') {
      s += '<path d="M110 98 Q104 62 132 46 Q150 28 172 46 Q200 60 190 98 L182 112 L118 112 Z" fill="' + hd.shadow + '"/>';
      /* salla orqasidagi quyruq */
      s += '<path d="M178 62 Q204 78 200 118 Q194 100 184 92 Z" fill="' + hd.cloth + '" stroke="' + hd.shadow + '" stroke-width="2"/>';
    }
    if (hd.type === 'royalCrown') {
      /* mo‘yna ostidagi soch */
      s += '<path d="M118 106 Q112 128 118 150 L126 132 Z" fill="#2a1c12"/><path d="M182 106 Q188 128 182 150 L174 132 Z" fill="#2a1c12"/>';
    }
    return s;
  }

  function face(o) {
    var hd = o.head;
    var s = '';
    /* quloqlar */
    s += '<circle cx="119" cy="128" r="6.5" fill="' + SKIN + '" stroke="' + SKIN_D + '" stroke-width="1.6"/>';
    s += '<circle cx="181" cy="128" r="6.5" fill="' + SKIN + '" stroke="' + SKIN_D + '" stroke-width="1.6"/>';
    /* yuz */
    s += '<path d="M120 104 Q120 80 150 78 Q180 80 180 104 L179 134 Q177 158 150 166 Q123 158 121 134 Z" fill="' + SKIN + '"/>';
    s += '<path d="M168 92 Q180 102 180 126 Q177 154 150 165 Q168 152 171 128 Q172 108 168 92 Z" fill="' + SKIN_D + '" opacity="0.45"/>';
    s += '<path d="M128 97 Q150 90 172 97" stroke="' + SKIN_L + '" stroke-width="3" fill="none" opacity="0.55"/>';
    /* qoshlar */
    s += '<path d="M128 120 Q136 114 146 118" stroke="' + INK + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
    s += '<path d="M172 120 Q164 114 154 118" stroke="' + INK + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
    /* ko‘zlar */
    s += '<ellipse cx="137" cy="128" rx="5.6" ry="3.2" fill="#fff8ec"/><circle cx="137.6" cy="128" r="2.4" fill="#3a2416"/><circle cx="138.4" cy="127.2" r="0.8" fill="#fff"/>';
    s += '<ellipse cx="163" cy="128" rx="5.6" ry="3.2" fill="#fff8ec"/><circle cx="162.4" cy="128" r="2.4" fill="#3a2416"/><circle cx="163.2" cy="127.2" r="0.8" fill="#fff"/>';
    /* burun */
    s += '<path d="M150 124 L146.5 140 Q150 144 153.5 140" stroke="' + SKIN_D + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
    /* mo‘ylab */
    s += '<path d="M131 146 Q141 138 150 144 Q159 138 169 146 Q160 151 150 148 Q140 151 131 146 Z" fill="' + INK + '"/>';
    /* soqol */
    var long = hd.type !== 'hood';
    if (long) {
      s += '<path d="M123 136 Q124 158 140 166 Q146 172 150 182 Q154 172 160 166 Q176 158 177 136 Q172 151 160 153 Q150 157 140 153 Q128 151 123 136 Z" fill="' + INK + '"/>';
      s += '<path d="M142 158 Q150 164 158 158" stroke="#4a3527" stroke-width="2" fill="none" opacity="0.7"/>';
    } else {
      s += '<path d="M123 136 Q124 156 138 162 Q144 166 150 172 Q156 166 162 162 Q176 156 177 136 Q172 149 160 151 Q150 155 140 151 Q128 149 123 136 Z" fill="' + INK + '"/>';
    }
    return s;
  }

  function headFront(o, pal, h) {
    var hd = o.head, id = h.id, s = '';
    if (hd.type === 'crownHelmet') {
      s += '<path d="M117 108 Q115 60 150 50 Q185 60 183 108 Z" fill="' + GOLD + '"/>';
      s += '<path d="M126 106 Q125 70 150 58" stroke="' + GOLD_L + '" stroke-width="5" fill="none" opacity="0.6" stroke-linecap="round"/>';
      s += '<path d="M150 50 L150 106 M136 54 Q130 76 131 104 M164 54 Q170 76 169 104" stroke="' + GOLD_D + '" stroke-width="1.6" fill="none" opacity="0.6"/>';
      /* peshlik */
      s += '<rect x="113" y="95" width="74" height="13" rx="6.5" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="2"/>';
      s += '<circle cx="124" cy="101.5" r="2" fill="#fff3c4"/><circle cx="140" cy="101.5" r="2" fill="#fff3c4"/><circle cx="160" cy="101.5" r="2" fill="#fff3c4"/><circle cx="176" cy="101.5" r="2" fill="#fff3c4"/>';
      /* burun himoyasi */
      s += '<path d="M145 106 L155 106 L152.5 127 L150 132 L147.5 127 Z" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="1.6"/>';
      /* tepa nayzasi */
      s += '<circle cx="150" cy="49" r="7.5" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="2"/>';
      s += '<path d="M150 12 L158 44 L142 44 Z" fill="' + GOLD_L + '" stroke="' + GOLD_D + '" stroke-width="1.8"/><circle cx="150" cy="11" r="4" fill="' + GOLD + '"/>';
      /* kokil */
      if (hd.plume) {
        s += '<path d="M152 24 Q190 12 214 44 Q194 38 184 54 Q174 32 150 32 Z" fill="' + hd.plume + '"/>';
        s += '<path d="M160 28 Q186 24 202 40" stroke="#f08a7a" stroke-width="2.5" fill="none" opacity="0.55" stroke-linecap="round"/>';
      }
    } else if (hd.type === 'spikeHelmet') {
      var bp = hd.band === 'bronze' ? ARMOR.bronze : (hd.band === 'dark' ? ARMOR.dark : ARMOR.steel);
      s += '<path d="M116 108 Q113 66 150 40 Q187 66 184 108 Z" fill="url(#hsteel-' + id + ')"/>';
      s += '<path d="M128 106 Q126 72 150 50" stroke="#ffffff" stroke-width="4.5" fill="none" opacity="0.55" stroke-linecap="round"/>';
      s += '<path d="M150 42 L150 106 M134 48 Q127 74 128 104 M166 48 Q173 74 172 104" stroke="' + STEEL_D + '" stroke-width="1.6" fill="none" opacity="0.6"/>';
      s += '<rect x="112" y="95" width="76" height="12" rx="6" fill="' + bp.base + '" stroke="' + bp.dark + '" stroke-width="2"/>';
      s += '<circle cx="124" cy="101" r="2" fill="' + GOLD_L + '"/><circle cx="141" cy="101" r="2" fill="' + GOLD_L + '"/><circle cx="159" cy="101" r="2" fill="' + GOLD_L + '"/><circle cx="176" cy="101" r="2" fill="' + GOLD_L + '"/>';
      s += '<path d="M146 105 L154 105 L152 126 L150 130 L148 126 Z" fill="' + bp.base + '" stroke="' + bp.dark + '" stroke-width="1.6"/>';
      /* tepa nayzasi */
      s += '<path d="M136 44 Q150 30 164 44 L158 54 L142 54 Z" fill="' + bp.mid + '" stroke="' + bp.dark + '" stroke-width="2"/>';
      s += '<path d="M150 12 L157 40 L143 40 Z" fill="' + bp.light + '" stroke="' + bp.dark + '" stroke-width="1.8"/><circle cx="150" cy="11" r="3.6" fill="' + bp.base + '"/>';
      if (hd.plume) {
        s += '<path d="M150 26 Q182 8 206 36 Q188 34 178 48 Q168 26 148 36 Z" fill="' + hd.plume + '"/>';
      }
      if (hd.tail) {
        s += '<path d="M142 40 Q120 54 112 86 Q122 72 132 76 Q132 56 146 50 Z" fill="' + hd.tail + '" stroke="#00000033" stroke-width="1.5"/>';
        s += '<path d="M136 52 Q122 64 118 82" stroke="#ffffff" stroke-width="1.6" fill="none" opacity="0.3"/>';
      }
    } else if (hd.type === 'turban') {
      s += '<path d="M110 98 Q102 64 132 48 Q150 30 172 46 Q200 60 190 98 Q180 86 150 86 Q120 86 110 98 Z" fill="' + hd.cloth + '" stroke="' + hd.shadow + '" stroke-width="2.5"/>';
      s += '<path d="M116 78 Q150 64 184 78 M124 64 Q150 52 176 64 M136 48 Q152 42 166 50" stroke="' + hd.shadow + '" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>';
      s += '<ellipse cx="154" cy="38" rx="13" ry="9" fill="' + hd.cloth + '" stroke="' + hd.shadow + '" stroke-width="2.2" transform="rotate(-14 154 38)"/>';
      s += '<circle cx="150" cy="82" r="7" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="2"/><circle cx="150" cy="82" r="3" fill="' + (hd.jewel || '#154360') + '"/>';
    } else if (hd.type === 'furHat') {
      s += '<path d="M117 94 Q116 54 150 44 Q184 54 183 94 Z" fill="' + hd.cap + '" stroke="#00000033" stroke-width="2"/>';
      s += '<path d="M132 52 Q126 70 128 92 M168 52 Q174 70 172 92" stroke="#ffffff" stroke-width="2" opacity="0.22" fill="none"/>';
      if (hd.feather) {
        s += '<path d="M160 46 Q192 12 216 20 Q202 32 206 52 Q188 32 164 54 Z" fill="' + hd.feather + '" stroke="#00000030" stroke-width="1.5"/>';
        s += '<path d="M166 48 Q190 30 208 24" stroke="#00000030" stroke-width="1.5" fill="none"/>';
      }
      /* mo‘yna hoshiya */
      s += '<path d="M108 88 Q150 72 192 88 L190 112 Q150 98 110 112 Z" fill="' + hd.fur + '" stroke="#2a1a0e" stroke-width="2.4" stroke-linejoin="round"/>';
      s += '<path d="M118 90 Q150 80 182 90 M116 100 Q150 90 184 100" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.16"/>';
      s += '<circle cx="150" cy="96" r="6.5" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="2"/><circle cx="150" cy="96" r="2.5" fill="' + (hd.jewel || '#8c231c') + '"/>';
    } else if (hd.type === 'royalCrown') {
      /* bosh kiyim osti */
      s += '<path d="M120 96 Q124 60 150 52 Q176 60 180 96 Z" fill="' + hd.cap + '" stroke="#00000025" stroke-width="2"/>';
      /* mo‘yna */
      s += '<path d="M112 96 Q150 84 188 96 L190 110 Q150 98 110 110 Z" fill="' + hd.fur + '" stroke="#2a1a0e" stroke-width="2.4"/>';
      /* toj */
      s += '<path d="M120 92 L120 66 L131 80 L140 54 L150 76 L160 54 L169 80 L180 66 L180 92 Q150 84 120 92 Z" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="2.2" stroke-linejoin="round"/>';
      s += '<path d="M120 86 Q150 78 180 86" stroke="' + GOLD_L + '" stroke-width="2.5" fill="none" opacity="0.8"/>';
      s += '<circle cx="140" cy="62" r="3.4" fill="#b3261e"/><circle cx="150" cy="80" r="3.8" fill="#1f6fa8"/><circle cx="160" cy="62" r="3.4" fill="#1f6b4f"/><circle cx="131" cy="84" r="2.6" fill="#f7df9b"/><circle cx="169" cy="84" r="2.6" fill="#f7df9b"/>';
      if (hd.feather) {
        s += '<path d="M166 46 Q196 12 218 20 Q204 34 208 54 Q190 34 170 56 Z" fill="' + hd.feather + '" stroke="#00000030" stroke-width="1.5"/>';
        s += '<path d="M172 50 Q196 32 212 24" stroke="#c9bda4" stroke-width="1.5" fill="none"/>';
      }
    } else if (hd.type === 'hood') {
      /* qalpoq oldi hoshiyasi */
      s += '<path d="M110 112 Q114 60 150 54 Q186 60 190 112 Q178 92 150 90 Q122 92 110 112 Z" fill="' + hd.cloth + '" stroke="#05080f" stroke-width="2.2"/>';
      s += '<path d="M114 108 Q120 66 150 60 Q180 66 186 108" stroke="' + hd.trim + '" stroke-width="2" fill="none" opacity="0.6"/>';
      s += '<path d="M110 112 Q104 146 118 172 L130 162 Q120 140 124 114 Z" fill="' + hd.cloth + '" stroke="#05080f" stroke-width="2.2"/>';
      s += '<path d="M190 112 Q196 146 182 172 L170 162 Q180 140 176 114 Z" fill="' + hd.cloth + '" stroke="#05080f" stroke-width="2.2"/>';
      if (hd.mask) {
        s += '<path d="M122 140 Q150 148 178 140 Q176 160 150 167 Q124 160 122 140 Z" fill="' + hd.cloth + '" stroke="#05080f" stroke-width="2"/>';
        s += '<path d="M130 150 Q150 156 170 150" stroke="' + hd.trim + '" stroke-width="1.8" fill="none" opacity="0.6"/>';
        /* niqob ustidagi tamg‘a */
        s += '<circle cx="150" cy="153" r="3.6" fill="none" stroke="' + hd.trim + '" stroke-width="1.6"/>';
      }
    }
    return s;
  }

  function shield(o) {
    var cx = 64, cy = 266, r = 44;
    var s = '<g>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + o.color + '" stroke="' + o.rim + '" stroke-width="7"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 11) + '" fill="none" stroke="' + o.rim + '" stroke-width="2" opacity="0.75"/>';
    s += '<path d="M' + (cx - 30) + ' ' + (cy - 16) + ' Q' + (cx - 16) + ' ' + (cy - 36) + ' ' + (cx + 8) + ' ' + (cy - 36) + '" stroke="#ffffff" stroke-width="3.5" fill="none" opacity="0.25" stroke-linecap="round"/>';
    /* halqalar tamg‘asi */
    s += '<g fill="none" stroke="' + o.rim + '" stroke-width="2.4" opacity="0.95">' +
      '<circle cx="' + cx + '" cy="' + (cy - 10) + '" r="6"/><circle cx="' + (cx - 9) + '" cy="' + (cy + 4) + '" r="6"/><circle cx="' + (cx + 9) + '" cy="' + (cy + 4) + '" r="6"/></g>';
    /* o‘rta bosma */
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="13" fill="url(#horb-' + o.id + ')" stroke="' + GOLD_D + '" stroke-width="2"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="4.5" fill="#fff3c4" opacity="0.7"/>';
    /* mixlar */
    var i, a, x, y;
    for (i = 0; i < 8; i++) {
      a = (Math.PI / 4) * i + Math.PI / 8;
      x = cx + Math.cos(a) * (r - 14.5); y = cy + Math.sin(a) * (r - 14.5);
      s += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2" fill="' + o.rim + '"/>';
    }
    s += '</g>';
    return s;
  }

  function weapon(type, o, pal, id) {
    var s = '';
    if (type === 'saber') {
      s += '<path d="M238 288 Q262 208 276 124 Q285 122 286 133 Q272 214 250 290 Z" fill="url(#hsteel-' + id + ')" stroke="' + STEEL_D + '" stroke-width="2.2"/>';
      s += '<path d="M248 280 Q268 212 279 140" stroke="#ffffff" stroke-width="2.2" fill="none" opacity="0.65"/>';
      s += '<path d="M227 283 L263 293" stroke="' + GOLD + '" stroke-width="8" stroke-linecap="round"/>';
      s += '<path d="M227 283 L263 293" stroke="' + GOLD_L + '" stroke-width="2.4" stroke-linecap="round" opacity="0.7"/>';
      s += '<path d="M244 292 L236 324" stroke="#4a2c14" stroke-width="9" stroke-linecap="round"/>';
      s += '<circle cx="235" cy="325" r="6.5" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="1.8"/>';
    } else if (type === 'dagger') {
      s += '<path d="M232 296 Q250 240 262 186 Q272 190 270 200 Q258 250 242 300 Z" fill="url(#hsteel-' + id + ')" stroke="' + STEEL_D + '" stroke-width="2.2"/>';
      s += '<path d="M238 290 Q254 248 263 202" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.55"/>';
      s += '<path d="M222 294 L258 300" stroke="' + STEEL + '" stroke-width="6" stroke-linecap="round"/>';
      s += '<path d="M240 300 L234 326" stroke="#151a26" stroke-width="9" stroke-linecap="round"/>';
      s += '<circle cx="233" cy="326" r="5.5" fill="' + STEEL + '" stroke="' + STEEL_D + '" stroke-width="1.8"/>';
    } else if (type === 'banner') {
      s += '<path d="M254 332 L236 46" stroke="#5c3a1c" stroke-width="7" stroke-linecap="round"/>';
      s += '<path d="M254 332 L236 46" stroke="#8a5a2e" stroke-width="2" stroke-linecap="round" opacity="0.7"/>';
      /* nayza uchi */
      s += '<path d="M236 18 L246 46 L236 54 L226 46 Z" fill="url(#hsteel-' + id + ')" stroke="' + STEEL_D + '" stroke-width="2" stroke-linejoin="round"/>';
      s += '<circle cx="236" cy="50" r="6" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="1.8"/>';
      /* bayroq */
      s += '<path d="M239 58 Q266 50 292 62 L287 108 Q262 98 239 108 Z" fill="' + (o.flag || '#154360') + '" stroke="' + GOLD + '" stroke-width="2.5" stroke-linejoin="round"/>';
      s += '<path d="M244 64 Q266 58 286 68" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.22"/>';
      /* uch halqa */
      s += '<g fill="none" stroke="' + GOLD_L + '" stroke-width="2.8"><circle cx="266" cy="76" r="5.2"/><circle cx="258" cy="89" r="5.2"/><circle cx="274" cy="89" r="5.2"/></g>';
    } else if (type === 'bow') {
      /* kamon */
      s += '<path d="M246 182 Q292 240 252 320" stroke="#7a4a22" stroke-width="8" fill="none" stroke-linecap="round"/>';
      s += '<path d="M246 182 Q292 240 252 320" stroke="#b97744" stroke-width="2.4" fill="none" stroke-linecap="round" opacity="0.7"/>';
      s += '<path d="M246 184 L252 318" stroke="#f0e6d2" stroke-width="1.8" fill="none"/>';
      s += '<rect x="262" y="242" width="12" height="20" rx="4" fill="' + GOLD_D + '" transform="rotate(-22 268 252)"/>';
      /* o‘q */
      s += '<path d="M226 272 L284 244" stroke="#c9a15a" stroke-width="3.6" stroke-linecap="round"/>';
      s += '<path d="M284 244 L270 245 L276 256 Z" fill="' + STEEL_L + '" stroke="' + STEEL_D + '" stroke-width="1.4"/>';
      s += '<path d="M226 272 L235 259 L238 267 L231 279 Z" fill="#b3261e"/>';
      if (o.quiver) {
        s += '<path d="M96 192 L86 150" stroke="#8a5a2e" stroke-width="6" stroke-linecap="round"/>';
        s += '<path d="M100 190 L90 150 L84 152 L94 192 Z" fill="#4f3115" stroke="#2a1a0c" stroke-width="1.8"/>';
        s += '<path d="M86 148 L79 128 M90 148 L88 126 M94 149 L98 130" stroke="#e2b13c" stroke-width="2.4" stroke-linecap="round"/>';
        s += '<path d="M79 128 L75 121 L83 124 Z M88 126 L86 117 L92 123 Z M98 130 L101 121 L95 126 Z" fill="#f5f0e6"/>';
      }
    } else if (type === 'staff') {
      var gold = o.staffGold;
      s += '<path d="M256 332 L242 102" stroke="' + (gold ? '#8a5a2e' : '#6b4423') + '" stroke-width="8" stroke-linecap="round"/>';
      s += '<path d="M256 332 L242 102" stroke="#d4a347" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>';
      s += '<circle cx="240" cy="86" r="15" fill="url(#horb-' + id + ')" stroke="' + GOLD_D + '" stroke-width="2.5"/>';
      s += '<circle cx="240" cy="86" r="6" fill="' + (gold ? '#1f6b4f' : '#8c1c2b') + '"/>';
      s += '<path d="M222 100 Q240 112 258 100" stroke="' + GOLD + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
      /* lenta */
      s += '<path d="M254 112 Q272 124 270 148 Q262 134 252 128 Z" fill="' + (gold ? '#1f6b4f' : '#8c1c2b') + '"/>';
    }
    return s;
  }

  function buildHero(h) {
    var o = h.o;
    var pal = ARMOR[o.armor] || ARMOR.steel;
    var id = h.id;
    var shieldOpt = o.shield ? { color: o.shield.color, rim: o.shield.rim, boss: o.shield.boss, id: id } : null;
    var s = '';
    s += defs(h);
    s += '<rect width="300" height="330" fill="url(#hbg-' + id + ')"/>';
    s += '<rect width="300" height="330" fill="url(#hglow-' + id + ')"/>';
    s += arch(o);
    if (o.horse) s += horse();
    if (o.cape) s += cape(o.cape, o.capeDark);

    /* qo‘llar */
    s += '<path d="M86 206 Q66 214 56 250 L46 330 L82 330 L88 240 Z" fill="' + o.tunic + '" stroke="' + o.tunicDark + '" stroke-width="1.6"/>';
    s += '<path d="M214 206 Q234 214 244 250 L254 330 L218 330 L212 240 Z" fill="' + o.tunic + '" stroke="' + o.tunicDark + '" stroke-width="1.6"/>';
    /* tana */
    s += '<path d="M92 330 L92 232 Q92 198 128 188 L172 188 Q208 198 208 232 L208 330 Z" fill="' + o.tunic + '" stroke="' + o.tunicDark + '" stroke-width="2"/>';
    s += '<path d="M101 330 L101 236 Q103 212 121 200" stroke="' + o.tunicLight + '" stroke-width="3.5" fill="none" opacity="0.55" stroke-linecap="round"/>';
    s += '<path d="M199 330 L199 236 Q197 212 179 200" stroke="' + o.tunicDark + '" stroke-width="3.5" fill="none" opacity="0.55" stroke-linecap="round"/>';

    /* bilaklar himoyasi */
    s += '<path d="M51 286 L84 282 L82 330 L46 330 Z" fill="' + pal.mid + '" stroke="' + pal.dark + '" stroke-width="2"/>';
    s += '<path d="M249 286 L216 282 L218 330 L254 330 Z" fill="' + pal.mid + '" stroke="' + pal.dark + '" stroke-width="2"/>';
    s += '<path d="M50 296 L83 292 M48 308 L82 304 M47 320 L82 316 M250 296 L217 292 M252 308 L218 304 M253 320 L218 316" stroke="' + pal.dark + '" stroke-width="2" opacity="0.6"/>';

    /* ko‘krak zirhi */
    if (o.armor && o.armor !== 'leather') {
      s += '<path d="M116 330 L116 232 Q118 200 150 192 Q182 200 184 232 L184 330 Z" fill="' + pal.base + '" stroke="' + pal.dark + '" stroke-width="2.5"/>';
      s += '<path d="M128 326 L128 238 Q130 212 150 204" stroke="' + pal.light + '" stroke-width="4.5" fill="none" opacity="0.7" stroke-linecap="round"/>';
      s += '<path d="M172 326 L172 238 Q170 212 150 204" stroke="' + pal.dark + '" stroke-width="4" fill="none" opacity="0.45" stroke-linecap="round"/>';
      s += '<path d="M118 288 L182 288" stroke="' + pal.dark + '" stroke-width="2.5" opacity="0.6"/>';
      s += emblem(o.emblemType || 'rings', pal, o);
    } else {
      /* teri zirh: ko‘ndalang tasmalar */
      s += '<path d="M116 330 L116 234 Q118 204 150 196 Q182 204 184 234 L184 330 Z" fill="' + o.tunic + '" stroke="' + o.tunicDark + '" stroke-width="2"/>';
      s += '<path d="M112 262 L188 250 L188 268 L112 280 Z" fill="' + pal.base + '" stroke="' + pal.dark + '" stroke-width="2"/>';
      s += '<path d="M112 296 L188 284 L188 300 L112 312 Z" fill="' + pal.base + '" stroke="' + pal.dark + '" stroke-width="2"/>';
      s += '<circle cx="150" cy="264" r="6" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="1.8"/>';
      s += emblem('star', pal, o);
    }

    /* kamar */
    s += '<rect x="88" y="302" width="124" height="17" rx="5" fill="' + (o.belt || '#8a5a22') + '" stroke="#2a1a0c" stroke-width="2"/>';
    if (o.armor === 'gold') s += '<rect x="88" y="302" width="124" height="17" rx="5" fill="none" stroke="' + GOLD + '" stroke-width="4"/>';
    s += '<circle cx="150" cy="310.5" r="9" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="2.2"/><circle cx="150" cy="310.5" r="3.6" fill="' + (o.gem || '#154360') + '"/>';

    /* yelka yopinchalari */
    s += pauldron(86, 206, pal, 1, o.heavy);
    s += pauldron(214, 206, pal, -1, o.heavy);

    /* bo‘yin va yoqa */
    s += '<rect x="136" y="156" width="28" height="32" rx="7" fill="' + SKIN_D + '"/>';
    s += '<path d="M125 186 Q150 199 175 186 L178 202 Q150 214 122 202 Z" fill="' + pal.dark + '" stroke="' + pal.dark + '" stroke-width="1.5"/>';
    s += '<path d="M127 189 Q150 200 173 189" stroke="' + GOLD_L + '" stroke-width="2.2" fill="none" opacity="0.7"/>';

    /* bosh */
    s += headBack(o, pal);
    s += face(o);
    s += headFront(o, pal, h);

    /* qalqon va qurol */
    if (shieldOpt) s += shield(shieldOpt);
    s += weapon(o.weapon, o, pal, id);
    return s;
  }

  /* ============================================================
     OMMAVIY API
     ============================================================ */
  var byId = {};
  var cache = {};
  HEROES.forEach(function (h) { byId[h.id] = h; });

  window.HEROES = HEROES;
  window.HERO_BY_ID = byId;
  window.getHeroInner = function (id) {
    if (!byId[id]) return '';
    if (!cache[id]) cache[id] = buildHero(byId[id]);
    return cache[id];
  };
  window.getHeroSvg = function (id, cls) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 330" preserveAspectRatio="xMidYMax slice" class="' + (cls || 'hero-svg') + '" aria-hidden="true">' + window.getHeroInner(id) + '</svg>';
  };
})();
