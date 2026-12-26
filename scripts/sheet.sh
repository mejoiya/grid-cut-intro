#!/bin/sh
# Tile every png in a folder (name order) into one contact sheet, for checking frames by eye.
#   sh sheet.sh <dir> <out.jpg> [cols=8] [tile_width=300]
# (copies to numbered files first: many Windows ffmpeg builds have no -pattern_type glob)
d=$1; o=$2; c=${3:-8}; w=${4:-300}; tmp=$d/_seq; rm -rf "$tmp"; mkdir -p "$tmp"; n=0
for f in $(ls "$d"/*.png | sort); do cp "$f" "$tmp/$(printf %04d $n).png"; n=$((n+1)); done
r=$(( (n + c - 1) / c ))
ffmpeg -v error -y -i "$tmp/%04d.png" -vf "scale=$w:-1,tile=${c}x${r}" -frames:v 1 "$o"
rm -rf "$tmp"; echo "$n frames -> $o"
