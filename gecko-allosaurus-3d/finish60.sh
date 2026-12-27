#!/bin/bash
# The final video at 60 fps, full 1080x1920: pictures (render60.sh), then the two MP4s in out/.   finish60.sh PYTHON
cd "$(dirname "$0")"; ./render60.sh "$1" 3; export FPS=60 FRAMES=frames60 CRF=${CRF:-16}; mkdir -p out; T=$(node -p "Math.round(require('./alt.json').total*60)"); [ -f out/a.m4a ] || node build3d.js audio
for k in 0 1 2 3; do node build3d.js video $(node -p "Math.round($T/4*$k)/60") $(node -p "Math.round($T/4*($k+1))/60") out/s$k.mp4 & done; wait
for k in 0 1 2 3; do echo "file 's$k.mp4'"; done > out/s.txt
ffmpeg -y -v error -f concat -safe 0 -i out/s.txt -i out/a.m4a -map 0:v -map 1:a -c copy -movflags +faststart out/gecko-allosaurus-3d_60fps.mp4
ffmpeg -y -v error -f concat -safe 0 -i out/s.txt -i out/am.m4a -map 0:v -map 1:a -c copy -movflags +faststart out/gecko-allosaurus-3d_60fps_with_music.mp4
rm -f out/s?.mp4 out/s.txt; ls -la out; echo FINISHED
