#!/bin/sh
# video.js = art library + captions + storyboard (kept in src/ so each part stays readable)
cd "$(dirname "$0")" && python3 gen_caps.py && cat src/art.js src/caps.js src/shots.js > video.js && node --check video.js && echo "video.js ok ($(wc -l < video.js) lines)"
