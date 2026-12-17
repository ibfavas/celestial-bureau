#!/usr/bin/env bash
set -eu
base="$HOME/Blender/Assets/Celestial-Bureau/Materials"
for key in Wood/dark_wood Wood/lacquered_cherry_wood Stone/granite_wall Stone/mossy_stone_wall Stone/grey_plaster Ceramic/grey_roof_tiles Bronze/green_metal_rust Fabric/quatrefoil_jacquard_fabric; do
  file="${key#*/}"
  if [[ $# -gt 0 && " $* " != *" $file "* ]]; then continue; fi
  size=768
  if [[ $key = Wood/* || $key = Stone/granite* ]]; then size=1024; fi
  if [[ $key = Wood/* || $file = granite_wall || $file = green_metal_rust ]]; then
    # Preserve the measured roughness pattern in the unused alpha channel.
    level="45%,80%"
    scan=384
    if [[ $file = lacquered* ]]; then level="12%,38%"; fi
    if [[ $file = granite_wall ]]; then level="76%,92%"; scan=192; fi
    if [[ $file = green_metal_rust ]]; then level="45%,56%"; scan=192; fi
    magick "$base/$key/${file}_diff_2k.jpg" -resize "$size" \
      \( "$base/$key/${file}_rough_2k.jpg" -resize "$scan" -level "$level" -resize "$size" -posterize 12 \) \
      -compose CopyOpacity -composite -strip -quality 86 "public/world/$file.webp"
  else
    magick "$base/$key/${file}_diff_2k.jpg" -strip -resize "$size" -quality 86 "public/world/$file.webp"
  fi
  if [[ "$file" = dark_wood || "$file" = granite_wall || "$file" = grey_roof_tiles ]]; then
    magick "$base/$key/${file}_nor_gl_2k.jpg" -strip -resize 768 -quality 85 "public/world/$file-normal.webp"
  fi
done
if [[ $# -gt 0 ]]; then exit 0; fi
magick "$base/../HDRIs/kloofendal_misty_morning_2k.hdr" -resize 512 -colorspace sRGB -quality 93 public/world/morning.webp

magick "$base/../Terrain/forest_ground_04/forest_ground_04_diff_2k.jpg" -strip -resize 768 -quality 82 public/world/forest.webp
