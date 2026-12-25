#!/bin/sh
# Turns the clean player copy into the Y8 upload.  sh publish/y8/make.sh APP_ID GAME_ID [clean.zip] [out.zip]
set -e
here=$(cd "$(dirname "$0")" && pwd); app=${1:-TEST_APP}; game=${2:-0}; in=${3:-$here/../felt-player-v3.zip}; out=${4:-$here/felt-y8.zip}
t=$(mktemp -d); unzip -q "$in" -d "$t"
sed -e "s/__Y8_APP_ID__/$app/" -e "s/__Y8_GAME_ID__/$game/" "$here/y8.js" > "$t/y8.js"
python3 -I - "$t" <<'P'
import sys, os
t = sys.argv[1]
def swap(name, a, b):
    p = os.path.join(t, name); s = open(p, encoding='utf-8').read(); assert s.count(a) == 1, (name, a, s.count(a)); open(p, 'w', encoding='utf-8').write(s.replace(a, b))
swap('index.html', '<script>window.FELT_DEMO=window.FELT_SOLO=!0;</script>', '<script src="https://cdn.y8.com/minimal-sdk/2-0/y8.min.js" async></script><script src="./y8.js"></script>')
swap('demo-server.js', 'FELT_DEMO:"1"', 'FELT_DEMO:"1",AD_REWARD:"5000"')   # chips for watching an ad to the end, five a day at most
P
rm -f "$out"; (cd "$t" && zip -qr9 -X "$out" .); rm -rf "$t"; ls -l "$out"
