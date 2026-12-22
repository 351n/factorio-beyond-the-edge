#!/usr/bin/env bash
# Takes the Stargate gallery and thumbnail screenshots with the current stargate/ sources, in a copy
# of the author's save. The save and the test runner's base save stay unchanged. Takes about 80 s.
#
#   ./screenshots.sh     writes PNGs to media-posts/video-demo-output/stargate/screenshots/ (git-ignored);
#                        then run ../../../tools/make-mod-portal-assets.sh stargate and
#                        ../../../tools/mod-thumbnails.py stargate
#
# Uses the enabled mods and settings of the installed game. SAVE= picks another save, whose gates
# must match control.lua. On a Steam-only Mac, set FACTORIO_BIN (docs/dev/testing-and-probes.md).
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$(cd "$HERE/../../../.." && pwd)"
USER_DATA="$HOME/Library/Application Support/factorio"
SAVE="${SAVE:-$USER_DATA/saves/Continents - trains demo 3.zip}"
CACHE="${BTE_FACTORIO_HOME:-$HOME/Library/Caches/bte-factorio}"
OUT="$ROOT/media-posts/video-demo-output/stargate/screenshots"
WORK="$(mktemp -d)"

cp "$CACHE/base.zip" "$WORK/base.zip"
trap 'cp "$WORK/base.zip" "$CACHE/base.zip"; rm -rf "$WORK"' EXIT
cp "$SAVE" "$CACHE/base.zip"
# The mod directory must be named after the mod.
cp -R "$ROOT/stargate" "$WORK/bte-stargate"
mkdir "$WORK/bte-stargate-screenshots"; cp "$HERE/control.lua" "$HERE/info.json" "$WORK/bte-stargate-screenshots/"

mods=()
while IFS= read -r mod; do mods+=("$mod"); done < <(python3 - "$USER_DATA/mods" <<'EOF'
import json, sys
from pathlib import Path
mods = Path(sys.argv[1])
for mod in json.loads((mods / "mod-list.json").read_text())["mods"]:
    if mod["enabled"] and mod["name"] != "bte-stargate":
        for zip in sorted(mods.glob(mod["name"] + "_*.zip"))[-1:]:
            print(zip)
EOF
)
SHOTS="$CACHE/write-data/script-output"
rm -f "$SHOTS"/{gleba,thumbnail,fulgora,train-in,train-out}.png
"$ROOT/tests/factorio.sh" graphics 470 "${mods[@]}" "$USER_DATA/mods/mod-settings.dat" \
  "$WORK/bte-stargate" "$WORK/bte-stargate-screenshots" > "$CACHE/screenshots.log" 2>&1 || { tail -20 "$CACHE/screenshots.log"; exit 1; }
mkdir -p "$OUT"
cp "$SHOTS"/{gleba,thumbnail,fulgora,train-in,train-out}.png "$OUT/"
echo "$OUT"
