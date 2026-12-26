# 1360 — Tarix xaritasi

O‘rta asrlar tarixiga bag‘ishlangan **oflayn Android ilova**: 1360-yildagi davlatlar, ularning hukmdorlari, bayroqlari, poytaxtlari, shaharlari va o‘sha davr xaritasi.

## 📲 APK yuklab olish

So‘nggi versiyani shu yerdan yuklab oling:

**➡️ [Tarix-1360.apk — yuklab olish](https://github.com/nurrbbk65-web/O-yin-skill/releases/latest/download/Tarix-1360.apk)**

Barcha versiyalar: [Releases](https://github.com/nurrbbk65-web/O-yin-skill/releases)

### O‘rnatish
1. `Tarix-1360.apk` faylini telefoningizga yuklab oling.
2. Faylni oching; Android «Noma’lum manbalardan o‘rnatish»ga ruxsat so‘rasa, ruxsat bering.
3. «O‘rnatish» tugmasini bosing — ilova internetsiz ishlaydi.

## Ilova imkoniyatlari

- **Xarita** — 1360-yilgi davlatlar hududi (Merkator proyeksiyasi, Canvas 2D). Suring, ikki barmoq bilan kattalashtiring; hudud tanlash (Markaziy Osiyo, Yaqin Sharq, Yevropa, Janubiy Osiyo, Sharqiy Osiyo, Afrika) mavjud.
- **Shaharlar** — xaritadagi nuqtaga yoki ro‘yxatdagi shaharga bosganda pastdan oynada: hukmdor, hukmronlik yillari, davlat, bayroq va qisqa ma’lumot. «Xaritada ko‘rish» tugmasi shaharni markazga keltiradi.
- **Davlatlar** — xaritadagi hududga yoki bayroqqa bosganda: katta bayroq, hukmdor, poytaxt, tavsif, bayroq manbasi va shaharlari ro‘yxati.
- **Bayroqlar** — 41 davlatning bayrog‘i; davlat, hukmdor yoki hudud bo‘yicha qidirish va filtrlash.
- **Shaharlar ro‘yxati** — 112 shahar; nom, davlat yoki hukmdor bo‘yicha qidirish.
- **Davr** — 1360-yilning asosiy voqealari, ilova haqida ma’lumot va manbalar.

## Ma’lumotlar

- 41 davlat, 112 shahar (41 poytaxt), 9 asosiy voqea, 5 manba.
- Hukmdorlar va yillar: XIV asr davlat rahbarlari ro‘yxatlari (Wikipedia) va tegishli maqolalar asosida.
- Bayroqlar: Kataloniya atlasi (1375), Dulcert (1339) va Soler portolanlari hamda XIV asr geraldikasi asosidagi **badiiy rekonstruksiyalar**. 1360-yilda aksariyat davlatlarda hozirgidek yagona rasmiy davlat bayrog‘i bo‘lmagan.
- Xarita chegaralari soddalashtirilgan va taxminiy; quruqlik konturlari Natural Earth (110m) ma’lumotlaridan olingan.

## Texnologiyalar

- Veb qism: sof HTML/CSS/JavaScript, xarita — Canvas 2D, bayroqlar — inline SVG (tashqi kutubxonalarsiz, 100% oflayn).
- Android qobig‘i: [Capacitor 6](https://capacitorjs.com) (WebView), APK GitHub Actions’da yig‘iladi.

## Loyiha tuzilishi

```
www/                    Ilovaning veb qismi (Capacitor webDir)
  index.html
  css/style.css
  js/land.js            Quruqlik konturlari (Natural Earth, siqilgan)
  js/data.js            Davlatlar, shaharlar, voqealar, manbalar
  js/flags.js           43 ta SVG bayroq konstruktori
  js/app.js             Xarita, interfeys, qidiruv, oynalar
resources/src/          Icon va splash ekranlarining SVG manbalari + build.sh
resources/android/      Android res/ uchun tayyor PNG va XML fayllar
scripts/prepare-android.sh  CI’da ikonka, splash va ranglarni Android loyihasiga qo‘llaydi
.github/workflows/      APK yig‘ish va Release chop etish
```

## Ilova ikonkasini yangilash

```bash
./resources/src/build.sh      # rsvg-convert kerak
```

`resources/android/` qayta yaratiladi; CI uni `android/app/src/main/res/` ustiga ko‘chiradi.

## O‘zingiz yig‘ish

```bash
npm ci
npx cap add android
bash scripts/prepare-android.sh
npx cap sync android
cd android && ./gradlew assembleDebug
# natija: android/app/build/outputs/apk/debug/app-debug.apk
```

Talablar: Node.js 20+, JDK 17, Android SDK (yoki GitHub Actions).

## Versiya chiqarish

```bash
git tag v1.0.0
git push origin v1.0.0
```

`v*` tegi yuborilganda GitHub Actions APK yig‘ib, GitHub Release’ga `Tarix-1360.apk` faylini joylaydi.
