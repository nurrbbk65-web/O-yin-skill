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

  /* Rangni to‘qalashtirish (f < 0) yoki oqartirish (f > 0) */
  function hexRgb(hex) {
    var h = String(hex || '#888888').replace('#', '');
    if (h.length === 3) h = h.charAt(0) + h.charAt(0) + h.charAt(1) + h.charAt(1) + h.charAt(2) + h.charAt(2);
    return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
  }
  function shade(hex, f) {
    var c = hexRgb(hex), t = f < 0 ? 0 : 255, a = Math.abs(f), s = '#';
    for (var i = 0; i < 3; i++) {
      var v = Math.round(c[i] + (t - c[i]) * a).toString(16);
      s += v.length < 2 ? '0' + v : v;
    }
    return s;
  }

  /* ============================================================
     TASHQI QIYOFA (IRQIY VA ETNIK BELGILAR) PRESETLARI
     Har bir preset: teri rangi, ko‘z shakli va qiyaligi, soqol,
     soch va qosh sozlamalari. SVG generatori shu sozlamalardan
     foydalanadi — masalan, mo‘g‘ul va yuan hukmdorlarida ko‘z
     qisiqroq (narrow) va teri to‘qroq bo‘ladi.
     ============================================================ */
  var FACES = {
    /* Mo‘g‘ul / Yuan — qisiq, biroz qiyalangan ko‘zlar, to‘q sarg‘ish teri */
    mongol: { skin: '#c68c57', skinD: '#a06a3b', skinL: '#dda874', ink: '#18110b', white: '#f1dfc4', eye: 'narrow', slant: 11, iris: '#2a190e', irisR: 2.1, browW: 2.7, browY: -0.5, beard: 'goatee', beardColor: '#16100b', hair: '#15100c' },
    /* Ko‘chmanchi turkiy / qipchoq */
    turkic: { skin: '#c9925c', skinD: '#a26d3e', skinL: '#e0b07c', ink: '#1a120c', white: '#f3e2c8', eye: 'narrow', slant: 8, iris: '#2c1a0e', irisR: 2.2, browW: 2.9, browY: -0.3, beard: 'goatee', beardColor: '#1a120c', hair: '#1a120c' },
    /* Markaziy Osiyo / xorazmlik */
    centralAsian: { skin: '#cd9865', skinD: '#a67343', skinL: '#e3b582', ink: '#1b120c', white: '#f4e4cc', eye: 'narrow', slant: 7, iris: '#2f1c10', irisR: 2.2, browW: 2.9, browY: -0.2, beard: 'short', beardColor: '#1c130d', hair: '#1a120c' },
    /* Fors / forsiyzabon xalqlar */
    persian: { skin: '#d6a172', skinD: '#b07c50', skinL: '#ecc197', ink: '#1d120b', white: '#f6e8d4', eye: 'almond', slant: 4, iris: '#38200f', irisR: 2.3, browW: 3.4, browY: 0, beard: 'full', beardColor: '#1b120c', hair: '#1a120c' },
    /* Arab / andalus */
    arab: { skin: '#c08a5a', skinD: '#98673d', skinL: '#d9aa7c', ink: '#1a110b', white: '#f4e6d0', eye: 'almond', slant: 4, iris: '#2c190d', irisR: 2.3, browW: 3.4, browY: 0, beard: 'full', beardColor: '#1a120b', hair: '#17100a' },
    /* Mamluk (qipchoq/kavkaz harbiy sulolasi) */
    mamluk: { skin: '#c99a70', skinD: '#a37851', skinL: '#e3bd96', ink: '#1a110b', white: '#f5e8d4', eye: 'almond', slant: 6, iris: '#30200f', irisR: 2.3, browW: 3.2, browY: 0, beard: 'full', beardColor: '#1e140d', hair: '#1c130c' },
    /* Turk / usmonli */
    ottoman: { skin: '#cf9a68', skinD: '#a87545', skinL: '#e6ba8c', ink: '#1a110b', white: '#f4e6d0', eye: 'almond', slant: 6, iris: '#30200f', irisR: 2.3, browW: 3.2, browY: 0, beard: 'full', beardColor: '#1e140d', hair: '#1c130c' },
    /* Vizantiya / yunon */
    greek: { skin: '#d8a982', skinD: '#b0845e', skinL: '#efcba6', ink: '#1c120b', white: '#f6ead8', eye: 'almond', slant: 3, iris: '#3a2312', irisR: 2.4, browW: 3.4, browY: 0, beard: 'full', beardColor: '#231710', hair: '#22160f' },
    /* Gruzin / kavkaz */
    georgian: { skin: '#d4a37c', skinD: '#ac7d58', skinL: '#ecc5a0', ink: '#1c120b', white: '#f6ead8', eye: 'almond', slant: 3, iris: '#3a2312', irisR: 2.4, browW: 3.5, browY: 0, beard: 'full', beardColor: '#22160f', hair: '#20150e' },
    /* G‘arbiy Yevropa */
    european: { skin: '#f0c8a2', skinD: '#cc9e76', skinL: '#fbe2c6', ink: '#2a1a10', white: '#fff8ee', eye: 'round', slant: 0, iris: '#4a6a8a', irisR: 2.3, browW: 3.2, browY: 0, beard: 'full', beardColor: '#5a3a22', hair: '#5a3a22' },
    /* Janubiy Yevropa / O‘rta yer dengizi */
    southernEuro: { skin: '#e6b98f', skinD: '#c09066', skinL: '#f6d5b4', ink: '#24160d', white: '#fff6e8', eye: 'round', slant: 0, iris: '#3a2412', irisR: 2.4, browW: 3.4, browY: 0, beard: 'full', beardColor: '#2e1e12', hair: '#2a1b11' },
    /* Slavyan / litva */
    baltic: { skin: '#ebc09a', skinD: '#c69670', skinL: '#f9ddc0', ink: '#26170e', white: '#fff6e8', eye: 'round', slant: 0, iris: '#5b6f7f', irisR: 2.4, browW: 3.4, browY: 0, beard: 'full', beardColor: '#5a3b24', hair: '#5a3b24' },
    /* Hindiston / dekkan */
    indian: { skin: '#a9713f', skinD: '#805029', skinL: '#c48c58', ink: '#160e08', white: '#f2e0c8', eye: 'almond', slant: 5, iris: '#2a180c', irisR: 2.4, browW: 3.4, browY: 0, beard: 'full', beardColor: '#1b120c', hair: '#17110c' },
    /* Janubiy Hindiston */
    southIndian: { skin: '#9c6538', skinD: '#744522', skinL: '#b98051', ink: '#150d07', white: '#f1dfc6', eye: 'round', slant: 2, iris: '#251309', irisR: 2.4, browW: 3.4, browY: 0, beard: 'mustache', beardColor: '#1a110b', hair: '#17100a' },
    /* Berber / mag‘rib */
    berber: { skin: '#b98355', skinD: '#91613a', skinL: '#d3a274', ink: '#1a110b', white: '#f4e6d0', eye: 'almond', slant: 4, iris: '#2c190d', irisR: 2.3, browW: 3.4, browY: 0, beard: 'full', beardColor: '#1b120b', hair: '#17100a' },
    /* Ayol hukmdor (qirolicha) */
    female: { skin: '#f2c9a4', skinD: '#d09f78', skinL: '#fce3c8', ink: '#2a1a10', white: '#fff8ee', eye: 'round', slant: 0, iris: '#5a4026', irisR: 2.5, browW: 2.6, browY: -1, beard: 'none', beardColor: '#2a1a10', hair: '#6b4426', female: true }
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
     1360-YILGI DAVLATLAR HUKMDORLARI (41 ta personaj)
     Har bir davlat poytaxtining hukmdori o‘z davriga xos libos,
     bosh kiyim, qurol va etnik tashqi qiyofa bilan tasvirlangan.
     ============================================================ */
  var RULERS = [
    {
      id: 'moghulistan', stateId: 'moghulistan',
      name: 'Tug‘luq Temur xon', alt: 'Mo‘g‘uliston hukmdori',
      state: 'Mo‘g‘uliston', capital: 'Almaliq', years: '1347–1363', region: 'markaziy',
      color: '#e0a83c', face: 'mongol',
      outfit: 'Zarhal mo‘g‘ul choponi', weapon: 'Egri qilich va qalqon',
      skill: 'Buyuk yurish',
      skillDesc: 'Otliq qo‘shinni bir zumda safga tortib, dushmanni kutilmagan tomondan bosadi.',
      desc: 'Chag‘atoy ulusining sharqiy qismi — Mo‘g‘uliston xoni. 1360-yil martida Movarounnahrga yurish qilib, butun Chag‘atoy ulusini vaqtincha birlashtirgan. Ko‘zining qisiqligi va to‘q sarg‘ish terisi bilan mo‘g‘ul xonlari avlodiga xos qiyofada tasvirlangan.',
      o: {
        tunic: '#9a4f1f', tunicDark: '#5f2c0e', tunicLight: '#c97a3f',
        armor: 'gold', emblem: '#f7df9b', emblemType: 'sun', gem: '#8c231c',
        cape: '#7a1f16', capeDark: '#4a0f0a',
        head: { type: 'mongolHat', cap: '#b5713a', capDark: '#7a4a20', fur: '#4a3220', tassel: '#b3261e', jewel: '#b3261e' },
        shield: { color: '#7a3f16', rim: '#d4a347', boss: '#d4a347' },
        weapon: 'saber', braids: true
      }
    },
    {
      id: 'chagatai', stateId: 'chagatai',
      name: 'Tug‘luq Temur xoni', alt: 'Chag‘atoy ulusi hukmdori',
      state: 'Chag‘atoy ulusi', capital: 'Samarqand', years: '1360–1363', region: 'markaziy',
      color: '#b5713a', face: 'mongol',
      outfit: 'Ko‘k Chag‘atoy choponi', weapon: 'Egri qilich',
      skill: 'Ulus birligi',
      skillDesc: 'Movarounnahr va Mo‘g‘ulistonni bitta xon hokimiyati ostida birlashtirishga intiladi.',
      desc: '1360-yildan Chag‘atoy ulusining xoni. Samarqandni egallab, ulusning g‘arbiy va sharqiy qismlarini yagona hokimiyat ostida birlashtirishga harakat qilgan. Mo‘g‘ul qiyofasi: qisiq ko‘zlar, to‘q teri va qora o‘rilgan sochlar.',
      o: {
        tunic: '#1f5f86', tunicDark: '#123b57', tunicLight: '#3f8ab8',
        armor: 'steel', emblem: '#f7df9b', emblemType: 'sun', gem: '#1f5f86',
        cape: '#173a5c', capeDark: '#0c2238',
        head: { type: 'mongolHat', cap: '#8a5a2a', capDark: '#5c3a18', fur: '#3e2c1c', tassel: '#d4a347', jewel: '#d4a347' },
        shield: null, weapon: 'saber', braids: true
      }
    },
    {
      id: 'khwarazm', stateId: 'khwarazm',
      name: 'Oq Sufi', alt: 'Xorazm hukmdori',
      state: 'Xorazm', capital: 'Urganch', years: '1359–1361', region: 'markaziy',
      color: '#1f9bb3', face: 'centralAsian',
      outfit: 'Zangori xorazm choponi', weapon: 'Egri qilich va qalqon',
      skill: 'Amudaryo qo‘riqchisi',
      skillDesc: 'Amudaryo kechuvi va savdo yo‘llarini nazorat qilib, dushmanni suvdan o‘tkazmaydi.',
      desc: 'Xorazm Sufiylari sulolasidan chiqqan hukmdor (1359–1361). Urganch poytaxtida hukm surib, Amudaryo bo‘yidagi savdo va dehqonchilikni qo‘llab-quvvatlagan.',
      o: {
        tunic: '#176f82', tunicDark: '#0d4452', tunicLight: '#3ba3b8',
        armor: 'bronze', emblem: '#f7df9b', emblemType: 'star', gem: '#0d4452',
        cape: '#0d3c47', capeDark: '#07222a',
        head: { type: 'mongolHat', cap: '#1f8fa3', capDark: '#125b69', fur: '#6b5a44', tassel: '#d4a347', jewel: '#e0b04a' },
        shield: { color: '#12586a', rim: '#d4a347', boss: '#d4a347' },
        weapon: 'saber'
      }
    },
    {
      id: 'golden_horde', stateId: 'golden_horde',
      name: 'Navro‘z Beg xon', alt: 'Oltin O‘rda hukmdori',
      state: 'Oltin O‘rda', capital: 'Saroy', years: '1360–1361', region: 'markaziy',
      color: '#c9643b', face: 'mongol', f: { skin: '#bd8350', skinD: '#966239', skinL: '#d6a171' },
      outfit: 'Qirmizi dasht choponi', weapon: 'Egri qilich',
      skill: 'Dasht chavandozi',
      skillDesc: 'Keng dashtda otliq qo‘shinni yashirincha manevr qildirib, dushmanni charchatadi.',
      desc: 'Oltin O‘rda xoni (1360–1361). Ko‘chmanchi ulus an’analarini davom ettirgan; dashtda tez harakatlanuvchi otliq qo‘shin bilan mashhur. Qipchoq-mo‘g‘ul qiyofasi: qisiq ko‘zlar, to‘q teri va siyrak soqol.',
      o: {
        tunic: '#8c2f1b', tunicDark: '#57160c', tunicLight: '#c0553a',
        armor: 'gold', emblem: '#f7df9b', emblemType: 'sun', gem: '#b3261e',
        cape: '#4a1a10', capeDark: '#2a0c06',
        head: { type: 'mongolHat', cap: '#7a2d17', capDark: '#4c180a', fur: '#33241a', tassel: '#d4a347', jewel: '#b3261e' },
        shield: null, weapon: 'saber', braids: true
      }
    },
    {
      id: 'jalayirids', stateId: 'jalayirids',
      name: 'Shayx Uvays', alt: 'Jaloyiriylar hukmdori',
      state: 'Jaloyiriylar', capital: 'Bag‘dod', years: '1356–1374', region: 'sharq',
      color: '#8b6fd6', face: 'persian',
      outfit: 'Binafsha Jaloyir choponi', weapon: 'Oltin tayoqcha',
      skill: 'Davlat tadbiri',
      skillDesc: 'Muzokara stolida ham, jang maydonida ham o‘z irodasini o‘tkazadi.',
      desc: 'Jaloyiriylar sulolasi hukmdori (1356–1374), Bag‘dod va Tabriz atrofida hukm surgan. Ilm-fan va saroy madaniyati homiysi sifatida tanilgan; fors-uslubidagi libos va baland taj kiygan.',
      o: {
        tunic: '#4b3a86', tunicDark: '#2a1f52', tunicLight: '#7460b8',
        armor: 'gold', emblem: '#f7df9b', emblemType: 'star', gem: '#8b6fd6',
        cape: '#241a4a', capeDark: '#130d2b',
        head: { type: 'taj', cloth: '#6b4fa8', shadow: '#4a337c', band: '#d4a347', jewel: '#8b6fd6', feather: '#d9c97a' },
        shield: null, weapon: 'scepter'
      }
    },
    {
      id: 'muzaffarids', stateId: 'muzaffarids',
      name: 'Shoh Shujo', alt: 'Muzaffariylar hukmdori',
      state: 'Muzaffariylar', capital: 'Sheroz', years: '1358–1384', region: 'sharq',
      color: '#4b7bec', face: 'persian',
      outfit: 'Ko‘k Muzaffariy choponi', weapon: 'Oltin tayoqcha',
      skill: 'She’riyat homiysi',
      skillDesc: 'Saroyida olim va shoirlarni qo‘llab, saltanat obro‘sini yuksaltiradi.',
      desc: 'Muzaffariylar sulolasining hukmdori (1358–1384), Sheroz va Isfahon atrofida hukm surgan. Hofiz davrining zamondoshi; she’riyat va san’atni qo‘llab-quvvatlagan.',
      o: {
        tunic: '#2f5dc4', tunicDark: '#1a387c', tunicLight: '#5c86e0',
        armor: 'gold', emblem: '#f7df9b', emblemType: 'star', gem: '#4b7bec',
        cape: '#142a5c', capeDark: '#0a1733',
        head: { type: 'taj', cloth: '#2a4fa8', shadow: '#18316b', band: '#d4a347', jewel: '#4b7bec', feather: '#cfe2ff' },
        shield: null, weapon: 'scepter'
      }
    },
    {
      id: 'kartids', stateId: 'kartids',
      name: 'Muizzuddin Husayn', alt: 'Kartlar hukmdori',
      state: 'Kartlar', capital: 'Hirot', years: '1332–1370', region: 'sharq',
      color: '#d65780', face: 'persian',
      outfit: 'Gulrang Hirot choponi', weapon: 'Egri qilich va qalqon',
      skill: 'Hirot qal’asi',
      skillDesc: 'Hirotning mustahkam qal’asiga tayanib, bir necha yil davomida himoyani ushlab turadi.',
      desc: 'Kartlar sulolasining yirik hukmdorlaridan (1332–1370). Hirot va G‘arbiy Afg‘onistonni boshqarib, madaniyat va me’morchilikni qo‘llab-quvvatlagan.',
      o: {
        tunic: '#8a2b4c', tunicDark: '#52162c', tunicLight: '#c0557f',
        armor: 'gold', emblem: '#f7df9b', emblemType: 'star', gem: '#d65780',
        cape: '#3c1125', capeDark: '#220915',
        head: { type: 'taj', cloth: '#8f2f52', shadow: '#5c1c33', band: '#d4a347', jewel: '#d65780', feather: '#f2c0d2' },
        shield: { color: '#742240', rim: '#d4a347', boss: '#d4a347' },
        weapon: 'saber'
      }
    },
    {
      id: 'sarbadars', stateId: 'sarbadars',
      name: 'Lutf Alloh', alt: 'Sarbadorlar hukmdori',
      state: 'Sarbadorlar', capital: 'Sabzavor', years: '1360–1361', region: 'sharq',
      color: '#3fae6a', face: 'persian', f: { beard: 'short', hair: '#1a120c' },
      outfit: 'Yashil dehqon choponi', weapon: 'Egri qilich',
      skill: 'Xalq qo‘zg‘oloni',
      skillDesc: 'Oddiy xalq va dehqonlarni birlashtirib, zolim hokimlarga qarshi ko‘taradi.',
      desc: 'Sarbadorlar — “dorbozlar” xalq harakatining 1360–1361-yillardagi rahbari. Sabzavorda dehqonlar va hunarmandlar tomonidan qo‘llab-quvvatlangan.',
      o: {
        tunic: '#2f7a4c', tunicDark: '#1a4a2c', tunicLight: '#55a877',
        armor: 'leather', emblem: '#f7df9b', emblemType: 'star', gem: '#2f7a4c',
        cape: '#173f26', capeDark: '#0c2415',
        head: { type: 'turban', cloth: '#3a8f5c', shadow: '#245c3a', jewel: '#3fae6a' },
        shield: null, weapon: 'saber'
      }
    },
    {
      id: 'mamluk', stateId: 'mamluk',
      name: 'An-Nosir Hasan', alt: 'Mamluklar sultoni',
      state: 'Mamluklar sultonligi', capital: 'Qohira', years: '1354–1361', region: 'sharq',
      color: '#e3c14a', face: 'mamluk',
      outfit: 'Sariq mamluk choponi', weapon: 'Egri qilich',
      skill: 'Sulton qalqoni',
      skillDesc: 'Mamluk otliqlarini mustahkam safga tizib, har qanday bosqinni qaytaradi.',
      desc: 'Mamluklar sultonligi hukmdori (1354–1361), Qohirada hukm surgan. Mamluklar asosan qipchoq va kavkazlik harbiy qul-askarlardan tashkil topgan sulola edi.',
      o: {
        tunic: '#c0a03a', tunicDark: '#7a5f14', tunicLight: '#e6cc66',
        armor: 'steel', emblem: '#f7df9b', emblemType: 'star', gem: '#e3c14a',
        cape: '#4a3b12', capeDark: '#281f08',
        head: { type: 'turban', cloth: '#f1e6c4', shadow: '#c2b184', jewel: '#e3c14a' },
        shield: null, weapon: 'saber'
      }
    },
    {
      id: 'ottoman', stateId: 'ottoman',
      name: 'O‘rxon G‘ozi', alt: 'Usmonlilar beyligi hukmdori',
      state: 'Usmonlilar beyligi', capital: 'Bursa', years: '1326–1362', region: 'sharq',
      color: '#e05050', face: 'ottoman',
      outfit: 'Qirmizi g‘ozi choponi', weapon: 'Egri qilich va qalqon',
      skill: 'G‘ozi bayrog‘i',
      skillDesc: 'Bayroq ostida g‘ozilarni birlashtirib, yangi egallangan yerlarda tartib o‘rnatadi.',
      desc: 'Usmonlilar beyligining ikkinchi hukmdori (1326–1362). 1360-yillarga kelib beylik Anadolu va Bolqonda kuchayib borayotgan edi; Bursa poytaxt bo‘lgan.',
      o: {
        tunic: '#a8322a', tunicDark: '#6b1a14', tunicLight: '#d05a4f',
        armor: 'steel', emblem: '#f7df9b', emblemType: 'star', gem: '#c0392b',
        cape: '#581510', capeDark: '#310b08',
        head: { type: 'turban', cloth: '#f1ead8', shadow: '#c3b493', jewel: '#c0392b' },
        shield: { color: '#8c231c', rim: '#d4a347', boss: '#d4a347' },
        weapon: 'saber'
      }
    },
    {
      id: 'byzantium', stateId: 'byzantium',
      name: 'Ioann V Palaiolog', alt: 'Vizantiya imperatori',
      state: 'Vizantiya imperiyasi', capital: 'Konstantinopol', years: '1341–1391', region: 'sharq',
      color: '#7b4fb5', face: 'greek',
      outfit: 'Porfir Vizantiya libosi', weapon: 'Oltin tayoqcha',
      skill: 'Vasilevs farmoni',
      skillDesc: 'Imperiya farmoni bilan qo‘shinni va saroyni bir vaqtda boshqaradi.',
      desc: 'Vizantiya imperatori (1341–1391), Palaiologlar sulolasidan. Hukmronligi ichki nizolar va Usmonlilar bilan kurash davrida o‘tgan. Bosh kiyimi — marvarid pendiliyalar osilgan vizantiya toji.',
      o: {
        tunic: '#5a2c78', tunicDark: '#33154a', tunicLight: '#8a55b0',
        armor: 'gold', emblem: '#f7df9b', emblemType: 'cross', gem: '#7b4fb5',
        cape: '#3d1a58', capeDark: '#220d33',
        head: { type: 'regalCrown', style: 'byzantine', cap: '#3a1a52', gem: '#7b4fb5' },
        shield: null, weapon: 'scepter'
      }
    },
    {
      id: 'trebizond', stateId: 'trebizond',
      name: 'Aleksiy III', alt: 'Trapezund imperatori',
      state: 'Trapezund imperiyasi', capital: 'Trapezund', years: '1349–1390', region: 'sharq',
      color: '#c26fb0', face: 'greek', f: { hair: '#3a2418', beardColor: '#3a2418' },
      outfit: 'Gulrang Komnin libosi', weapon: 'Oltin tayoqcha',
      skill: 'Qora dengiz savdosi',
      skillDesc: 'Trapezund porti orqali savdo yo‘llarini nazorat qilib, xazina yig‘adi.',
      desc: 'Trapezund imperiyasi (Komninlar sulolasi) imperatori (1349–1390). Qora dengiz savdo yo‘llari ustidan nazoratni saqlab qolishga harakat qilgan.',
      o: {
        tunic: '#8f3f7a', tunicDark: '#5c214c', tunicLight: '#c26fb0',
        armor: 'gold', emblem: '#f7df9b', emblemType: 'cross', gem: '#c26fb0',
        cape: '#4a1c3d', capeDark: '#2a0f22',
        head: { type: 'regalCrown', style: 'byzantine', cap: '#5c214c', gem: '#c26fb0' },
        shield: null, weapon: 'scepter'
      }
    },
    {
      id: 'georgia', stateId: 'georgia',
      name: 'Bagrat V', alt: 'Gruziya qiroli',
      state: 'Gruziya qirolligi', capital: 'Tbilisi', years: '1360–1393', region: 'sharq',
      color: '#e08a4a', face: 'georgian',
      outfit: 'Zarhal Gruziya choponi', weapon: 'Egri qilich',
      skill: 'Gruziya tig‘i',
      skillDesc: 'Tog‘li qo‘shinlarni jangovar ruhda birlashtirib, chegaralarni himoya qiladi.',
      desc: 'Gruziya qiroli (1360–1393), Bagrationlar sulolasidan. 1360-yilda taxtga o‘tirgan; Tbilisi poytaxt bo‘lgan.',
      o: {
        tunic: '#b3602a', tunicDark: '#6e3712', tunicLight: '#df8c4f',
        armor: 'gold', emblem: '#f7df9b', emblemType: 'star', gem: '#8c231c',
        cape: '#5c1f12', capeDark: '#33100a',
        head: { type: 'regalCrown', style: 'arches', cap: '#8c231c', gem: '#e0b04a' },
        shield: null, weapon: 'saber'
      }
    },
    {
      id: 'shirvan', stateId: 'shirvan',
      name: 'Kavus ibn Keyqubod', alt: 'Shirvonshoh',
      state: 'Shirvonshohlar', capital: 'Shamaxi', years: '1348–1372', region: 'sharq',
      color: '#45a5c9', face: 'persian',
      outfit: 'Zangori Shirvon choponi', weapon: 'Oltin tayoqcha',
      skill: 'Shamaxi saroyi',
      skillDesc: 'Shamaxi saroyida olim va savdogarlarni qabul qilib, davlat obro‘sini oshiradi.',
      desc: 'Shirvonshohlar sulolasi hukmdori (1348–1372), Shamaxi poytaxtligida hukm surgan.',
      o: {
        tunic: '#1f6b84', tunicDark: '#103a4a', tunicLight: '#45a5c9',
        armor: 'gold', emblem: '#f7df9b', emblemType: 'star', gem: '#45a5c9',
        cape: '#0e2f3c', capeDark: '#071a22',
        head: { type: 'taj', cloth: '#1f7a99', shadow: '#11495c', band: '#d4a347', jewel: '#45a5c9', feather: '#cdeff8' },
        shield: null, weapon: 'scepter'
      }
    },
    {
      id: 'cyprus', stateId: 'cyprus',
      name: 'Pyotr I', alt: 'Kipr qiroli',
      state: 'Kipr qirolligi', capital: 'Nikosiya', years: '1359–1369', region: 'sharq',
      color: '#d9c06a', face: 'european',
      outfit: 'Oq-oltin Kipr libosi', weapon: 'To‘g‘ri qilich',
      skill: 'Kipr salib yurishi',
      skillDesc: 'O‘rta yer dengizida flotni boshqarib, qirg‘oq savdo yo‘llarini qo‘riqlaydi.',
      desc: 'Kipr qiroli (1359–1369), Lusignan sulolasidan. Salib yurishlari g‘oyasi bilan mashhur; Nikosiya uning poytaxti bo‘lgan.',
      o: {
        tunic: '#d9c06a', tunicDark: '#9c8430', tunicLight: '#f2e3a0',
        armor: 'gold', emblem: '#8c1c2b', emblemType: 'cross', gem: '#8c1c2b',
        cape: '#8c2a2a', capeDark: '#521414', furCollar: true,
        head: { type: 'regalCrown', style: 'arches', cap: '#8c2a2a', gem: '#d9c06a' },
        shield: null, weapon: 'sword'
      }
    },
    {
      id: 'hospitaller', stateId: 'hospitaller',
      name: 'Roje de Pins', alt: 'Rodos ritsarlari magistri',
      state: 'Rodos ritsarlari', capital: 'Rodos', years: '1355–1365', region: 'sharq',
      color: '#c74b4b', face: 'european', f: { hair: '#6b4a2e', beardColor: '#6b4a2e' },
      outfit: 'Qirmizi ritsar libosi', weapon: 'To‘g‘ri qilich va qalqon',
      skill: 'Rodos qalqoni',
      skillDesc: 'Qal’a devorlarida nayza va qalqon bilan mudofaani ushlab turadi.',
      desc: 'Rodoss ritsarlarining buyuk magistri (1355–1365), Fransiyadan chiqqan. Rodos qal’asini mustahkamlagan; qalqonida oq xoch tasvirlangan.',
      o: {
        tunic: '#8c231c', tunicDark: '#57120e', tunicLight: '#b9423a',
        armor: 'steel', emblem: '#f3ede2', emblemType: 'cross', gem: '#8c231c',
        cape: '#5a120e', capeDark: '#300805',
        head: { type: 'spikeHelmet', plume: '#b3261e', band: 'steel' },
        shield: { color: '#1b1b1b', rim: '#d7e0e8', boss: '#d4a347', cross: true },
        weapon: 'sword'
      }
    },
    {
      id: 'hungary', stateId: 'hungary',
      name: 'Layosh I', alt: 'Vengriya qiroli (Lyudovik I)',
      state: 'Vengriya qirolligi', capital: 'Buda', years: '1342–1382', region: 'yevropa',
      color: '#d47a4a', face: 'european',
      outfit: 'Zarhal Vengriya libosi', weapon: 'Hassa va davlat olmasi',
      skill: 'Anju qalqoni',
      skillDesc: 'Polsha va Vengriya tojlarini birlashtirib, kuchli ittifoq tuzadi.',
      desc: 'Vengriya qiroli (1342–1382), Anjular sulolasidan; 1370-yildan Polsha taxtini ham egallagan.',
      o: {
        tunic: '#a8552a', tunicDark: '#6b2a12', tunicLight: '#d47a4a',
        armor: 'gold', emblem: '#f7df9b', emblemType: 'cross', gem: '#8c1c2b',
        cape: '#6b2a12', capeDark: '#3a1408', furCollar: true,
        head: { type: 'regalCrown', style: 'arches', cap: '#8c1c2b', gem: '#d4a347' },
        shield: null, weapon: 'regalia'
      }
    },
    {
      id: 'poland', stateId: 'poland',
      name: 'Kazimir III Buyuk', alt: 'Polsha qiroli',
      state: 'Polsha qirolligi', capital: 'Krakov', years: '1333–1370', region: 'yevropa',
      color: '#d65a5a', face: 'european', f: { hair: '#6b5a4a', beardColor: '#6b5a4a' },
      outfit: 'Qirmizi Polsha libosi', weapon: 'Hassa va davlat olmasi',
      skill: 'Buyuk qonunlar',
      skillDesc: 'Adolatli qonunlar chiqarib, davlatni mustahkamlaydi.',
      desc: 'Polsha qiroli (1333–1370), Piastlar sulolasining so‘nggi yirik hukmdori; Krakov universitetiga asos solgan.',
      o: {
        tunic: '#a8322a', tunicDark: '#6b1414', tunicLight: '#d65a5a',
        armor: 'gold', emblem: '#f7f1e3', emblemType: 'eagle', gem: '#8c1c2b',
        cape: '#6b1414', capeDark: '#360a0a', furCollar: true,
        head: { type: 'regalCrown', style: 'arches', cap: '#8c1c2b', gem: '#f0d98a' },
        shield: null, weapon: 'regalia'
      }
    },
    {
      id: 'lithuania', stateId: 'lithuania',
      name: 'Algirdas', alt: 'Litva buyuk knyazi',
      state: 'Litva buyuk knyazligi', capital: 'Vilnyus', years: '1345–1377', region: 'yevropa',
      color: '#b06ad4', face: 'baltic',
      outfit: 'Binafsha Litva libosi', weapon: 'To‘g‘ri qilich',
      skill: 'O‘rmon otlig‘i',
      skillDesc: 'Litva o‘rmonlari va botqoqlarida yashirinib, kutilmagan tez hujum uyushtiradi.',
      desc: 'Litva buyuk knyazi (1345–1377), Gediminlar sulolasidan; mamlakat chegaralarini sharq va janubga kengaytirgan.',
      o: {
        tunic: '#6a3a96', tunicDark: '#3e1f5c', tunicLight: '#9a6cc8',
        armor: 'steel', emblem: '#f7df9b', emblemType: 'bars', gem: '#b06ad4',
        cape: '#3a1c5a', capeDark: '#1f0e33',
        head: { type: 'furHat', cap: '#6a3a96', fur: '#4a3527', feather: null, jewel: '#d4a347' },
        shield: null, weapon: 'sword'
      }
    },
    {
      id: 'teutonic', stateId: 'teutonic',
      name: 'Vinrix fon Kniprode', alt: 'Tevton ordeni buyuk magistri',
      state: 'Tevton ordeni', capital: 'Marienburg', years: '1351–1382', region: 'yevropa',
      color: '#9aa7b8', face: 'european', f: { hair: '#8a6a4a', beardColor: '#8a6a4a', iris: '#6a7f8f' },
      outfit: 'Oq Tevton plashi', weapon: 'To‘g‘ri qilich va oq qalqon',
      skill: 'Tevton intizomi',
      skillDesc: 'Temir intizom bilan ritsarlar safini tuzib, hujumga tayyorlaydi.',
      desc: 'Tevton ordenining buyuk magistri (1351–1382), Marienburg qal’asidan turib ordenni mustahkamlagan. Oq plashidagi qora xoch uning timsolidir.',
      o: {
        tunic: '#e8e2d4', tunicDark: '#b9b2a2', tunicLight: '#fbf7ee',
        armor: 'steel', emblem: '#161616', emblemType: 'cross', gem: '#161616',
        cape: '#eee8da', capeDark: '#b5ae9e',
        head: { type: 'hood', cloth: '#efe9da', trim: '#1a1a1a', cross: true, crossColor: '#141414' },
        shield: { color: '#f0ebdf', rim: '#1a1a1a', boss: '#1a1a1a', cross: true },
        weapon: 'sword'
      }
    },
    {
      id: 'hre', stateId: 'hre',
      name: 'Karl IV', alt: 'Muqaddas Rim imperatori',
      state: 'Muqaddas Rim imperiyasi', capital: 'Praga', years: '1355–1378', region: 'yevropa',
      color: '#e0b04a', face: 'european', f: { hair: '#4a3a2a', beardColor: '#4a3a2a' },
      outfit: 'Qora-oltin imperator libosi', weapon: 'Hassa va davlat olmasi',
      skill: 'Oltin buqa farmoni',
      skillDesc: '1356-yilgi Oltin buqa bilan imperator saylovini tartibga soladi.',
      desc: 'Muqaddas Rim imperiyasi imperatori va Chexiya qiroli (1355–1378), Lyuksemburglar sulolasidan; Pragada universitet ochgan.',
      o: {
        tunic: '#3a3226', tunicDark: '#1c1812', tunicLight: '#6b5a3a',
        armor: 'gold', emblem: '#f7df9b', emblemType: 'eagle', gem: '#8c1c2b',
        cape: '#7a1f1f', capeDark: '#3f0f0f', furCollar: true,
        head: { type: 'regalCrown', style: 'imperial', cap: '#8c1c2b', gem: '#8c1c2b' },
        shield: null, weapon: 'regalia'
      }
    },
    {
      id: 'austria', stateId: 'austria',
      name: 'Rudolf IV', alt: 'Avstriya gersogi',
      state: 'Avstriya gersogligi', capital: 'Vena', years: '1358–1365', region: 'yevropa',
      color: '#d95f6a', face: 'european', f: { hair: '#6b4a2a', beardColor: '#6b4a2a' },
      outfit: 'Qizil-oq Avstriya libosi', weapon: 'Oltin tayoqcha',
      skill: 'Habsburg merosi',
      skillDesc: 'Oilaviy nikoh va meros yo‘li bilan yangi yerlarni qo‘shib boradi.',
      desc: 'Avstriya gersogi (1358–1365), Habsburglar sulolasidan; Vena universitetiga asos solgan.',
      o: {
        tunic: '#b23535', tunicDark: '#6e1c1c', tunicLight: '#df6a6a',
        armor: 'gold', emblem: '#f5eee2', emblemType: 'bars', gem: '#8c1c2b',
        cape: '#6b1a1a', capeDark: '#3a0c0c',
        head: { type: 'regalCrown', style: 'circlet', cap: '#8c1c2b', gem: '#d95f6a' },
        shield: null, weapon: 'scepter'
      }
    },
    {
      id: 'papal', stateId: 'papal',
      name: 'Innokentiy VI', alt: 'Rim papasi',
      state: 'Papa davlati', capital: 'Avinyon', years: '1352–1362', region: 'yevropa',
      color: '#d6b04a', face: 'european', f: { beard: 'none', hair: '#b0aca2' },
      outfit: 'Oq-oltin papa libosi', weapon: 'Oltin tayoqcha',
      skill: 'Avinyon amri',
      skillDesc: 'Cherkov farmoni va buyruqlari bilan Yevropa hukmdorlariga ta’sir o‘tkazadi.',
      desc: 'Rim papasi (1352–1362), Avinyonda pontifikat qilgan; universitetlar va cherkov islohotlarini qo‘llab-quvvatlagan. Uch qator tojli papa tiarasi bilan tasvirlangan.',
      o: {
        tunic: '#f0ead8', tunicDark: '#c9bfa4', tunicLight: '#fffaf0',
        armor: 'gold', emblem: '#8c1c2b', emblemType: 'cross', gem: '#8c1c2b',
        cape: '#8c1c2b', capeDark: '#521018',
        head: { type: 'papalTiara', cloth: '#f4eee0', shadow: '#c2b89c', jewel: '#8c1c2b' },
        shield: null, weapon: 'scepter'
      }
    },
    {
      id: 'naples', stateId: 'naples',
      name: 'Joanna I', alt: 'Neapol qirolichasi',
      state: 'Neapol qirolligi', capital: 'Neapol', years: '1343–1382', region: 'yevropa',
      color: '#9b6ad6', face: 'female',
      outfit: 'Binafsha qirolicha libosi', weapon: 'Hassa va davlat olmasi',
      skill: 'Qirolicha hukmi',
      skillDesc: 'Ayyor diplomat va qat’iy hukmdor sifatida taxtni saqlab qoladi.',
      desc: 'Neapol qirolichasi (1343–1382), Anjular sulolasidan; Yevropadagi eng nufuzli ayol hukmdorlardan biri. Parda va toj bilan bezalgan qirolicha libosida tasvirlangan.',
      o: {
        tunic: '#7a4ab0', tunicDark: '#472a70', tunicLight: '#a678d6',
        armor: 'gold', emblem: '#f7df9b', emblemType: 'lily', gem: '#f0d98a',
        cape: '#4a2a70', capeDark: '#28153f', furCollar: true,
        head: { type: 'veilCrown', veil: '#d9c8ee', veilDark: '#8a6bb0', gem: '#9b6ad6' },
        shield: null, weapon: 'regalia'
      }
    },
    {
      id: 'venice', stateId: 'venice',
      name: 'Jovanni Dolfin', alt: 'Venetsiya doji',
      state: 'Venetsiya respublikasi', capital: 'Venetsiya', years: '1356–1361', region: 'yevropa',
      color: '#d1495b', face: 'european', f: { hair: '#9a948c', beardColor: '#9a948c', iris: '#5b6f7f' },
      outfit: 'Qirmizi-oltin doj libosi', weapon: 'Doj tayoqchasi',
      skill: 'Dengiz savdosi',
      skillDesc: 'Galera floti va savdo shartnomalari bilan Venetsiya xazinasini to‘ldiradi.',
      desc: 'Venetsiya doji (1356–1361), savdogar va diplomat; hukmronligi qisqa bo‘lsa-da, laguna flotini mustahkamlagan. Boshida an’anaviy doj qalpog‘i — korno duke.',
      o: {
        tunic: '#a8323c', tunicDark: '#6b1a22', tunicLight: '#d05a64',
        armor: 'gold', emblem: '#f7df9b', emblemType: 'star', gem: '#8c1c2b',
        cape: '#7a1f28', capeDark: '#3f0c12', furCollar: true,
        head: { type: 'dogeCap', cap: '#f3ead4', shadow: '#c2b590', band: '#d4a347', jewel: '#8c1c2b' },
        shield: null, weapon: 'staff'
      }
    },
    {
      id: 'genoa', stateId: 'genoa',
      name: 'Simone Bokkanegra', alt: 'Genuya doji',
      state: 'Genuya respublikasi', capital: 'Genuya', years: '1356–1363', region: 'yevropa',
      color: '#cfd6e0', face: 'southernEuro', f: { hair: '#3a2e26', beardColor: '#3a2e26' },
      outfit: 'Qirmizi-oq Genuya libosi', weapon: 'Oltin tayoqcha',
      skill: 'Bank va flot',
      skillDesc: 'Genuya banklari va savdo floti orqali O‘rta yer dengizini qamrab oladi.',
      desc: 'Genuya respublikasining doji (1356–1363), savdo va moliya bilan shug‘ullangan nufuzli oiladan.',
      o: {
        tunic: '#8c1c2b', tunicDark: '#521018', tunicLight: '#c04a5a',
        armor: 'gold', emblem: '#f5eee2', emblemType: 'cross', gem: '#f5eee2',
        cape: '#e8e1d2', capeDark: '#b0a892', furCollar: true,
        head: { type: 'furHat', cap: '#8c1c2b', fur: '#e8e1d2', feather: null, jewel: '#d4a347' },
        shield: null, weapon: 'scepter'
      }
    },
    {
      id: 'france', stateId: 'france',
      name: 'Ioann II Yaxshi', alt: 'Fransiya qiroli',
      state: 'Fransiya qirolligi', capital: 'Parij', years: '1350–1364', region: 'yevropa',
      color: '#4f7fe0', face: 'european', f: { hair: '#5a3a22', beardColor: '#5a3a22' },
      outfit: 'Ko‘k Fransiya libosi', weapon: 'Hassa va davlat olmasi',
      skill: 'Ritsarlik sharafi',
      skillDesc: 'Ritsarlik qoidalariga sodiq qolib, jangda jasorat ko‘rsatadi.',
      desc: 'Fransiya qiroli (1350–1364), Valua sulolasidan; Yuz yillik urush davrida hukm surgan, 1360-yilda Angliya bilan tinchlik shartnomasini tuzishga harakat qilgan.',
      o: {
        tunic: '#1f3f9c', tunicDark: '#10255e', tunicLight: '#4f7fe0',
        armor: 'gold', emblem: '#f0d98a', emblemType: 'lily', gem: '#f0d98a',
        cape: '#14296b', capeDark: '#0a1840', furCollar: true,
        head: { type: 'regalCrown', style: 'arches', cap: '#14296b', gem: '#4f7fe0' },
        shield: null, weapon: 'regalia'
      }
    },
    {
      id: 'england', stateId: 'england',
      name: 'Eduard III', alt: 'Angliya qiroli',
      state: 'Angliya qirolligi', capital: 'London', years: '1327–1377', region: 'yevropa',
      color: '#d05a5a', face: 'european', f: { hair: '#8a6a4a', beardColor: '#8a6a4a' },
      outfit: 'Qirmizi Angliya libosi', weapon: 'To‘g‘ri qilich',
      skill: 'Uzun kamon',
      skillDesc: 'Kamondorlarni safga tizib, uzoq masofadan o‘q yomg‘iri yog‘diradi.',
      desc: 'Angliya qiroli (1327–1377), Plantagenetlar sulolasidan; Yuz yillik urushning dastlabki bosqichida Angliyani boshqargan.',
      o: {
        tunic: '#9c1f28', tunicDark: '#571016', tunicLight: '#d05a5a',
        armor: 'gold', emblem: '#f0d98a', emblemType: 'eagle', gem: '#1f3f7a',
        cape: '#1f3f7a', capeDark: '#0f2148', furCollar: true,
        head: { type: 'regalCrown', style: 'arches', cap: '#8c1c2b', gem: '#d05a5a' },
        shield: null, weapon: 'sword'
      }
    },
    {
      id: 'scotland', stateId: 'scotland',
      name: 'Devid II', alt: 'Shotlandiya qiroli',
      state: 'Shotlandiya qirolligi', capital: 'Edinburg', years: '1329–1371', region: 'yevropa',
      color: '#d6a04a', face: 'european', f: { hair: '#8a4a2a', beardColor: '#8a4a2a', iris: '#6a7f8f' },
      outfit: 'Oltin-ko‘k Shotland libosi', weapon: 'To‘g‘ri qilich',
      skill: 'Shotland toji',
      skillDesc: 'Tog‘li klanlarni birlashtirib, mustaqillikni himoya qiladi.',
      desc: 'Shotlandiya qiroli (1329–1371), Bryuslar sulolasidan; 1357-yilda Angliya asirligidan qaytgan.',
      o: {
        tunic: '#b8862f', tunicDark: '#6e4c12', tunicLight: '#e0b25a',
        armor: 'steel', emblem: '#f0d98a', emblemType: 'star', gem: '#2f4a8a',
        cape: '#2f4a8a', capeDark: '#16264a',
        head: { type: 'regalCrown', style: 'arches', cap: '#2f4a8a', gem: '#d6a04a' },
        shield: null, weapon: 'sword'
      }
    },
    {
      id: 'castile', stateId: 'castile',
      name: 'Pedro I', alt: 'Kastiliya qiroli (Shafqatsiz)',
      state: 'Kastiliya toji', capital: 'Toledo', years: '1350–1369', region: 'yevropa',
      color: '#d98a4a', face: 'southernEuro', f: { hair: '#2a1c14', beardColor: '#2a1c14' },
      outfit: 'Oltin-qirmizi Kastiliya libosi', weapon: 'To‘g‘ri qilich',
      skill: 'Toledo po‘lati',
      skillDesc: 'Toledoda ishlangan mustahkam po‘lat qurollar bilan qo‘shinni qurollantiradi.',
      desc: 'Kastiliya qiroli (1350–1369), Burgundiya sulolasidan; ichki urushlar va “Shafqatsiz” laqabi bilan tarixda qolgan.',
      o: {
        tunic: '#8c2a1c', tunicDark: '#52140c', tunicLight: '#d98a4a',
        armor: 'gold', emblem: '#f0d98a', emblemType: 'castle', gem: '#8c1c2b',
        cape: '#5c120c', capeDark: '#2f0805', furCollar: true,
        head: { type: 'regalCrown', style: 'arches', cap: '#8c1c2b', gem: '#d98a4a' },
        shield: null, weapon: 'sword'
      }
    },
    {
      id: 'aragon', stateId: 'aragon',
      name: 'Pedro IV', alt: 'Aragon qiroli',
      state: 'Aragon toji', capital: 'Barselona', years: '1336–1387', region: 'yevropa',
      color: '#e0c04a', face: 'southernEuro', f: { hair: '#2a1c14', beardColor: '#2a1c14' },
      outfit: 'Sariq-qirmizi Aragon libosi', weapon: 'Hassa va davlat olmasi',
      skill: 'O‘rta yer dengizi',
      skillDesc: 'Kataloniya savdogarlari va floti orqali dengiz yo‘llarini boshqaradi.',
      desc: 'Aragon qiroli (1336–1387), Barselona saroyida hukm surgan; Aragon tojining O‘rta yer dengizidagi kuchini saqlab qolgan.',
      o: {
        tunic: '#b8862f', tunicDark: '#6e4c12', tunicLight: '#e6c04a',
        armor: 'gold', emblem: '#b3261e', emblemType: 'bars', gem: '#8c1c2b',
        cape: '#8c2a1c', capeDark: '#4a120a', furCollar: true,
        head: { type: 'regalCrown', style: 'arches', cap: '#8c2a1c', gem: '#e0c04a' },
        shield: null, weapon: 'regalia'
      }
    },
    {
      id: 'portugal', stateId: 'portugal',
      name: 'Pedro I', alt: 'Portugaliya qiroli',
      state: 'Portugaliya qirolligi', capital: 'Lissabon', years: '1357–1367', region: 'yevropa',
      color: '#c9744a', face: 'southernEuro', f: { hair: '#2a1c14', beardColor: '#2a1c14' },
      outfit: 'Ko‘k-oq Portugaliya libosi', weapon: 'To‘g‘ri qilich',
      skill: 'Adolatli hukm',
      skillDesc: 'Adolatli qarorlari bilan xalq orasida “Adolatli” nom oladi.',
      desc: 'Portugaliya qiroli (1357–1367), Burgundiya sulolasidan; “Adolatli Pedro” nomi bilan mashhur.',
      o: {
        tunic: '#2a4a8c', tunicDark: '#12275c', tunicLight: '#5a7fd0',
        armor: 'gold', emblem: '#f5eee2', emblemType: 'cross', gem: '#8c1c2b',
        cape: '#8c2a1c', capeDark: '#4a120a',
        head: { type: 'regalCrown', style: 'arches', cap: '#2a4a8c', gem: '#c9744a' },
        shield: null, weapon: 'sword'
      }
    },
    {
      id: 'navarre', stateId: 'navarre',
      name: 'Karl II Yomon', alt: 'Navarra qiroli',
      state: 'Navarra qirolligi', capital: 'Pamplona', years: '1349–1387', region: 'yevropa',
      color: '#c95a6a', face: 'european', f: { hair: '#3a2a1c', beardColor: '#3a2a1c', iris: '#5b6f7f' },
      outfit: 'Qirmizi-oltin Navarra libosi', weapon: 'Oltin tayoqcha',
      skill: 'Ayyor siyosat',
      skillDesc: 'Yashirin ittifoqlar va hiylalar bilan o‘z taxtini mustahkamlaydi.',
      desc: 'Navarra qiroli (1349–1387), Evre sulolasidan; “Yomon” laqabi bilan mashhur ayyor siyosatchi.',
      o: {
        tunic: '#8c2a3a', tunicDark: '#521420', tunicLight: '#c95a6a',
        armor: 'gold', emblem: '#f0d98a', emblemType: 'star', gem: '#c95a6a',
        cape: '#4a1020', capeDark: '#260710', furCollar: true,
        head: { type: 'regalCrown', style: 'arches', cap: '#4a1020', gem: '#c95a6a' },
        shield: null, weapon: 'scepter'
      }
    },
    {
      id: 'granada', stateId: 'granada',
      name: 'Muhammad VI', alt: 'Granada amiri',
      state: 'Granada amirligi', capital: 'Granada', years: '1360–1362', region: 'yevropa',
      color: '#a84a6a', face: 'arab',
      outfit: 'Qirmizi Nasriy libosi', weapon: 'Egri qilich',
      skill: 'Alhambra nafasi',
      skillDesc: 'Alhambra saroyining sirlari va andalus madaniyati bilan dushmanni hayratga soladi.',
      desc: 'Granada amiri (1360–1362), Nasriylar sulolasidan; 1360-yilda taxtga o‘tirgan.',
      o: {
        tunic: '#8a2f4f', tunicDark: '#52162c', tunicLight: '#c05a82',
        armor: 'gold', emblem: '#f7df9b', emblemType: 'star', gem: '#a84a6a',
        cape: '#4f1830', capeDark: '#2a0c1a',
        head: { type: 'taj', cloth: '#8f2f4f', shadow: '#5c1c33', band: '#d4a347', jewel: '#a84a6a', feather: '#f0c0d0' },
        shield: null, weapon: 'saber'
      }
    },
    {
      id: 'denmark', stateId: 'denmark',
      name: 'Valdemar IV', alt: 'Daniya qiroli',
      state: 'Daniya qirolligi', capital: 'Kopengagen', years: '1340–1375', region: 'yevropa',
      color: '#d05a5a', face: 'european', f: { hair: '#8a7a66', beardColor: '#8a7a66', iris: '#5b6f7f' },
      outfit: 'Qirmizi-oq Daniya libosi', weapon: 'To‘g‘ri qilich',
      skill: 'Sovuq dengiz',
      skillDesc: 'Dengiz bo‘g‘izlarini nazorat qilib, savdo va baliqchilikdan daromad oladi.',
      desc: 'Daniya qiroli (1340–1375), Estridsenlar sulolasidan; Daniyani yagona davlatga birlashtirgan.',
      o: {
        tunic: '#a8323a', tunicDark: '#6b141c', tunicLight: '#d05a5a',
        armor: 'gold', emblem: '#f5eee2', emblemType: 'cross', gem: '#f5eee2',
        cape: '#6b141c', capeDark: '#360a10', furCollar: true,
        head: { type: 'regalCrown', style: 'arches', cap: '#8c1c2b', gem: '#d05a5a' },
        shield: null, weapon: 'sword'
      }
    },
    {
      id: 'sweden', stateId: 'sweden',
      name: 'Magnus IV', alt: 'Shvetsiya qiroli',
      state: 'Shvetsiya qirolligi', capital: 'Stokgolm', years: '1319–1364', region: 'yevropa',
      color: '#4a86c9', face: 'european', f: { hair: '#b08a55', beardColor: '#b08a55', iris: '#5b8ab0' },
      outfit: 'Ko‘k-oltin Shvetsiya libosi', weapon: 'Hassa va davlat olmasi',
      skill: 'Skandinaviya toji',
      skillDesc: 'Norvegiya va Shvetsiya tojlarini birlashtirib, shimoliy ittifoq tuzadi.',
      desc: 'Shvetsiya qiroli (1319–1364), Folkunglar sulolasidan; 1360-yillarda Norvegiya bilan birlashgan tojni boshqargan.',
      o: {
        tunic: '#2f5aa8', tunicDark: '#16305c', tunicLight: '#5a86d0',
        armor: 'gold', emblem: '#f0d98a', emblemType: 'star', gem: '#f0d98a',
        cape: '#16305c', capeDark: '#0a1830', furCollar: true,
        head: { type: 'regalCrown', style: 'arches', cap: '#16305c', gem: '#f0d98a' },
        shield: null, weapon: 'regalia'
      }
    },
    {
      id: 'hafsid', stateId: 'hafsid',
      name: 'Ishoq II', alt: 'Hafsiylar hukmdori',
      state: 'Hafsiylar', capital: 'Tunis', years: '1350–1369', region: 'afrika',
      color: '#5ab07a', face: 'berber',
      outfit: 'Yashil Mag‘rib libosi', weapon: 'Egri qilich',
      skill: 'Barbar dengizchilari',
      skillDesc: 'Tunis portidan dengizchilarni yuborib, savdo yo‘llarini qo‘riqlaydi.',
      desc: 'Hafsiylar sulolasi hukmdori (1350–1369), Tunis va Sharqiy Mag‘ribda hukm surgan.',
      o: {
        tunic: '#2f7a55', tunicDark: '#184a32', tunicLight: '#5ab07a',
        armor: 'gold', emblem: '#f7df9b', emblemType: 'star', gem: '#5ab07a',
        cape: '#184a32', capeDark: '#0c2619',
        head: { type: 'turban', cloth: '#3f9a6a', shadow: '#2a6b47', jewel: '#5ab07a' },
        shield: null, weapon: 'saber'
      }
    },
    {
      id: 'delhi', stateId: 'delhi',
      name: 'Firozshoh Tug‘luq', alt: 'Dehli sultoni',
      state: 'Dehli sultonligi', capital: 'Dehli', years: '1351–1388', region: 'janubiy',
      color: '#8f9aa8', face: 'indian',
      outfit: 'Ko‘k Dehli sulton libosi', weapon: 'Egri qilich',
      skill: 'Sug‘orish kanallari',
      skillDesc: 'Kanal va sug‘orish tarmoqlarini qurdirib, xalq farovonligini oshiradi.',
      desc: 'Dehli sultonligi hukmdori (1351–1388), Tug‘luqlar sulolasidan; qurilish va sug‘orish ishlariga katta e’tibor bergan.',
      o: {
        tunic: '#4a5f78', tunicDark: '#26364a', tunicLight: '#7a91aa',
        armor: 'gold', emblem: '#f7df9b', emblemType: 'star', gem: '#8f9aa8',
        cape: '#24303f', capeDark: '#121a24',
        head: { type: 'turban', cloth: '#3a8f6a', shadow: '#245c44', jewel: '#d4a347' },
        shield: null, weapon: 'saber'
      }
    },
    {
      id: 'bahmani', stateId: 'bahmani',
      name: 'Muhammadshoh I', alt: 'Bahmaniylar sultoni',
      state: 'Bahmaniylar sultonligi', capital: 'Gulbarga', years: '1358–1375', region: 'janubiy',
      color: '#4a9a9a', face: 'indian',
      outfit: 'Zangori Dekan libosi', weapon: 'Egri qilich',
      skill: 'Dekan sultoni',
      skillDesc: 'Dekan yaylasidagi qal’alarni birlashtirib, mustaqil sultonlikni mustahkamlaydi.',
      desc: 'Bahmaniylar sultonligining asoschilaridan biri (1358–1375), Gulbarga poytaxtligida hukm surgan.',
      o: {
        tunic: '#2f6f6f', tunicDark: '#173c3c', tunicLight: '#4a9a9a',
        armor: 'gold', emblem: '#f7df9b', emblemType: 'star', gem: '#4a9a9a',
        cape: '#173c3c', capeDark: '#0b1f1f',
        head: { type: 'taj', cloth: '#2f7f7f', shadow: '#184c4c', band: '#d4a347', jewel: '#4a9a9a', feather: '#d8f2f2' },
        shield: null, weapon: 'saber'
      }
    },
    {
      id: 'vijayanagara', stateId: 'vijayanagara',
      name: 'Bukka Raya I', alt: 'Vijayanagara hukmdori',
      state: 'Vijayanagara imperiyasi', capital: 'Vijayanagara', years: '1356–1377', region: 'janubiy',
      color: '#e09a3a', face: 'southIndian',
      outfit: 'Oltin ipak Vijayanagara libosi', weapon: 'To‘g‘ri qilich',
      skill: 'Vijayanagara qal’asi',
      skillDesc: 'Tosh qal’a va fil qo‘shini bilan janubiy imperiyani himoya qiladi.',
      desc: 'Vijayanagara imperiyasining hukmdori (1356–1377), Sangama sulolasidan; imperiya poytaxtini mustahkamlagan. Baland oltin kirita toji va janubiy hind qiyofasi bilan tasvirlangan.',
      o: {
        tunic: '#b06a1f', tunicDark: '#6b3c0c', tunicLight: '#e09a3a',
        armor: 'gold', emblem: '#b3261e', emblemType: 'sun', gem: '#b3261e',
        cape: '#7a3a10', capeDark: '#3f1c06',
        head: { type: 'indianCrown', metal: '#d4a347', gem: '#b3261e', gem2: '#1f8a5a' },
        shield: null, weapon: 'sword'
      }
    },
    {
      id: 'yuan', stateId: 'yuan',
      name: 'Tog‘on Temur', alt: 'Yuan imperatori, Buyuk xon',
      state: 'Yuan imperiyasi', capital: 'Xonbaliq', years: '1333–1370', region: 'sharqiy',
      color: '#e0cc6a', face: 'mongol', f: { skin: '#c08550', skinD: '#9a653a', skinL: '#d9a36f', slant: 12 },
      outfit: 'Oltin Yuan imperator libosi', weapon: 'Egri qilich',
      skill: 'Buyuk Yuan farmoni',
      skillDesc: 'Yuan imperiyasining buyuk xoni sifatida Xitoy va dashtni bir hokimiyat ostida ushlab turadi.',
      desc: 'Yuan imperiyasi imperatori (1333–1370), Buyuk xon. Mo‘g‘uliston va Xitoyni boshqargan; hukmronligining so‘nggi yillarida qo‘zg‘olonlar avj olgan. Qisiq qiyalangan ko‘zlar, to‘q teri, o‘rilgan sochlar va zarhal mo‘g‘ul imperator qalpog‘i bilan tasvirlangan.',
      o: {
        tunic: '#c9a227', tunicDark: '#7a5a10', tunicLight: '#efd36a',
        armor: 'gold', emblem: '#8c1c2b', emblemType: 'sun', gem: '#1f8a5a',
        cape: '#8c1c2b', capeDark: '#4a0c14',
        head: { type: 'mongolHat', imperial: true, cap: '#c9a227', capDark: '#8f6c12', fur: '#3a2a1c', tassel: '#b3261e', jewel: '#1f8a5a' },
        shield: null, weapon: 'saber', braids: true
      }
    }
  ];

  /* Har bir hukmdor uchun fon ranglari va tashqi qiyofa presetini tayyorlash */
  RULERS.forEach(function (r) {
    var o = r.o || (r.o = {});
    o.bg0 = shade(r.color, -0.55);
    o.bg1 = shade(r.color, -0.84);
    o.accent = shade(r.color, 0.38);
    var base = FACES[r.face] || FACES.persian;
    var merged = {};
    Object.keys(base).forEach(function (k) { merged[k] = base[k]; });
    if (r.f) Object.keys(r.f).forEach(function (k) { merged[k] = r.f[k]; });
    o.face = merged;
  });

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
    if (type === 'star' || type === 'sun') {
      var pts = '';
      var n = type === 'sun' ? 16 : 16;
      for (var i = 0; i < n; i++) {
        var r = (i % 2 === 0) ? 15 : (type === 'sun' ? 8 : 6.5);
        var a = (Math.PI / 8) * i - Math.PI / 2;
        pts += (150 + Math.cos(a) * r).toFixed(1) + ',' + (246 + Math.sin(a) * r).toFixed(1) + ' ';
      }
      return '<polygon points="' + pts + '" fill="' + c + '"/><circle cx="150" cy="246" r="' + (type === 'sun' ? 5.2 : 4) + '" fill="' + (type === 'sun' ? '#fff3c4' : pal.dark) + '"/>';
    }
    if (type === 'cross') {
      return '<path d="M145 228 H155 V240 H167 V250 H155 V264 H145 V250 H133 V240 H145 Z" fill="' + c + '"/>' +
        '<circle cx="150" cy="246" r="2.6" fill="' + pal.dark + '" opacity="0.55"/>';
    }
    if (type === 'eagle') {
      return '<g fill="' + c + '">' +
        '<path d="M150 232 L143 228 L137 234 L143 237 L131 238 L124 247 L136 247 L131 257 L144 253 L150 263 L156 253 L169 257 L164 247 L176 247 L169 238 L157 237 L163 234 L157 228 Z"/>' +
        '<circle cx="150" cy="227" r="3.2"/><path d="M153 226 L160 229 L153 231 Z"/>' +
        '</g>';
    }
    if (type === 'lily') {
      return '<g fill="' + c + '">' +
        '<path d="M150 228 Q144 237 148 247 L140 242 Q137 252 150 260 Q163 252 160 242 L152 247 Q156 237 150 228 Z"/>' +
        '<path d="M150 247 Q143 250 140 258 Q147 254 150 261 Q153 254 160 258 Q157 250 150 247 Z"/>' +
        '<rect x="140" y="250" width="20" height="3.6" rx="1.8"/>' +
        '</g>';
    }
    if (type === 'bars') {
      return '<g fill="' + c + '">' +
        '<rect x="136" y="230" width="5.2" height="32" rx="2"/><rect x="144.2" y="230" width="5.2" height="32" rx="2"/>' +
        '<rect x="152.4" y="230" width="5.2" height="32" rx="2"/><rect x="160.6" y="230" width="5.2" height="32" rx="2"/>' +
        '</g>';
    }
    if (type === 'castle') {
      return '<g fill="' + c + '">' +
        '<path d="M134 264 V242 H139 V235 H146 V242 H154 V235 H161 V242 H166 V264 Z"/>' +
        '</g><path d="M146 264 V256 Q150 251 154 256 V264 Z" fill="' + pal.dark + '"/>';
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
    var f = o.face || {};
    var hairC = f.hair || '#2a1c12';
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
    /* --- Yangi hukmdor bosh kiyimlari uchun orqa qismlar --- */
    if (hd.type === 'mongolHat') {
      /* quloqchinining ensa qanotlari */
      s += '<path d="M112 100 Q108 138 120 166 L132 160 Q124 132 126 104 Z" fill="' + (hd.fur || '#3a2a1c') + '" stroke="#2a1a0e" stroke-width="2"/>';
      s += '<path d="M188 100 Q192 138 180 166 L168 160 Q176 132 174 104 Z" fill="' + (hd.fur || '#3a2a1c') + '" stroke="#2a1a0e" stroke-width="2"/>';
    }
    if (hd.type === 'papalTiara') {
      /* tiaradan tushgan oq lentalar */
      s += '<path d="M114 104 Q104 140 110 180 L124 176 Q118 140 124 108 Z" fill="' + (hd.cloth || '#f4eee0') + '" stroke="' + (hd.shadow || '#c2b89c') + '" stroke-width="2"/>';
      s += '<path d="M186 104 Q196 140 190 180 L176 176 Q182 140 176 108 Z" fill="' + (hd.cloth || '#f4eee0') + '" stroke="' + (hd.shadow || '#c2b89c') + '" stroke-width="2"/>';
    }
    if (hd.type === 'veilCrown') {
      /* soch va parda */
      s += '<path d="M118 100 Q100 126 102 182 Q108 200 130 194 Q116 162 124 118 Z" fill="' + hairC + '"/>';
      s += '<path d="M182 100 Q200 126 198 182 Q192 200 170 194 Q184 162 176 118 Z" fill="' + hairC + '"/>';
      s += '<path d="M110 104 Q88 150 84 206 Q108 200 128 186 Q108 158 122 112 Z" fill="' + (hd.veil || '#d9c8ee') + '" stroke="' + (hd.veilDark || '#8a6bb0') + '" stroke-width="2"/>';
      s += '<path d="M190 104 Q212 150 216 206 Q192 200 172 186 Q192 158 178 112 Z" fill="' + (hd.veil || '#d9c8ee') + '" stroke="' + (hd.veilDark || '#8a6bb0') + '" stroke-width="2"/>';
    }
    if (o.face) {
      var sideHair = (hd.type === 'regalCrown' || hd.type === 'indianCrown' || hd.type === 'taj' || hd.type === 'dogeCap' || hd.type === 'furHat');
      if (sideHair) {
        s += '<path d="M118 104 Q110 128 117 152 L127 136 Z" fill="' + hairC + '"/>';
        s += '<path d="M182 104 Q190 128 183 152 L173 136 Z" fill="' + hairC + '"/>';
      }
      if (o.braids && hd.type === 'mongolHat') {
        /* mo‘g‘ul o‘rilgan sochlari */
        s += '<path d="M117 134 Q103 164 112 204" stroke="' + hairC + '" stroke-width="8" fill="none" stroke-linecap="round"/>';
        s += '<path d="M117 134 Q103 164 112 204" stroke="' + shade(hairC, 0.22) + '" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.5"/>';
        s += '<path d="M183 134 Q197 164 188 204" stroke="' + hairC + '" stroke-width="8" fill="none" stroke-linecap="round"/>';
        s += '<path d="M183 134 Q197 164 188 204" stroke="' + shade(hairC, 0.22) + '" stroke-width="2" fill="none" stroke-linecap="round" opacity="0.5"/>';
        s += '<rect x="105" y="198" width="14" height="5.5" rx="2.5" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="1.4"/>';
        s += '<rect x="181" y="198" width="14" height="5.5" rx="2.5" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="1.4"/>';
      }
    }
    return s;
  }

  function faceStyle(o) {
    var f = o.face || {};
    return {
      skin: f.skin || SKIN, skinD: f.skinD || SKIN_D, skinL: f.skinL || SKIN_L,
      ink: f.ink || INK, white: f.white || '#fff8ec', eye: f.eye || 'default',
      slant: f.slant != null ? f.slant : 0, iris: f.iris || '#3a2416',
      irisR: f.irisR || 2.4, browW: f.browW || 3.4, browY: f.browY || 0,
      beard: f.beard || '', beardColor: f.beardColor || INK,
      hair: f.hair || '#2a1c12', female: !!f.female
    };
  }

  function eyeMarkup(cx, cy, side, f) {
    if (f.eye === 'default') {
      if (side < 0) {
        return '<ellipse cx="137" cy="128" rx="5.6" ry="3.2" fill="#fff8ec"/><circle cx="137.6" cy="128" r="2.4" fill="#3a2416"/><circle cx="138.4" cy="127.2" r="0.8" fill="#fff"/>';
      }
      return '<ellipse cx="163" cy="128" rx="5.6" ry="3.2" fill="#fff8ec"/><circle cx="162.4" cy="128" r="2.4" fill="#3a2416"/><circle cx="163.2" cy="127.2" r="0.8" fill="#fff"/>';
    }
    var rx = 5.8, ry = 3.0;
    if (f.eye === 'narrow') { rx = 6.2; ry = 2.2; }
    else if (f.eye === 'almond') { rx = 5.9; ry = 2.85; }
    else if (f.eye === 'round') { rx = 5.6; ry = 3.55; }
    var rot = -side * f.slant;
    var ix = cx - side * 0.6;
    var g = '<g transform="rotate(' + rot.toFixed(1) + ' ' + cx + ' ' + cy + ')">';
    g += '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f.white + '"/>';
    g += '<circle cx="' + ix + '" cy="' + cy + '" r="' + Math.min(f.irisR, ry + 0.1).toFixed(2) + '" fill="' + f.iris + '"/>';
    g += '<circle cx="' + (ix + 0.8) + '" cy="' + (cy - 0.8) + '" r="0.75" fill="#fff"/>';
    g += '<path d="M' + (cx - rx - 0.4) + ' ' + cy + ' Q' + cx + ' ' + (cy - ry - 1.8) + ' ' + (cx + rx + 0.4) + ' ' + cy + '" fill="none" stroke="' + f.ink + '" stroke-width="1.7" stroke-linecap="round"/>';
    if (f.eye === 'narrow') {
      /* epikant burma — qisiq ko‘zning ichki burchagi */
      var inn = cx - side * (rx - 0.2);
      g += '<path d="M' + inn + ' ' + (cy - ry - 0.2) + ' Q' + (cx - side * (rx - 2.6)) + ' ' + (cy + 0.4) + ' ' + inn + ' ' + (cy + 1.1) + '" fill="none" stroke="' + f.skinD + '" stroke-width="1.5" stroke-linecap="round"/>';
    }
    g += '</g>';
    return g;
  }

  function face(o) {
    var hd = o.head;
    var f = faceStyle(o);
    var s = '';
    var skin = f.skin, skinD = f.skinD, skinL = f.skinL, ink = f.ink;
    /* quloqlar */
    s += '<circle cx="119" cy="128" r="6.5" fill="' + skin + '" stroke="' + skinD + '" stroke-width="1.6"/>';
    s += '<circle cx="181" cy="128" r="6.5" fill="' + skin + '" stroke="' + skinD + '" stroke-width="1.6"/>';
    /* yuz */
    s += '<path d="M120 104 Q120 80 150 78 Q180 80 180 104 L179 134 Q177 158 150 166 Q123 158 121 134 Z" fill="' + skin + '"/>';
    s += '<path d="M168 92 Q180 102 180 126 Q177 154 150 165 Q168 152 171 128 Q172 108 168 92 Z" fill="' + skinD + '" opacity="0.45"/>';
    s += '<path d="M128 97 Q150 90 172 97" stroke="' + skinL + '" stroke-width="3" fill="none" opacity="0.55"/>';
    if (f.female) {
      s += '<ellipse cx="131" cy="142" rx="7" ry="3.4" fill="#e88f7c" opacity="0.3"/>';
      s += '<ellipse cx="169" cy="142" rx="7" ry="3.4" fill="#e88f7c" opacity="0.3"/>';
    }
    /* qoshlar */
    if (f.eye === 'default') {
      s += '<path d="M128 120 Q136 114 146 118" stroke="' + ink + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
      s += '<path d="M172 120 Q164 114 154 118" stroke="' + ink + '" stroke-width="3.4" fill="none" stroke-linecap="round"/>';
    } else {
      var by = f.browY;
      s += '<path d="M128 ' + (120 + by) + ' Q136 ' + (114 + by) + ' 146 ' + (118 + by) + '" stroke="' + ink + '" stroke-width="' + f.browW + '" fill="none" stroke-linecap="round"/>';
      s += '<path d="M172 ' + (120 + by) + ' Q164 ' + (114 + by) + ' 154 ' + (118 + by) + '" stroke="' + ink + '" stroke-width="' + f.browW + '" fill="none" stroke-linecap="round"/>';
    }
    /* ko‘zlar */
    s += eyeMarkup(137, 128, -1, f);
    s += eyeMarkup(163, 128, 1, f);
    /* burun */
    s += '<path d="M150 124 L146.5 140 Q150 144 153.5 140" stroke="' + skinD + '" stroke-width="2" fill="none" stroke-linecap="round"/>';
    /* soqol va og‘iz */
    var beard = f.beard || (hd.type === 'hood' ? 'short' : 'long');
    var bc = f.beardColor;
    if (beard === 'none' || beard === 'mustache' || beard === 'goatee') {
      if (f.female) {
        s += '<path d="M141.5 148 Q150 152.5 158.5 148 Q150 156.5 141.5 148 Z" fill="#b4584c"/>';
        s += '<path d="M144 150 Q150 153 156 150" stroke="#8a3a31" stroke-width="1.2" fill="none" stroke-linecap="round"/>';
      } else {
        s += '<path d="M143 150 Q150 153.2 157 150" stroke="#7a4032" stroke-width="1.8" fill="none" stroke-linecap="round"/>';
      }
    }
    if (beard !== 'none') {
      /* mo‘ylab */
      s += '<path d="M131 146 Q141 138 150 144 Q159 138 169 146 Q160 151 150 148 Q140 151 131 146 Z" fill="' + bc + '"/>';
    }
    if (beard === 'long') {
      s += '<path d="M123 136 Q124 158 140 166 Q146 172 150 182 Q154 172 160 166 Q176 158 177 136 Q172 151 160 153 Q150 157 140 153 Q128 151 123 136 Z" fill="' + bc + '"/>';
      s += '<path d="M142 158 Q150 164 158 158" stroke="' + (bc === INK ? '#4a3527' : shade(bc, 0.24)) + '" stroke-width="2" fill="none" opacity="0.7"/>';
    } else if (beard === 'short') {
      s += '<path d="M123 136 Q124 156 138 162 Q144 166 150 172 Q156 166 162 162 Q176 156 177 136 Q172 149 160 151 Q150 155 140 151 Q128 149 123 136 Z" fill="' + bc + '"/>';
    } else if (beard === 'full') {
      s += '<path d="M122 136 Q121 160 139 170 Q146 175 150 184 Q154 175 161 170 Q179 160 178 136 Q172 152 160 154 Q150 158 140 154 Q128 152 122 136 Z" fill="' + bc + '"/>';
      s += '<path d="M138 160 Q150 168 162 160 M144 170 Q150 174 156 170" stroke="' + shade(bc, 0.26) + '" stroke-width="2" fill="none" opacity="0.55"/>';
    } else if (beard === 'goatee') {
      s += '<path d="M142 156 Q150 152 158 156 Q161 168 150 180 Q139 168 142 156 Z" fill="' + bc + '"/>';
      s += '<path d="M146 162 Q150 165 154 162" stroke="' + shade(bc, 0.24) + '" stroke-width="1.6" fill="none" opacity="0.55"/>';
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
      if (hd.cross) {
        var cc = hd.crossColor || '#141414';
        s += '<path d="M150 64 V82 M143 70 H157" stroke="' + cc + '" stroke-width="4.6" stroke-linecap="square"/>';
      }
    } else if (hd.type === 'mongolHat') {
      /* Mo‘g‘ul / dasht qalpog‘i: mo‘ynali quloqchin, tepasida tug‘ va kokil */
      var cap = hd.cap || '#8a5a2a', capD = hd.capDark || '#5c3a18', fur = hd.fur || '#3a2a1c';
      s += '<path d="M118 100 Q116 54 150 44 Q184 54 182 100 Z" fill="' + cap + '" stroke="' + capD + '" stroke-width="2.2"/>';
      s += '<path d="M136 50 Q130 72 131 98 M164 50 Q170 72 169 98" stroke="' + capD + '" stroke-width="1.6" fill="none" opacity="0.5"/>';
      if (hd.imperial) {
        /* Yuan imperatorining zarhal tepa qismi */
        s += '<path d="M140 48 Q150 34 160 48 Z" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="1.8"/>';
        s += '<circle cx="150" cy="34" r="6.4" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="1.8"/>';
        s += '<circle cx="150" cy="34" r="2.7" fill="' + (hd.jewel || '#1f8a5a') + '"/>';
        s += '<path d="M144 30 Q128 22 118 36 Q130 36 136 46 Z" fill="' + (hd.tassel || '#b3261e') + '"/>';
        s += '<path d="M156 30 Q172 22 182 36 Q170 36 164 46 Z" fill="' + (hd.tassel || '#b3261e') + '"/>';
        s += '<path d="M150 28 Q154 12 170 10 Q162 20 160 32 Z" fill="' + (hd.tassel || '#b3261e') + '"/>';
        s += '<path d="M114 88 Q150 76 186 88" stroke="' + GOLD + '" stroke-width="4" fill="none" stroke-linecap="round"/>';
      } else {
        s += '<circle cx="150" cy="40" r="6" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="1.8"/>';
        s += '<circle cx="150" cy="40" r="2.4" fill="' + (hd.jewel || '#b3261e') + '"/>';
        s += '<path d="M150 34 Q154 20 168 16 Q160 28 158 40 Z" fill="' + (hd.tassel || '#b3261e') + '"/>';
        s += '<path d="M146 34 Q140 22 128 20 Q136 28 140 40 Z" fill="' + (hd.tassel || '#b3261e') + '" opacity="0.9"/>';
      }
      /* mo‘yna hoshiya */
      s += '<path d="M108 90 Q150 74 192 90 L190 110 Q150 94 110 110 Z" fill="' + fur + '" stroke="#2a1a0e" stroke-width="2.4" stroke-linejoin="round"/>';
      s += '<path d="M118 92 Q150 82 182 92 M116 102 Q150 92 184 102" stroke="#ffffff" stroke-width="2" fill="none" opacity="0.15"/>';
      s += '<circle cx="150" cy="99" r="7" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="2"/><circle cx="150" cy="99" r="3" fill="' + (hd.jewel || '#b3261e') + '"/>';
    } else if (hd.type === 'taj') {
      /* Forscha baland taj — o‘rama toj va oltin hoshiya */
      var cloth = hd.cloth || '#2f4fa8', shadow = hd.shadow || '#1c316b', band = hd.band || GOLD;
      s += '<path d="M120 98 Q120 58 150 32 Q180 58 180 98 Z" fill="' + cloth + '" stroke="' + shadow + '" stroke-width="2.4"/>';
      s += '<path d="M124 84 Q150 68 176 84 M130 68 Q150 54 170 68 M138 52 Q150 44 162 52" stroke="' + shadow + '" stroke-width="3" fill="none" stroke-linecap="round" opacity="0.85"/>';
      s += '<path d="M126 90 Q150 76 174 90" stroke="' + shade(cloth, 0.3) + '" stroke-width="2.2" fill="none" opacity="0.65"/>';
      if (hd.feather) {
        s += '<path d="M150 38 Q166 10 192 12 Q178 26 176 44 Q166 26 150 46 Z" fill="' + hd.feather + '" stroke="#00000030" stroke-width="1.5"/>';
        s += '<path d="M156 36 Q174 20 188 16" stroke="#00000035" stroke-width="1.4" fill="none"/>';
      }
      s += '<rect x="115" y="88" width="70" height="14" rx="7" fill="' + band + '" stroke="' + GOLD_D + '" stroke-width="2"/>';
      s += '<circle cx="150" cy="95" r="5" fill="' + (hd.jewel || '#4b7bec') + '" stroke="' + GOLD_D + '" stroke-width="1.6"/>';
      s += '<circle cx="132" cy="95" r="2.4" fill="#fff3c4"/><circle cx="168" cy="95" r="2.4" fill="#fff3c4"/>';
    } else if (hd.type === 'regalCrown') {
      var gem = hd.gem || '#d4a347', ccap = hd.cap || '#8c1c2b';
      if (hd.style === 'byzantine') {
        /* Vizantiya diademasi va marvarid pendiliyalar */
        s += '<path d="M120 96 Q122 66 150 58 Q178 66 180 96 Z" fill="' + ccap + '" stroke="#00000030" stroke-width="2"/>';
        s += '<path d="M114 94 Q116 72 132 64 L138 80 L150 56 L162 80 L168 64 Q184 72 186 94 Q150 84 114 94 Z" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="2.2" stroke-linejoin="round"/>';
        s += '<path d="M150 38 V58 M144 44 H156" stroke="' + GOLD + '" stroke-width="4" stroke-linecap="round"/>';
        s += '<path d="M114 96 L112 128 M186 96 L188 128" stroke="' + GOLD + '" stroke-width="2"/>';
        var py, j;
        for (j = 0; j < 4; j++) {
          py = 102 + j * 7.5;
          s += '<circle cx="' + (113.7 - j * 0.5) + '" cy="' + py + '" r="2.3" fill="#fff6df" stroke="' + GOLD_D + '" stroke-width="0.8"/>';
          s += '<circle cx="' + (186.3 + j * 0.5) + '" cy="' + py + '" r="2.3" fill="#fff6df" stroke="' + GOLD_D + '" stroke-width="0.8"/>';
        }
        s += '<circle cx="150" cy="80" r="4.4" fill="' + gem + '" stroke="' + GOLD_D + '" stroke-width="1.4"/>';
        s += '<circle cx="133" cy="86" r="2.6" fill="#fff3c4"/><circle cx="167" cy="86" r="2.6" fill="#fff3c4"/>';
        s += '<circle cx="126" cy="75" r="2.2" fill="#fff6df"/><circle cx="174" cy="75" r="2.2" fill="#fff6df"/>';
      } else if (hd.style === 'circlet') {
        /* Gersog / knyazning oddiy oltin diademasi */
        s += '<path d="M131 90 L135 78 L140 88 Z M146 86 L150 72 L154 86 Z M160 88 L165 78 L169 90 Z" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="1.4" stroke-linejoin="round"/>';
        s += '<path d="M117 96 Q150 82 183 96 L183 108 Q150 94 117 108 Z" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="2"/>';
        s += '<path d="M120 100 Q150 88 180 100" stroke="' + GOLD_L + '" stroke-width="2.2" fill="none" opacity="0.8"/>';
        s += '<circle cx="150" cy="99" r="4.4" fill="' + gem + '" stroke="' + GOLD_D + '" stroke-width="1.4"/>';
        s += '<circle cx="133" cy="100" r="2.4" fill="#fff3c4"/><circle cx="167" cy="100" r="2.4" fill="#fff3c4"/>';
      } else if (hd.style === 'imperial') {
        /* Muqaddas Rim imperatorining baland toji */
        s += '<path d="M122 92 Q126 66 150 58 Q174 66 178 92 Z" fill="' + ccap + '" stroke="#00000030" stroke-width="2"/>';
        s += '<path d="M116 92 Q116 78 124 70 L132 82 L140 56 L150 74 L160 56 L168 82 L176 70 Q184 78 184 92 Q150 82 116 92 Z" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="2.2" stroke-linejoin="round"/>';
        s += '<path d="M128 76 Q150 40 172 76" fill="none" stroke="' + GOLD + '" stroke-width="4.5"/>';
        s += '<path d="M137 66 Q150 38 163 66" fill="none" stroke="' + GOLD + '" stroke-width="4"/>';
        s += '<circle cx="150" cy="52" r="7" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="2"/>';
        s += '<path d="M150 26 V44 M142 34 H158" stroke="' + GOLD + '" stroke-width="4" stroke-linecap="round"/>';
        s += '<circle cx="141" cy="62" r="3.2" fill="' + gem + '"/><circle cx="159" cy="62" r="3.2" fill="' + gem + '"/><circle cx="150" cy="80" r="3.6" fill="' + gem + '"/><circle cx="131" cy="86" r="2.6" fill="#f7df9b"/><circle cx="169" cy="86" r="2.6" fill="#f7df9b"/>';
      } else {
        /* G‘arbiy Yevropa qirol toji: yoylar, shar va xoch */
        s += '<path d="M120 92 Q124 62 150 54 Q176 62 180 92 Z" fill="' + ccap + '" stroke="#00000030" stroke-width="2"/>';
        s += '<path d="M116 92 L116 74 L127 84 L137 62 L150 82 L163 62 L173 84 L184 74 L184 92 Q150 82 116 92 Z" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="2.2" stroke-linejoin="round"/>';
        s += '<path d="M122 80 Q150 44 178 80" fill="none" stroke="' + GOLD + '" stroke-width="5"/>';
        s += '<path d="M122 80 Q150 44 178 80" fill="none" stroke="' + GOLD_L + '" stroke-width="1.6" opacity="0.8"/>';
        s += '<circle cx="150" cy="48" r="7" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="2"/>';
        s += '<path d="M150 34 V44 M145 38 H155" stroke="' + GOLD_L + '" stroke-width="3" stroke-linecap="round"/>';
        s += '<path d="M119 86 Q150 76 181 86" stroke="' + GOLD_L + '" stroke-width="2.4" fill="none" opacity="0.8"/>';
        s += '<circle cx="133" cy="84" r="2.8" fill="' + gem + '"/><circle cx="150" cy="78" r="3.4" fill="' + gem + '"/><circle cx="167" cy="84" r="2.8" fill="' + gem + '"/>';
      }
    } else if (hd.type === 'papalTiara') {
      /* Uch qator tojli papa tiarasi */
      var ptc = hd.cloth || '#f4eee0', pts = hd.shadow || '#c2b89c', pj = hd.jewel || '#8c1c2b';
      s += '<path d="M124 94 Q122 60 136 38 Q150 20 164 38 Q178 60 176 94 Z" fill="' + ptc + '" stroke="' + pts + '" stroke-width="2.4"/>';
      s += '<path d="M124 84 Q150 76 176 84" stroke="' + GOLD + '" stroke-width="6" fill="none"/>';
      s += '<path d="M128 66 Q150 58 172 66" stroke="' + GOLD + '" stroke-width="6" fill="none"/>';
      s += '<path d="M134 48 Q150 42 166 48" stroke="' + GOLD + '" stroke-width="6" fill="none"/>';
      s += '<path d="M127 82 Q150 75 173 82 M131 64 Q150 57 169 64 M137 46 Q150 41 163 46" stroke="' + GOLD_L + '" stroke-width="1.8" fill="none" opacity="0.8"/>';
      s += '<circle cx="150" cy="80" r="3.4" fill="' + pj + '"/><circle cx="138" cy="63" r="3" fill="' + pj + '"/><circle cx="162" cy="63" r="3" fill="' + pj + '"/><circle cx="150" cy="46" r="2.8" fill="' + pj + '"/>';
      s += '<path d="M150 8 V28 M143 14 H157" stroke="' + GOLD + '" stroke-width="4.2" stroke-linecap="round"/>';
      s += '<path d="M118 92 Q150 82 182 92 L182 102 Q150 92 118 102 Z" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="2"/>';
      s += '<circle cx="150" cy="96" r="4" fill="' + pj + '" stroke="' + GOLD_D + '" stroke-width="1.4"/>';
    } else if (hd.type === 'dogeCap') {
      /* Venetsiya dojining korno duke qalpog‘i */
      var dcap = hd.cap || '#f3ead4', dsh = hd.shadow || '#c2b590', dband = hd.band || GOLD;
      s += '<path d="M116 98 Q112 54 150 42 Q188 54 184 98 Z" fill="' + dcap + '" stroke="' + dsh + '" stroke-width="2.4"/>';
      s += '<path d="M130 50 Q124 72 128 96 M170 50 Q176 72 172 96" stroke="' + dsh + '" stroke-width="2" fill="none" opacity="0.55"/>';
      s += '<path d="M150 40 Q156 20 176 22 Q168 34 166 48 Z" fill="' + dcap + '" stroke="' + dsh + '" stroke-width="2"/>';
      s += '<rect x="114" y="88" width="72" height="14" rx="7" fill="' + dband + '" stroke="' + GOLD_D + '" stroke-width="2"/>';
      s += '<circle cx="150" cy="95" r="5" fill="' + (hd.jewel || '#8c1c2b') + '" stroke="' + GOLD_D + '" stroke-width="1.6"/>';
      s += '<circle cx="132" cy="95" r="2.4" fill="#fff3c4"/><circle cx="168" cy="95" r="2.4" fill="#fff3c4"/>';
      s += '<circle cx="150" cy="42" r="4.6" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="1.6"/>';
    } else if (hd.type === 'indianCrown') {
      /* Janubiy Hindiston kirita toji */
      var im = hd.metal || GOLD, ig = hd.gem || '#b3261e', ig2 = hd.gem2 || '#1f8a5a';
      s += '<path d="M122 94 L134 62 L142 70 L150 34 L158 70 L166 62 L178 94 Q150 84 122 94 Z" fill="' + im + '" stroke="' + GOLD_D + '" stroke-width="2.2" stroke-linejoin="round"/>';
      s += '<path d="M126 82 Q150 72 174 82 M134 64 Q150 56 166 64" stroke="' + GOLD_L + '" stroke-width="2.2" fill="none" opacity="0.75"/>';
      s += '<circle cx="150" cy="28" r="6" fill="' + im + '" stroke="' + GOLD_D + '" stroke-width="1.8"/><circle cx="150" cy="28" r="2.6" fill="' + ig + '"/>';
      s += '<path d="M118 92 Q150 82 182 92 L182 104 Q150 94 118 104 Z" fill="' + im + '" stroke="' + GOLD_D + '" stroke-width="2"/>';
      s += '<circle cx="129" cy="98" r="3" fill="' + ig2 + '"/><circle cx="140" cy="94" r="3.4" fill="' + ig + '"/><circle cx="150" cy="92" r="4" fill="' + ig + '"/><circle cx="160" cy="94" r="3.4" fill="' + ig + '"/><circle cx="171" cy="98" r="3" fill="' + ig2 + '"/>';
      s += '<circle cx="118" cy="112" r="4.2" fill="' + im + '" stroke="' + GOLD_D + '" stroke-width="1.4"/><circle cx="182" cy="112" r="4.2" fill="' + im + '" stroke="' + GOLD_D + '" stroke-width="1.4"/>';
    } else if (hd.type === 'veilCrown') {
      /* Qirolicha toji va soch ustki qismi */
      var vg = hd.gem || '#9b6ad6';
      s += '<path d="M120 92 Q124 64 150 52 Q176 64 180 92 Z" fill="#6b4426" stroke="#4a2d18" stroke-width="2"/>';
      s += '<path d="M126 76 Q150 64 174 76 M132 64 Q150 56 168 64" stroke="#4a2d18" stroke-width="2.2" fill="none" opacity="0.5"/>';
      s += '<path d="M118 92 L122 72 L132 82 L140 62 L150 80 L160 62 L168 82 L178 72 L182 92 Q150 82 118 92 Z" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="2.2" stroke-linejoin="round"/>';
      s += '<path d="M120 86 Q150 76 180 86" stroke="' + GOLD_L + '" stroke-width="2.4" fill="none" opacity="0.8"/>';
      s += '<circle cx="150" cy="82" r="4.2" fill="' + vg + '" stroke="' + GOLD_D + '" stroke-width="1.4"/>';
      s += '<circle cx="131" cy="86" r="2.6" fill="#fff3c4"/><circle cx="169" cy="86" r="2.6" fill="#fff3c4"/>';
      s += '<circle cx="140" cy="68" r="2.6" fill="' + vg + '"/><circle cx="160" cy="68" r="2.6" fill="' + vg + '"/>';
    }
    return s;
  }

  function shield(o) {
    var cx = 64, cy = 266, r = 44;
    var s = '<g>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + o.color + '" stroke="' + o.rim + '" stroke-width="7"/>';
    s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (r - 11) + '" fill="none" stroke="' + o.rim + '" stroke-width="2" opacity="0.75"/>';
    s += '<path d="M' + (cx - 30) + ' ' + (cy - 16) + ' Q' + (cx - 16) + ' ' + (cy - 36) + ' ' + (cx + 8) + ' ' + (cy - 36) + '" stroke="#ffffff" stroke-width="3.5" fill="none" opacity="0.25" stroke-linecap="round"/>';
    if (o.emblem === 'cross') {
      /* xoch — ritsar va salib yurishi qalqoni */
      s += '<path d="M' + cx + ' ' + (cy - 30) + ' V' + (cy + 30) + ' M' + (cx - 30) + ' ' + cy + ' H' + (cx + 30) + '" stroke="' + o.rim + '" stroke-width="10" stroke-linecap="square"/>';
      s += '<path d="M' + cx + ' ' + (cy - 26) + ' V' + (cy + 26) + ' M' + (cx - 26) + ' ' + cy + ' H' + (cx + 26) + '" stroke="#ffffff" stroke-width="2.2" opacity="0.5" stroke-linecap="square"/>';
    } else if (o.emblem && o.emblem !== 'rings') {
      /* Yulduz / tamg‘a */
      var sp = '';
      for (var si = 0; si < 16; si++) {
        var sr = (si % 2 === 0) ? 15 : 6.5;
        var sa = (Math.PI / 8) * si - Math.PI / 2;
        sp += (cx + Math.cos(sa) * sr).toFixed(1) + ',' + (cy - 2 + Math.sin(sa) * sr).toFixed(1) + ' ';
      }
      s += '<polygon points="' + sp + '" fill="' + o.rim + '" opacity="0.95"/><circle cx="' + cx + '" cy="' + (cy - 2) + '" r="4" fill="' + o.color + '"/>';
    } else {
      /* Temuriylar uch halqasi */
      s += '<g fill="none" stroke="' + o.rim + '" stroke-width="2.4" opacity="0.95">' +
        '<circle cx="' + cx + '" cy="' + (cy - 10) + '" r="6"/><circle cx="' + (cx - 9) + '" cy="' + (cy + 4) + '" r="6"/><circle cx="' + (cx + 9) + '" cy="' + (cy + 4) + '" r="6"/></g>';
    }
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
    } else if (type === 'scepter') {
      /* Oltin tayoqcha: shar va xoch bilan */
      s += '<path d="M258 332 L244 108" stroke="' + GOLD + '" stroke-width="8" stroke-linecap="round"/>';
      s += '<path d="M258 332 L244 108" stroke="' + GOLD_L + '" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>';
      s += '<path d="M250 300 L242 300 M248 286 L240 286" stroke="' + GOLD_D + '" stroke-width="3" stroke-linecap="round"/>';
      s += '<circle cx="243" cy="92" r="14" fill="url(#horb-' + id + ')" stroke="' + GOLD_D + '" stroke-width="2.4"/>';
      s += '<circle cx="243" cy="92" r="5.5" fill="' + (o.gem || o.emblem || '#8c1c2b') + '"/>';
      s += '<path d="M243 58 V76 M235 66 H251" stroke="' + GOLD + '" stroke-width="5" stroke-linecap="round"/>';
      s += '<path d="M248 108 Q266 122 262 150 Q252 134 243 126 Z" fill="' + (o.emblem || GOLD) + '"/>';
    } else if (type === 'regalia') {
      /* Chap qo‘lda davlat olmasi, o‘ng qo‘lda hashamatli tayoqcha */
      var ox = 63, oy = 300;
      s += '<circle cx="' + ox + '" cy="' + oy + '" r="16" fill="url(#horb-' + id + ')" stroke="' + GOLD_D + '" stroke-width="2.4"/>';
      s += '<path d="M' + (ox - 11) + ' ' + (oy - 6) + ' Q' + ox + ' ' + (oy - 18) + ' ' + (ox + 8) + ' ' + (oy - 12) + '" stroke="#ffffff" stroke-width="2.4" fill="none" opacity="0.55"/>';
      s += '<path d="M' + ox + ' ' + (oy - 22) + ' V' + (oy - 14) + ' M' + (ox - 4) + ' ' + (oy - 19) + ' H' + (ox + 4) + '" stroke="' + GOLD + '" stroke-width="3.2" stroke-linecap="round"/>';
      s += '<path d="M' + ox + ' ' + (oy - 26) + ' L' + (ox - 4) + ' ' + (oy - 20) + ' L' + (ox + 4) + ' ' + (oy - 20) + ' Z" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="1.4"/>';
      s += '<path d="M258 332 L246 116" stroke="' + GOLD + '" stroke-width="8" stroke-linecap="round"/>';
      s += '<path d="M258 332 L246 116" stroke="' + GOLD_L + '" stroke-width="2.4" stroke-linecap="round" opacity="0.6"/>';
      s += '<circle cx="245" cy="100" r="13" fill="url(#horb-' + id + ')" stroke="' + GOLD_D + '" stroke-width="2.4"/>';
      s += '<circle cx="245" cy="100" r="5" fill="' + (o.gem || o.emblem || '#8c1c2b') + '"/>';
      s += '<path d="M245 68 V86 M237 76 H253" stroke="' + GOLD + '" stroke-width="4.6" stroke-linecap="round"/>';
      s += '<path d="M250 116 Q266 130 262 156 Q254 140 245 132 Z" fill="' + (o.emblem || GOLD) + '"/>';
    } else if (type === 'sword') {
      /* To‘g‘ri ritsar qilichi */
      s += '<path d="M248 296 L247 138 L257 110 L267 138 L266 296 Z" fill="url(#hsteel-' + id + ')" stroke="' + STEEL_D + '" stroke-width="2.2" stroke-linejoin="round"/>';
      s += '<path d="M257 124 L257 288" stroke="#ffffff" stroke-width="2.2" opacity="0.6"/>';
      s += '<rect x="230" y="294" width="54" height="9" rx="4.5" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="1.8"/>';
      s += '<circle cx="257" cy="298.5" r="3" fill="' + (o.gem || '#8c1c2b') + '"/>';
      s += '<rect x="251" y="303" width="12" height="28" rx="4" fill="#4a2c14" stroke="#2a180a" stroke-width="1.4"/>';
      s += '<circle cx="257" cy="333" r="6.5" fill="' + GOLD + '" stroke="' + GOLD_D + '" stroke-width="1.8"/>';
    }
    return s;
  }

  function buildHero(h) {
    var o = h.o;
    var pal = ARMOR[o.armor] || ARMOR.steel;
    var id = h.id;
    var fs = faceStyle(o);
    var shieldOpt = o.shield ? {
      color: o.shield.color, rim: o.shield.rim, boss: o.shield.boss, id: id,
      cross: !!o.shield.cross,
      emblem: o.shield.cross ? 'cross' : (o.face ? (o.emblemType || 'star') : 'rings')
    } : null;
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

    /* qirollik mo‘yna yoqasi (ermine) */
    if (o.furCollar) {
      s += '<path d="M100 198 Q122 178 150 190 Q178 178 200 198 L212 228 Q184 206 150 210 Q116 206 88 228 Z" fill="#f4eee0" stroke="#b9ad94" stroke-width="2"/>';
      s += '<path d="M108 206 Q122 194 138 199 M162 199 Q178 194 192 206" stroke="#d8d0be" stroke-width="2" fill="none" opacity="0.8"/>';
      s += '<circle cx="115" cy="211" r="2.2" fill="#2a2620"/><circle cx="130" cy="204" r="2" fill="#2a2620"/><circle cx="150" cy="207" r="2.2" fill="#2a2620"/><circle cx="170" cy="204" r="2" fill="#2a2620"/><circle cx="185" cy="211" r="2.2" fill="#2a2620"/>';
    }

    /* bo‘yin va yoqa */
    s += '<rect x="136" y="156" width="28" height="32" rx="7" fill="' + fs.skinD + '"/>';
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

  var rulerById = {};
  var rulerByState = {};
  var rulerCache = {};
  RULERS.forEach(function (r) {
    rulerById[r.id] = r;
    rulerByState[r.stateId] = r;
  });

  window.HEROES = HEROES;
  window.HERO_BY_ID = byId;
  window.RULERS = RULERS;
  window.RULER_BY_ID = rulerById;
  window.RULER_BY_STATE = rulerByState;
  window.getHeroInner = function (id) {
    if (!byId[id]) return '';
    if (!cache[id]) cache[id] = buildHero(byId[id]);
    return cache[id];
  };
  window.getHeroSvg = function (id, cls) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 330" preserveAspectRatio="xMidYMax slice" class="' + (cls || 'hero-svg') + '" aria-hidden="true">' + window.getHeroInner(id) + '</svg>';
  };
  window.getRulerInner = function (id) {
    if (!rulerById[id]) return '';
    if (!rulerCache[id]) rulerCache[id] = buildHero(rulerById[id]);
    return rulerCache[id];
  };
  window.getRulerSvg = function (id, cls) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 330" preserveAspectRatio="xMidYMax slice" class="' + (cls || 'hero-svg') + '" aria-hidden="true">' + window.getRulerInner(id) + '</svg>';
  };
})();
