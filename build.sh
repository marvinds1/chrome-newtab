#!/bin/bash
set -euo pipefail
DIR="$(cd "$(dirname "$0")" && pwd)"
if [[ ! -f "$DIR/.env" ]]; then
  echo "File .env belum ada — salin dari .env.example lalu isi." >&2
  exit 1
fi
set -a
source "$DIR/.env"
set +a
KEYS="NAME ACCOUNT_PROFESIONAL ACCOUNT_PRIBADI GITHUB_URL LINKEDIN_URL S2_FOCUS S2_INTAKE S2_APPLY_FROM S2_PHASES WEBSITE_URL HF_URL KAGGLE_URL"
for key in profesional pribadi; do
  label="$(tr '[:lower:]' '[:upper:]' <<< "${key:0:1}")${key:1}"
  out="$DIR/dist/$key"
  rm -rf "$out"
  mkdir -p "$out"
  cp -R "$DIR/src/." "$out/"
  rm -f "$out/data/.gitkeep"
  printf 'window.PROFILE = "%s";\n' "$key" > "$out/profile.js"
  KEYS="$KEYS" python3 -I -c 'import json,os; print("window.ENV = " + json.dumps({k: os.environ.get(k, "") for k in os.environ["KEYS"].split()}, ensure_ascii=False) + ";")' > "$out/env.js"
  title="${NAME:+$NAME }New Tab · $label"
  perms='"favicon"'
  [[ "$key" == "pribadi" ]] && perms='"favicon", "bookmarks", "storage", "history"'
  cat > "$out/manifest.json" <<JSON
{
  "manifest_version": 3,
  "name": "$title",
  "version": "1.6.1",
  "description": "New tab lokal profile $label: shortcut, progres IELTS & roadmap S2.",
  "chrome_url_overrides": { "newtab": "newtab.html" },
  "permissions": [$perms]
}
JSON
  cp "$out/env.js" "$DIR/src/env.js"
  echo "build → $out"
done
