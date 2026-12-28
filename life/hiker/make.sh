#!/bin/sh
# Builds the hikers after fetch.sh: WORK=<the same folder> sh make.sh <out folder> a b c d
: "${WORK:?folder for the work files}"; export WORK PYTHONDONTWRITEBYTECODE=1; H=$(cd "$(dirname "$0")" && pwd); PY=${PY:-$HOME/git/low-sun/.venv/bin/python}; o=$1; shift; mkdir -p "$o"
"$PY" -I "$H/build.py" "$@" </dev/null && "$PY" -I "$H/clips.py" "$o" "$@" </dev/null || exit 1
for w in "$@"; do for k in c n; do "$PY" -I -c "import sys;from PIL import Image;Image.open(sys.argv[1]).save(sys.argv[2],quality=90,method=6)" "$WORK/hiker_${w}_$k.png" "$o/hiker_${w}_$k.webp"; done; done
