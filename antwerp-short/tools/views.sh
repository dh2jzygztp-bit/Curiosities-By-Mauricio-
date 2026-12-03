#!/usr/bin/env bash
# usage: tools/views.sh out.png "code1" "code2" ...  (renders each snippet in settest.html, tiles them)
set -e; out=$1; shift; i=0; files=()
for code in "$@"; do f=/tmp/view_$i.png; node tools/shot.js "tools/settest.html?code=$(python3 -c 'import sys,urllib.parse;print(urllib.parse.quote(sys.argv[1]))' "$code")" $f; files+=($f); i=$((i+1)); done
n=${#files[@]}; ffmpeg -v error -y $(for f in "${files[@]}"; do echo -i $f; done) -filter_complex "$(for k in $(seq 0 $((n-1))); do echo -n "[$k:v]scale=360:640[s$k];"; done)$(for k in $(seq 0 $((n-1))); do echo -n "[s$k]"; done)hstack=inputs=$n" $out
