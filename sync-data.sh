#!/bin/bash
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
[[ -f "$DIR/.env" ]] && { set -a; source "$DIR/.env"; set +a; }
SRC="${IELTS_SRC:?IELTS_SRC belum diisi di .env}"
LOG="${1:-$SRC/log.txt}"
OUT="$DIR/src/data"
mkdir -p "$OUT"
TMP="$(mktemp)"
trap 'rm -f "$TMP"' EXIT
python3 -I "$SRC/progress.py" "$LOG" --html "$OUT/ielts-dashboard.html" > "$TMP"
python3 -I "$DIR/build-ielts-data.py" "$TMP" > "$OUT/ielts.js"
"$DIR/build.sh"
