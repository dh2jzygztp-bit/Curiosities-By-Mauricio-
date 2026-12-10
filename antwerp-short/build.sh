#!/usr/bin/env bash
# Full build: sound design mix -> parallel frame render -> final MP4 (1080x1920, 30fps)
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out
python3 tools/env.py
python3 tools/sfx.py voice.mp3 out/mix.wav
FRAMES=2199; WORKERS=${WORKERS:-4}; STEP=$(( (FRAMES + WORKERS - 1) / WORKERS ))
rm -f out/seg_*.mp4 out/segs.txt
for i in $(seq 0 $((WORKERS-1))); do
  A=$((i*STEP)); B=$(( (i+1)*STEP < FRAMES ? (i+1)*STEP : FRAMES ))
  node tools/render.js $A $B out/seg_$i.mp4 &
  echo "file 'seg_$i.mp4'" >> out/segs.txt
done
wait
# two-pass loudness normalisation (-14 LUFS, true peak <= -1.5 dBTP)
MEAS=$(ffmpeg -v info -i out/mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json -f null - 2>&1 | sed -n '/{/,/}/p' | \
  python3 -c "import json,sys;d=json.load(sys.stdin);print(f\"measured_I={d['input_i']}:measured_TP={d['input_tp']}:measured_LRA={d['input_lra']}:measured_thresh={d['input_thresh']}:offset={d['target_offset']}\")")
ffmpeg -y -v error -f concat -safe 0 -i out/segs.txt -i out/mix.wav \
  -map 0:v -map 1:a -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -af "loudnorm=I=-14:TP=-1.5:LRA=11:$MEAS:linear=true" -c:a aac -b:a 192k -ar 48000 \
  -movflags +faststart -shortest out/antwerp_heist_short.mp4
echo "done: out/antwerp_heist_short.mp4"
