# Xarita ustidagi ish (WIP — ilovaga hali ulanmagan)

Bu papkada 1360 xaritasini **yuqori aniqlikda** (Natural Earth 10m) qayta qurish bo‘yicha
boshlangan ish saqlangan. Ilovaning o‘zi (`www/`, `apk/`) hozircha o‘zgarmagan — eski
xarita bilan ishlashda davom etadi.

## Holat

Bajarilgan:
- Natural Earth 10m ma’lumotlari (quruqlik, ko‘llar, daryolar, admin0/admin1) yuklab olinib,
  41 davlat admin1 viloyatlariga bog‘langan (`spec.js`).
- `build.js` muvaffaqiyatli ishlagan va `out/` ga quyidagilar yozilgan:
  - `state_polys.json` — 41 davlat chegarasi (teshiklar bilan)
  - `land.json` — 904 quruqlik halqasi, ~30 028 nuqta
  - `lakes.json` — 249 ko‘l
  - `rivers.json` — 507 daryo
- `preview/` dagi rasm/preview fayllar orqali tekshirila boshlangan
  (`pv_all.png`, `pv_italy.png`, `pv_balkan.png`, `pv_ganzhou.png`).

Qolgan ishlar:
1. Previewda ko‘ringan xatolarni tuzatish — Misr/Liviya sahrosida Mamluklar hududida katta
   to‘rtburchak chiqib qolgan; boshqa chegaralarni ham tekshirish.
2. Yangi ma’lumotlarni `www/js/` ga qo‘shib, `app.js` ni yangilash: yangi quruqlik konturi,
   davlat chegaralari (teshikli, to‘g‘ri fill-rule), ko‘llar va daryolarni chizish,
   hit-test (`pointInPolygon`) va `_bbox` ni yangi poligonlarga moslash.
3. `index.html`, `README.md` va versiyani yangilash.
4. Tekshiruv (xarita, qidiruv, davlat/shahar oynalari) va preview bilan solishtirish.
5. Commit, push, GitHub Actions APK yig‘ilishini tekshirish.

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
node build.js                        # out/*.json
node preview.js all                  # preview/pv_all.svg
```
