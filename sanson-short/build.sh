#!/usr/bin/env bash
# Full build: lip sync -> sound design mix -> parallel frame render -> final MP4 (1080x1920, 30fps)
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out
python3 tools/lipsync.py voice_en.wav voice_env.js --phrases out/phrases.json
python3 tools/sfx.py voice_en.wav out/mix.wav
FRAMES=2251; WORKERS=${WORKERS:-4}; STEP=$(( (FRAMES + WORKERS - 1) / WORKERS ))
rm -f out/seg_*.mp4 out/segs.txt
for i in $(seq 0 $((WORKERS-1))); do
  A=$((i*STEP)); B=$(( (i+1)*STEP < FRAMES ? (i+1)*STEP : FRAMES ))
  node tools/render.js $A $B out/seg_$i.mp4 &
  echo "file 'seg_$i.mp4'" >> out/segs.txt
done
wait
ffmpeg -y -v error -f concat -safe 0 -i out/segs.txt -i out/mix.wav \
  -map 0:v -map 1:a -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -ar 48000 \
  -movflags +faststart -shortest out/samson_short_en.mp4
echo "done: out/samson_short_en.mp4"
