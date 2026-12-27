#!/bin/bash
# Renders the Blender pictures and starts again where it stopped: Blender sometimes crashes ("Segmentation fault") after a while.
#   render.sh PYTHON open|rest|back|plan [WIDTHxHEIGHT] [samples]
cd "$(dirname "$0")"; mkdir -p frames; stuck=0; runs=0
while [ $stuck -lt 3 ]; do
  before=$(ls frames/f_*.jpg 2>/dev/null | wc -l); out=$("$1" scene.py frames "${3:-720x1280}" "${4:-6}" "$2:0/1" 2>&1); code=$?; runs=$((runs+1)); after=$(ls frames/f_*.jpg 2>/dev/null | wc -l)
  if [ $code -eq 0 ]; then echo "ALL DONE ($2): $after pictures, $runs runs"; exit 0; fi
  echo "run $runs stopped (code $code): $before -> $after pictures"; echo "$out" | grep -E "Error|error:" | tail -2
  if [ "$after" -gt "$before" ]; then stuck=0; else stuck=$((stuck+1)); fi
done
echo "STUCK at $after pictures"; exit 1
