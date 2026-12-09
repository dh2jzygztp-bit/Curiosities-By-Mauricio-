#!/usr/bin/env bash
# Full build: voice sync -> soundtrack -> parallel frame render -> final MP4 (1080x1920, 30fps)
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out
[ -f timeline.json ] || python3 tools/voice_sync.py voice.mp3 voz_en.txt
python3 tools/sfx.py voice.mp3 out/mix.wav
FRAMES=1710; WORKERS=${WORKERS:-4}; STEP=$(( (FRAMES + WORKERS - 1) / WORKERS ))
rm -f out/seg_*.mp4 out/segs.txt
for i in $(seq 0 $((WORKERS-1))); do
  A=$((i*STEP)); B=$(( (i+1)*STEP < FRAMES ? (i+1)*STEP : FRAMES ))
  node tools/render.js $A $B out/seg_$i.mp4 &
  echo "file 'seg_$i.mp4'" >> out/segs.txt
done
wait
ffmpeg -y -v error -f concat -safe 0 -i out/segs.txt -i out/mix.wav \
  -map 0:v -map 1:a -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -af loudnorm=I=-14:TP=-1.5:LRA=11 -c:a aac -b:a 192k -ar 48000 \
  -movflags +faststart -shortest out/christmas_truce_1914.mp4
echo "done: out/christmas_truce_1914.mp4"
