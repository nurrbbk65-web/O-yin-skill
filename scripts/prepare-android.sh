#!/usr/bin/env bash
# 1360 — Tarix xaritasi: Android loyihasiga ikonka, splash va ranglarni qo‘llash
set -euo pipefail

RES="android/app/src/main/res"
cp -R resources/android/. "$RES/"

python3 - <<'PY'
from pathlib import Path
p = Path('android/app/src/main/res/values/styles.xml')
s = p.read_text(encoding='utf-8')
needle = '<item name="android:background">@drawable/splash</item>'
extra = ('\n        <item name="windowSplashScreenBackground">#07121f</item>'
         '\n        <item name="windowSplashScreenAnimatedIcon">@mipmap/ic_launcher_foreground</item>')
if 'windowSplashScreenBackground' not in s and needle in s:
    p.write_text(s.replace(needle, needle + extra, 1), encoding='utf-8')
    print('styles.xml: splash theme updated')
else:
    print('styles.xml: o‘zgartirilmadi')
PY
