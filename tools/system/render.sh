#!/bin/sh
# Makes the system picture again, from nothing to the files the page loads. Needs: pip install bpy scipy scikit-image fonttools brotli pillow
# Usage: sh render.sh [width] [samples]. The defaults take about a quarter of an hour on four cores.
set -e; W=${1:-2800}; N=${2:-60}; cd "$(dirname "$0")"; export SYSTEM_WORK=${SYSTEM_WORK:-/tmp/system}; O=$SYSTEM_WORK/$W; mkdir -p "$O"
[ -f "$SYSTEM_WORK/brain.npz" ] || python3 brain.py "$SYSTEM_WORK"
python3 scene.py "$O/a.png" "$W" "$N"                                          # everything
NOPLATE=1 python3 scene.py "$O/b.png" "$W" "$N" 0.33,0.2,0.68,0.52             # the graph without its glass plate
GLOW=3.5 python3 scene.py "$O/g.png" "$W" "$N" 0.72,0.62,0.9,0.9                 # the brain while it is thinking
python3 finish.py "$O" ../../web/src/assets/system
