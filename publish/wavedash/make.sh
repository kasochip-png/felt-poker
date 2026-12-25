#!/bin/sh
# Turns the clean player copy into the Wavedash upload.  sh publish/wavedash/make.sh [clean.zip] [out.zip]
set -e
here=$(cd "$(dirname "$0")" && pwd); in=${1:-$here/../felt-player-v3.zip}; out=${2:-$here/felt-wavedash.zip}
t=$(mktemp -d); unzip -q "$in" -d "$t"; cp "$here/wd.js" "$t/wd.js"
python3 -I - "$t/index.html" <<'P'
import sys
p = sys.argv[1]; s = open(p, encoding='utf-8').read(); a = '<script>window.FELT_DEMO=window.FELT_SOLO=!0;</script>'; assert s.count(a) == 1; open(p, 'w', encoding='utf-8').write(s.replace(a, '<script src="./wd.js"></script>'))
P
rm -f "$out"; (cd "$t" && zip -qr9 -X "$out" .); rm -rf "$t"; ls -l "$out"
