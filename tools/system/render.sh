#!/bin/sh
# Makes the system picture again, from nothing to the files the page loads. Needs: pip install bpy scipy scikit-image fonttools brotli pillow
# Usage: sh render.sh [width] [samples]. The defaults take about a quarter of an hour on four cores.
set -e; W=${1:-2800}; N=${2:-44}; cd "$(dirname "$0")"; export SYSTEM_WORK=${SYSTEM_WORK:-/tmp/system}; O=$SYSTEM_WORK/$W; mkdir -p "$O"
[ -f "$SYSTEM_WORK/gsf-med.ttf" ] || python3 letters.py "$SYSTEM_WORK"
python3 scene.py "$O/base.png" "$W" "$N"                                        # everything at rest
SHOW=learn python3 scene.py "$O/learn.png" "$W" "$N" 0.32,0.24,0.73,0.56        # the graph after it has learned something new
SHOW=ask python3 scene.py "$O/ask.png" "$W" "$N" 0.42,0,0.94,0.93               # a question and its answer
python3 finish.py "$O" ../../web/src/assets/system
