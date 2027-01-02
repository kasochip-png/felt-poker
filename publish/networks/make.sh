#!/bin/sh
# Turns a clean copy of a game into the upload for an ad network.  sh publish/networks/make.sh gm|gd felt|rarefy|sunlap GAME_ID IN.zip OUT.zip
# IN: felt = felt-player-v3.zip, rarefy = rarefy-y8.zip (has the break hooks), sunlap = sunlap.zip
set -e
case "$1" in gm|gd) ;; *) echo "first word: gm (GameMonetize) or gd (GameDistribution)"; exit 1;; esac
case "$3" in *[!A-Za-z0-9]*|'') echo "the Game ID has only letters and numbers"; exit 1;; esac
[ -f "$4" ] && [ -n "$5" ] || { echo "usage: make.sh gm|gd GAME GAME_ID IN.zip OUT.zip"; exit 1; }
here=$(cd "$(dirname "$0")" && pwd); out=$(cd "$(dirname "$5")" && pwd)/$(basename "$5"); t=$(mktemp -d); trap 'rm -rf "$t"' EXIT
unzip -q "$4" -d "$t"
sed -e "s/__NET__/$1/" -e "s/__GAME__/$2/" -e "s/__ID__/$3/" "$here/net.js" > "$t/net.js"
python3 -I - "$t" "$2" <<'P'
import sys, os
t, g = sys.argv[1:]
p = os.path.join(t, 'index.html'); s = open(p, encoding='utf-8').read()
def swap(a, b):
    global s; assert s.count(a) == 1, (a, s.count(a)); s = s.replace(a, b)
if g == 'felt': swap('<script>window.FELT_DEMO=window.FELT_SOLO=!0;</script>', '<script src="./net.js"></script>')
elif g == 'rarefy':
    swap('<script src="https://cdn.y8.com/minimal-sdk/2-0/y8.min.js" async></script>', ''); swap('<script src="y8.js"></script>', '<script src="net.js"></script>'); os.remove(os.path.join(t, 'y8.js'))
elif g == 'sunlap': swap('<script type="module" crossorigin', '<script src="./net.js"></script><script type="module" crossorigin')
else: raise SystemExit('game: felt, rarefy or sunlap')
open(p, 'w', encoding='utf-8').write(s)
P
rm -f "$out"; (cd "$t" && zip -qr9 -X "$out" .); ls -l "$out"
