#!/bin/zsh
# Usage: ./kawoosh-candidate.sh <label> [frame=16] [norender]
#        ./kawoosh-candidate.sh --demo   (publish the current render to the HTML emulator)
# Renders the kawoosh model and keeps frame <frame> over grass as
# tools/sprites/out/kawoosh-candidates/<nn>-<label>.png (never deleted), plus a copy of lib/kawoosh.js.
set -eo pipefail
cd "${0:A:h}"
if [[ "$1" == --demo ]]; then
  # The draft isn't exported to the game. Keep just the soft overlay and its timing so the
  # emulator also works from a clean checkout, without the local renderer or its other sheets.
  target=../html-emulator/stargate/kawoosh
  cwebp -quiet -q 86 -alpha_q 85 -m 5 -mt out/stargate-kawoosh-kawoosh.png -o $target.webp
  python3 - "$target.json" <<'PY'
import json, sys
with open('out/stargate-kawoosh.json') as source:
    meta = json.load(source)
veil = meta['sheets']['cover-veil-front']['preview']
with open(sys.argv[1], 'w') as dest:
    json.dump(dict(fps=meta['fps'], sheet=meta['sheets']['kawoosh'],
                   iris=veil['iris'], fadeIn=veil['fadeIn']), dest, indent=2)
    dest.write('\n')
PY
  exit 0
fi
export FACTORIO_DATA="$HOME/Library/Application Support/Steam/steamapps/common/Factorio/factorio.app/Contents/data"
[[ "$3" == "norender" ]] || node render.mjs stargate-kawoosh 2>&1 | grep -v "^\s*at " | tail -1
dir=out/kawoosh-candidates; mkdir -p $dir
pngs=($dir/[0-9][0-9]-*.png(N)); last=${pngs[-1]:t}; n=$(printf "%02d" $(( ${last%%-*} + 1 )))
read W H cols divisor <<< $(python3 -c "import json;s=json.load(open('out/stargate-kawoosh.json'))['sheets']['kawoosh'];print(s['width'],s['height'],s['line_length'],1 if s.get('halfRes') else 2)")
f=${2:-16}
out=$dir/$n-$1.png
ffmpeg -v error -y -f lavfi -i "color=c=0x5a5a2a:s=${W}x${H},format=rgba" -i out/stargate-kawoosh-kawoosh.png -filter_complex "[1]crop=$W:$H:$(( (f%cols)*W )):$(( (f/cols)*H ))[k];[0][k]overlay=format=auto,scale=iw/$divisor:-1" -frames:v 1 $out
cp lib/kawoosh.js $dir/$n-$1.kawoosh.js
echo $PWD/$out
