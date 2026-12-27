#!/bin/bash
# After the render: fills the pictures that are missing and makes the two MP4s in out/.   finish.sh PYTHON
cd "$(dirname "$0")"; ./render.sh "$1" rest || exit 1; mkdir -p out; T=$(node -p "require('./alt.json').total"); H=$(node -p "$T/4")
for k in 0 1 2 3; do node build3d.js video $(node -p "Math.round($T*30/4*$k)/30") $(node -p "Math.round($T*30/4*($k+1))/30") out/s$k.mp4 & done; wait
for k in 0 1 2 3; do echo "file 's$k.mp4'"; done > out/s.txt
for n in "a _" "am _with_music"; do set -- $n; o=out/gecko-allosaurus-3d${2%_}.mp4; [ "$2" = _with_music ] && o=out/gecko-allosaurus-3d_with_music.mp4; ffmpeg -y -v error -f concat -safe 0 -i out/s.txt -i out/$1.m4a -map 0:v -map 1:a -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -c:a copy -movflags +faststart -shortest $o && echo "$o"; done
rm -f out/s?.mp4 out/s.txt; echo FINISHED
