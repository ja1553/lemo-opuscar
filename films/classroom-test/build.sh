#!/bin/sh
# One command: picture, sound, master. Needs `setup.sh deps voice` and ffmpeg 7+ (bin/ffmpeg here, or on PATH).
set -e
HERE=$(cd "$(dirname "$0")" && pwd); LIB=${LIB:-$(cd "$HERE/../.." && pwd)}; export LIB; PATH="$HERE/bin:$PATH"; export PATH
export LEMO_ANGLE=${LEMO_ANGLE:-swiftshader}   # software WebGL; on a machine with a GPU set LEMO_ANGLE=default (metal on macOS)
cd "$LIB"
"$LIB/.venv/bin/python" core/tts/tts.py "$HERE/lines.json" "$HERE/voices/raw"
"$LIB/.venv/bin/python" "$HERE/voice.py"
node core/render/events.mjs "$HERE"
"$LIB/.venv/bin/python" "$HERE/mix.py"
node core/render/video.mjs "$HERE" --fps 60 --workers 4 --out "$HERE/out/video.mp4"
sh core/render/mux.sh "$HERE/out/video.mp4" "$HERE/out/mix.wav" "$HERE/classroom-test.mp4" 60 1
