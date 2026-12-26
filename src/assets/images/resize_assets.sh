#!/bin/bash

get_aspect() {
  local w=$1 h=$2
  local gcd
  gcd=$(python3 -c "import math; print(math.gcd($w, $h))")
  echo "$((w/gcd)):$((h/gcd))"
}

declare -A RATIO_SIZES
RATIO_SIZES["1:1"]="16 32 64 128 256"
RATIO_SIZES["16:9"]="128x72 256x144 512x288 854x480 1280x720"
RATIO_SIZES["4:3"]="128x96 256x192 512x384 800x600 1024x768"
RATIO_SIZES["3:2"]="128x85 256x171 512x341 768x512 1024x683"
RATIO_SIZES["2:1"]="128x64 256x128 512x256 1024x512"
RATIO_SIZES["21:9"]="128x55 256x110 512x219 1280x549"
RATIO_SIZES["5:4"]="160x128 320x256 640x512 1280x1024"
RATIO_SIZES["5:3"]="160x96 320x192 800x480 1280x768"
RATIO_SIZES["8:5"]="160x100 320x200 640x400 1280x800 1920x1200"
RATIO_SIZES["17:9"]="256x135 512x270 1024x540 2048x1080"
RATIO_SIZES["3:1"]="300x100 600x200 900x300"
RATIO_SIZES["32:9"]="256x72 512x144 1024x288 2560x720"
RATIO_SIZES["5:2"]="160x64 320x128 640x256 1280x512 1920x768"

for img in *.webp; do
  [ -f "$img" ] || continue

  filename="${img%.webp}"
  folder="$filename"

  read -r orig_w orig_h < <(python3 -c "
from PIL import Image
img = Image.open('$img')
print(img.width, img.height)
")

  ratio=$(get_aspect "$orig_w" "$orig_h")

  echo "Processing: $img (${orig_w}x${orig_h}, ratio $ratio)"

  mkdir -p "$folder"

  cp "$img" "$folder/${filename}_original.webp"
  mv "$img" "$folder/"

  sizes="${RATIO_SIZES[$ratio]}"

  if [ -z "$sizes" ]; then
    echo "  No size list for ratio $ratio, skipping variants."
    continue
  fi

  if [ "$ratio" = "1:1" ]; then
    for size in $sizes; do
      if [ "$size" -lt "$orig_w" ]; then
        cwebp -q 80 "$folder/${filename}_original.webp" \
          -resize "$size" "$size" \
          -o "$folder/${filename}_${size}x${size}.webp"
        echo "  created ${size}x${size}"
      else
        echo "  skipped ${size}x${size} (would upscale)"
      fi
    done
  else
    for size in $sizes; do
      tw="${size%x*}"
      th="${size#*x}"
      if [ "$tw" -lt "$orig_w" ] && [ "$th" -lt "$orig_h" ]; then
        cwebp -q 80 "$folder/${filename}_original.webp" \
          -resize "$tw" "$th" \
          -o "$folder/${filename}_${tw}x${th}.webp"
        echo "  created ${tw}x${th}"
      else
        echo "  skipped ${tw}x${th} (would upscale)"
      fi
    done
  fi

done

echo "Done."