#!/usr/bin/env bash
# Technical export only: preserve the generated PNG masters; no edits to originals.
# Usage: script <grotte.png> <kettling.png> <wyrm-attack.png> <wyrm-death.png> <output-dir>
set -euo pipefail
if [ "$#" -ne 5 ]; then echo "Expected four generated PNG masters and an output directory" >&2; exit 2; fi
grotto=$1 kettling=$2 attack=$3 death=$4 out=$5
# Crop boxes are valid only for the four reviewed generated sources.
check_source() {
  local actual
  actual=$(sha256sum "$1")
  actual=${actual%% *}
  if [[ "$actual" != "$2" ]]; then echo "Unexpected source master: $1" >&2; exit 1; fi
}
check_source "$grotto" 80659e42969d76ad453742ee727aae541fc6848eed53e64f5c1da1c3ea268433
check_source "$kettling" 032206ba35bd4a1fe975258c96390f7520f1e8898785fc016e57c3f493b693cc
check_source "$attack" f8f1aaf1ed35d7ebd1cb3e2373593ae37297e7587ccc4dc31e450eca39c36083
check_source "$death" 0c2a34de8b24ef0f21c68b61b4133f4d8e06c329cc066ee91075e517eca29fe9
mkdir -p "$out"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
magick "$grotto" -quality 85 "$out/grotte-v2.webp"
export_strip() {
  local source=$1 name=$2 side=$3 top=$4 target=$5 total left right width x frame
  total=$(identify -format '%w' "$source")
  for frame in 0 1 2 3; do
    left=$((frame * total / 4)); right=$(((frame + 1) * total / 4)); width=$((right - left))
    if ((width < side)); then
      magick "$source" -crop "${width}x${side}+${left}+${top}" +repage -background none -gravity center -extent "${side}x${side}" -resize "${target}x${target}" "$tmp/${name}-${frame}.png"
    else
      x=$((left+(width-side)/2))
      magick "$source" -crop "${side}x${side}+${x}+${top}" +repage -resize "${target}x${target}" "$tmp/${name}-${frame}.png"
    fi
  done
  magick "$tmp/${name}-0.png" "$tmp/${name}-1.png" "$tmp/${name}-2.png" "$tmp/${name}-3.png" +append "$tmp/${name}-strip.png"
  magick "$tmp/${name}-strip.png" -define webp:lossless=true "$out/${name}-strip.webp"
}
export_strip "$kettling" kettling-attack 575 60 160
export_strip "$attack" waldwyrm-attack 520 44 256
export_strip "$death" waldwyrm-death 520 59 256
