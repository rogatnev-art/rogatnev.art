#!/bin/sh
# Makes the small WebP copies the site loads first: name-480.webp and name-960.webp
# next to every JPEG and PNG in images/ that does not have them yet, except the icons in
# images/brand. Photos are never enlarged.
# Needs cwebp (brew install webp) and sips, which ships with macOS.
set -eu
cd "$(dirname "$0")/.."

find images -path images/brand -prune -o -type f \( -name '*.jpg' -o -name '*.jpeg' -o -name '*.png' \) -print | while read -r photo; do
  width=$(sips -g pixelWidth "$photo" | awk '/pixelWidth/ { print $2 }')
  for target in 480 960; do
    copy="${photo%.*}-$target.webp"
    [ -f "$copy" ] && continue
    if [ "$width" -gt "$target" ]; then
      cwebp -quiet -q 70 -m 6 -resize "$target" 0 "$photo" -o "$copy"
    else
      cwebp -quiet -q 70 -m 6 "$photo" -o "$copy"
    fi
    echo "made $copy"
  done
done
