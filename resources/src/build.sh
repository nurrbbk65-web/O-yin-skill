#!/usr/bin/env bash
# 1360 — Tarix xaritasi: ilova ikonkalari va splash ekranlarini SVG manbalardan yasash
set -euo pipefail
SRC="$(cd "$(dirname "$0")" && pwd)"
OUT="$SRC/../android"
rm -rf "$OUT"
mkdir -p "$OUT/values"

render() { # src out w h
  rsvg-convert -w "$3" -h "$4" "$1" -o "$2"
}

# Legacy + adaptive iconkalar
for spec in "mdpi 48 108" "hdpi 72 162" "xhdpi 96 216" "xxhdpi 144 324" "xxxhdpi 192 432"; do
  set -- $spec
  d="mipmap-$1"; sz=$2; fg=$3
  mkdir -p "$OUT/$d"
  render "$SRC/icon.svg" "$OUT/$d/ic_launcher.png" "$sz" "$sz"
  render "$SRC/icon-round.svg" "$OUT/$d/ic_launcher_round.png" "$sz" "$sz"
  render "$SRC/icon-foreground.svg" "$OUT/$d/ic_launcher_foreground.png" "$fg" "$fg"
done

# Splash (portret)
for spec in "mdpi 320 480" "hdpi 480 800" "xhdpi 720 1280" "xxhdpi 960 1600" "xxxhdpi 1280 1920"; do
  set -- $spec
  mkdir -p "$OUT/drawable-port-$1"
  render "$SRC/splash-port.svg" "$OUT/drawable-port-$1/splash.png" "$2" "$3"
done

# Splash (landshaft) + default
for spec in "mdpi 480 320" "hdpi 800 480" "xhdpi 1280 720" "xxhdpi 1600 960" "xxxhdpi 1920 1280"; do
  set -- $spec
  mkdir -p "$OUT/drawable-land-$1"
  render "$SRC/splash-land.svg" "$OUT/drawable-land-$1/splash.png" "$2" "$3"
done
mkdir -p "$OUT/drawable"
render "$SRC/splash-land.svg" "$OUT/drawable/splash.png" 480 320

# Adaptive icon foni rangi
cat > "$OUT/values/ic_launcher_background.xml" <<'XML'
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#0F2743</color>
</resources>
XML

echo "Assets built into $OUT"
