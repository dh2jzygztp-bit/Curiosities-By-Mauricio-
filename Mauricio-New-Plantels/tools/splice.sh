#!/bin/bash
# Splice a re-rendered range (tools/rerender.js) into a finished mp4 WITHOUT re-encoding the rest. The cut points must be KEYFRAMES of the finished mp4
# (hard cuts normally are: check with  ffprobe -select_streams v -show_entries packet=pts_time,flags -of csv=p=0 in.mp4 | grep K ).
#   tools/splice.sh finished.mp4 patch.mp4 <start_s> <end_s> out.mp4     (audio comes from finished.mp4)
set -e; IN=$1; PATCH=$2; A=$3; B=$4; OUT=$5; T=$(mktemp -d)
EA=$(python3 -c "print($A - 0.004)")
ffmpeg -y -v error -ss 0 -to $EA -i "$IN" -an -c copy $T/a.mp4
ffmpeg -y -v error -ss $B -i "$IN" -an -c copy $T/c.mp4
printf "file '%s'\nfile '%s'\nfile '%s'\n" $T/a.mp4 "$(realpath $PATCH)" $T/c.mp4 > $T/list.txt
ffmpeg -y -v error -f concat -safe 0 -i $T/list.txt -c copy $T/v.mp4
ffmpeg -y -v error -i $T/v.mp4 -i "$IN" -map 0:v -map 1:a -c copy -movflags +faststart -shortest "$OUT"
echo "→ $OUT"; ffprobe -v error -count_frames -select_streams v -show_entries stream=nb_read_frames -of csv=p=0 "$OUT"
