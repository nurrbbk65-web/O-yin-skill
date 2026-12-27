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
- Preview fayllar `preview/*.png` (eski WIP nusxalari), `preview.js` va
  `style_preview.js` (yangi relyef uslubi) orqali yangidan hosil qilinadi.
- Relyef foni: `terrain.js` Natural Earth 50m grayscale shaded relief asosida
  `www/img/terrain.jpg` (3000×1789, ~0,8 MB) ni ilovadagi Merkator chegaralariga
  moslab qayta proyeksiya qiladi; Kaspiy kabi teshiklar `land.json`/`lakes.json`
  dan olinadi.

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

## Relyef fonini qayta qurish (`www/img/terrain.jpg`)

Relyef foni Natural Earth 50m **Grayscale Shaded Relief with Water**
(`GRAY_50M_SR_W.zip`, jamoat mulki) asosida `terrain.js` bilan quriladi. Skript
rasmni ilovadagi Merkator oynasiga (uzunlik −14…128,5°, kenglik 5…66,5°) aniq
moslab, quruqlikni tabiiy zonalar (dasht, cho‘l, tayga, tog‘) va relyef soyasi
bilan ranglaydi; qirg‘oq sayozligi va ko‘llar teshiklari `out/land.json`,
`out/lakes.json` dan olinadi. Xom TIFF repoga qo‘shilmaydi:

```bash
cd map-work
npm install
curl -L -o mapdata/GRAY_50M_SR_W.zip \
  https://naturalearth.s3.amazonaws.com/50m_raster/GRAY_50M_SR_W.zip
python3 - <<'PY'
import zipfile
zipfile.ZipFile('mapdata/GRAY_50M_SR_W.zip').extract('GRAY_50M_SR_W.tif', 'mapdata')
PY
node --max-old-space-size=3000 terrain.js   # www/img/terrain.jpg, ~15 s
node style_preview.js all 1600              # preview/pv_style_all.svg (ixtiyoriy)
rsvg-convert -o preview/pv_style_all.png preview/pv_style_all.svg
```

`terrain.js` `utif` (TIFF o‘qish) va `jpeg-js` (JPEG yozish) kutubxonalaridan
foydalanadi. `terrain.js` dagi `X_MIN`, `X_MAX`, `TOP_Y`, `BOTTOM_Y` qiymatlari
`www/js/app.js` dagi xarita chegaralariga teng bo‘lishi kerak; fon o‘lchami
`TW` muhit o‘zgaruvchisi bilan o‘zgartiriladi (standart 3000 px).
