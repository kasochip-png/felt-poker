#!/bin/sh
# Makes every release file from the current code, and publishes nothing.  sh tools/site-files.sh OUTDIR
# felt-gamealia-v3.zip, felt-player-v3.zip (other game sites), felt-player-wgplayground-v3.zip, felt-links.zip (our own Render link: with the doorways)
set -e
[ -n "$1" ] || { echo "usage: sh tools/site-files.sh OUTDIR"; exit 1; }
mkdir -p "$1"; OUT=$(cd "$1" && pwd); cd "$(dirname "$0")/.."
[ -z "$(git status --porcelain -- public src server demo)" ] || { echo "save (commit) your changes first: this puts public/ back to the saved one at the end"; exit 1; }
sh build.sh >/dev/null
trap 'git checkout -q -- public' EXIT
pack() { rm -f "$OUT/$2.zip"; (cd "gamealia/$1" && [ -f index.html ] && zip -qr9 "$OUT/$2.zip" .); echo "$2.zip $(du -k "$OUT/$2.zip" | cut -f1) KB"; }
GAMEALIA=1 node demo/build.js >/dev/null; pack dist felt-gamealia-v3
PLAYER=wg node demo/build.js >/dev/null; pack player-wg felt-player-wgplayground-v3
LINKS=1 PLAYER=1 node demo/build.js >/dev/null; pack player felt-links
PLAYER=1 node demo/build.js >/dev/null; pack player felt-player-v3
# the doorways belong on our own link only
for z in felt-gamealia-v3 felt-player-v3 felt-player-wgplayground-v3; do unzip -p "$OUT/$z.zip" '*.js' '*.html' | grep -q "playrarefy.onrender.com/play" && { echo "$z has a doorway in it: do not upload"; exit 1; }; done
unzip -p "$OUT/felt-links.zip" '*.js' '*.html' | grep -q "playrarefy" || { echo "felt-links has no doorway"; exit 1; }
echo "from $(git rev-parse --short HEAD)" | tee "$OUT/version.txt"
