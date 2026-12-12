#!/bin/sh
# v4 voice: the owner's ElevenLabs take A (voice_src.mp3) -> x1.04 tempo -> the silences between sentences trimmed so the 3 questions land at ~29 / 35 / 45 s
# -> voice.mp3 + align.json (units) + align_words.json (real word times) + caps.txt (the `captions:` lines of video.js) + voice_env.js (the mouth).
# Run from Mauricio-New-Plantels/:   sh ../arana-cafeina-v4/build_voice.sh        (NOT while a render of this video is running: it rewrites voice.mp3)
# The --range numbers are the 1-based lines of units.txt: A = 2-15 (0.20 s) · B = 16 (0.22) 17 (0.12) 18 (0.16) · C = 19 "No." (raw: untouched) · D = 20-23 (0.20) 24-28 (0.22). They came out of a grid search with the real tools.
set -e
V=../arana-cafeina-v4
T=$(mktemp -d)
python3 tools/align.py $V/voice_src.mp3 $V/units.txt $T/sped.json --tempo 1.04 --save $T/sped.mp3 > /dev/null
python3 tools/tighten.py $T/sped.mp3 $T/sped.json $T/tight.mp3 \
  --range 2-15:0.20 --range 16-16:0.22 --range 17-17:0.12 --range 18-18:0.16 --range 19-19:raw --range 20-23:0.20 --range 24-28:0.22
# 0.25 s of room after the last word (the loop frame is on screen) -> voice.mp3
ffmpeg -v error -y -i $T/tight.mp3 -af apad=pad_dur=0.25 -c:a libmp3lame -q:a 2 $V/voice.mp3
python3 tools/align.py $V/voice.mp3 $V/units.txt $V/align.json
# real WORD times: recogniser stamps snapped to the energy dips. asr_words.json = the stamps of THIS voice.mp3 (delete it to run the recogniser again: pip install faster-whisper)
if [ -f $V/asr_words.json ]; then python3 -I tools/wordtimes.py $V/voice.mp3 $V/align.json $V/align_words.json --asr $V/asr_words.json > /dev/null
else python3 -I tools/wordtimes.py $V/voice.mp3 $V/align.json $V/align_words.json > /dev/null; fi
# captions: paste into video.js (units 16 / 19 / 24 = the one-word answers "Yes." / "No." / "Yes."). The LAST caption was shortened by hand (53.59) so the loop's last frame has no caption.
python3 tools/caps.py $V/align_words.json --big 16,19,24 > $V/caps.txt
python3 tools/voice.py $V/voice.mp3 $V/voice_env.js
rm -rf $T
