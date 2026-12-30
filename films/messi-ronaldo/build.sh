#!/bin/sh
# One command: check and time the voice, score, foley, picture, master. Needs `setup.sh deps` + voice tier (faster-whisper) and ffmpeg 7+ (bin/ffmpeg here, or on PATH).
# The recorded narration is in voices/raw; to record it again: python voice_record.py <Qwen3-TTS-12Hz-0.6B-Base folder>
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$(cd "$HERE/../.." && pwd)}; export LIB; PATH="$HERE/bin:$PATH"; export PATH; PY="$LIB/.venv/bin/python"; mkdir -p "$HERE/out"
cd "$LIB"
"$PY" "$HERE/prep.py"
"$PY" "$HERE/subs.py"
node core/render/events.mjs "$HERE"
for i in 0 1 2 3; do "$PY" "$HERE/score.py" $i 4 & done; wait
"$PY" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 30 --workers 4 --out "$HERE/out/video.mp4"
LEMO_COLOR=bt709 sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/out/master.mp4" 30 0
ffmpeg -v error -y -i "$HERE/out/master.mp4" -c:v libx264 -preset medium -crf 25 -c:a copy -movflags +faststart "$HERE/messi-ronaldo.mp4"
