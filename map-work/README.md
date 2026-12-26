# Xarita ustidagi ish — Natural Earth 10m ma’lumotlaridan qurish

Bu papkada 1360-yilgi xaritaning **yuqori aniqlikdagi** ma’lumotlari va ularni qurish
skriptlari saqlanadi. Tayyor ma’lumotlar `out/` dan `integrate.js` orqali ilovaga
(`www/js/land.js`, `lakes.js`, `rivers.js`, `data.js`) yoziladi.

## Holat

Bajarilgan:
- Natural Earth 10m ma’lumotlari (quruqlik, ko‘llar, daryolar, admin0/admin1) asosida
  41 davlat hududi admin1 viloyatlariga bog‘langan (`spec.js`).
- `build.js` quyidagilarni `out/` ga yozadi:
  - `state_polys.json` — 41 davlat chegarasi (teshiklar bilan, 3 xona aniqlikda)
  - `land.json` — 904 quruqlik halqasi, ~30 028 nuqta (2 xona aniqlikda)
  - `lakes.json` — 249 ko‘l
  - `rivers.json` — 507 daryo
- Kichik tarixiy tafsilotlar: Qrimning janubiy qirg‘og‘i (Kaffa) — Genuya Respublikasi,
  Kale (Pale of Calais) — Angliya, Galich (Lvov, Ivano-Frankivsk) — Polsha, Hijoz
  (Madina, Makka) — Mamluklar, Shimoliy Afg‘oniston (Balx va b.) — Chag‘atoy, Hirot
  atrofi — Kartidlar.
- `integrate.js` tayyor ma’lumotlarni ilovaga ulaydi; `www/js/app.js` ko‘llar, daryolar,
  teshikli poligonlarni (even-odd) to‘g‘ri chizadi va nomlaydi.
- Preview fayllar `preview/*.png` (eski WIP nusxalari) va `preview.js` orqali yangidan
  hosil qilinadi.

## Qayta qurish

Xom Natural Earth fayllari (admin0/admin1, ne_10m_land/lakes/rivers) repoga qo‘shilmagan
(hajmi ~100 MB). Skriptlar ularni `map-work/mapdata/` dan o‘qiydi:

```bash
cd map-work
npm install
# mapdata/ ichiga Natural Earth GeoJSON fayllari qo‘yiladi:
#   admin0.geojson, admin1.geojson, ne_10m_land.geojson,
#   ne_10m_lakes.geojson, ne_10m_rivers_lake_centerlines.geojson
node slim.js a0 && node slim.js a1   # slim_a0.json, slim_a1.json yasaydi
node --max-old-space-size=3000 build.js   # out/*.json (~20 s)
node integrate.js                    # www/js/*.js ga yozadi
node preview.js all 1600             # out/ dan preview SVG (ixtiyoriy)
```

`integrate.js` dan keyin `www/js/data.js` dagi davlat chegaralari, `land.js`, `lakes.js`,
`rivers.js` yangilanadi. `www/js/app.js` ni qo‘lda o‘zgartirish shart emas.
