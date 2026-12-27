#!/bin/bash
# All the pictures at 60 per second and full 1080x1920 (frames60/), in short batches so that a Blender crash costs little.
#   render60.sh PYTHON [processes at a time, 3]        run it again to continue where it stopped
cd "$(dirname "$0")"; mkdir -p frames60; export PY="$1"; N=$(node -p "Math.floor(require('./alt.json').total*60)+1"); rm -f frames60/tmp_*
batch(){ for try in 1 2 3 4 5; do "$PY" scene.py frames60 1620x2880 1 "hd:$1:$2" > /dev/null 2>&1 && exit 0; done; echo "FAILED $1:$2"; exit 1; }; export -f batch
for a in $(seq -22 48 $N); do b=$((a+48)); echo $a $((b < N ? b : N)); done | xargs -P "${2:-3}" -L 1 bash -c 'batch $0 $1'
echo "END: $(ls frames60/f_*.jpg | wc -l) pictures"
