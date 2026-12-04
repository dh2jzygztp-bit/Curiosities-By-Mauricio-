#!/usr/bin/env bash
# Full build:  voice.mp3 + script_elevenlabs.txt  ->  out/short.mp4  (1080x1920, 30 fps, -14 LUFS)
#   ./build.sh                 # whole video
#   ./build.sh stills 2 9 31   # just a few frames to check (out/stills/)
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p out
python3 tools/voice_sync.py voice.mp3 script_elevenlabs.txt voice_sync.js
if [ "${1:-}" = "stills" ]; then shift; node tools/stills.js out/stills "$@"; exit; fi
FRAMES=$(python3 -c "import json,math;d=json.loads(open('voice_sync.js').read()[13:-2]);print(math.ceil((d['dur']+.6)*30))")
WORKERS=${WORKERS:-4}; STEP=$(( (FRAMES + WORKERS - 1) / WORKERS ))
rm -f out/seg_*.mp4 out/segs.txt
for i in $(seq 0 $((WORKERS-1))); do
  A=$((i*STEP)); B=$(( (i+1)*STEP < FRAMES ? (i+1)*STEP : FRAMES ))
  node tools/render.js $A $B out/seg_$i.mp4 &
  echo "file 'seg_$i.mp4'" >> out/segs.txt
done
wait
# voice gets a gentle broadcast polish: low-cut, light compression, loudness for Shorts
ffmpeg -y -v error -f concat -safe 0 -i out/segs.txt -i voice.mp3 \
  -map 0:v -map 1:a -c:v libx264 -preset slow -crf 21 -pix_fmt yuv420p \
  -af "highpass=f=80,acompressor=threshold=-18dB:ratio=2.5:attack=8:release=120,apad=pad_dur=0.6,loudnorm=I=-14:TP=-1.5:LRA=11" \
  -c:a aac -b:a 192k -ar 48000 -movflags +faststart -shortest out/short.mp4
echo "done: out/short.mp4"
