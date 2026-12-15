#!/bin/sh
# Publishes the emulator pages to the gh-pages branch for GitHub Pages.
# The branch mirrors the repository paths the pages read: tools/html-emulator/ itself, and each
# mod's graphics/ and resources/ (sprite sheets, their .lua layouts, and sounds). The site root
# redirects to the emulator index. Run from anywhere: tools/html-emulator/deploy.sh
set -eu

ROOT=$(git -C "$(dirname "$0")" rev-parse --show-toplevel)
SOURCE=$(git -C "$ROOT" rev-parse --short HEAD)
SITE=$(mktemp -d)
trap 'git -C "$ROOT" worktree remove --force "$SITE" 2>/dev/null || rm -rf "$SITE"' EXIT

git -C "$ROOT" fetch -q origin gh-pages 2>/dev/null || true
if git -C "$ROOT" rev-parse -q --verify origin/gh-pages >/dev/null; then
  git -C "$ROOT" worktree add -q -B gh-pages "$SITE" origin/gh-pages
else
  git -C "$ROOT" worktree add -q --detach "$SITE"
  git -C "$SITE" checkout -q --orphan gh-pages
fi
git -C "$SITE" rm -rqf --ignore-unmatch .

mkdir -p "$SITE/tools"
rsync -a --exclude node_modules --exclude tests --exclude game-data --exclude '*.sh' --exclude '*.ts' \
  --exclude package.json --exclude package-lock.json --exclude tsconfig.json --exclude vendor.mjs \
  "$ROOT/tools/html-emulator" "$SITE/tools/"
for mod in spacelab warp-drive stargate; do
  mkdir -p "$SITE/$mod"
  for dir in graphics resources; do
    [ -d "$ROOT/$mod/$dir" ] && rsync -a "$ROOT/$mod/$dir" "$SITE/$mod/"
  done
done
touch "$SITE/.nojekyll"
cat > "$SITE/index.html" <<'EOF'
<!doctype html>
<meta charset="utf-8">
<meta http-equiv="refresh" content="0; url=tools/html-emulator/">
<title>Beyond the Edge emulators</title>
<a href="tools/html-emulator/">Beyond the Edge emulators</a>
EOF

git -C "$SITE" add -A
git -C "$SITE" commit -qm "Deploy emulators from $SOURCE" || { echo "Nothing changed"; exit 0; }
git -C "$SITE" push -q origin gh-pages
echo "Pushed gh-pages from $SOURCE"
