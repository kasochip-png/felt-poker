#!/bin/sh
# Gets a live release ready WITHOUT publishing it: builds public/, makes it smaller, and starts the real server once to see that it loads.
# Usage: sh tools/release.sh        Then, only when Kason has said go: commit public/ and merge to main (Render deploys main by itself).
set -e
cd "$(dirname "$0")/.."
sh build.sh
node tools/shrink.js public
node src/test-fixes.js > /tmp/felt-release.tests 2>&1 || { tail -5 /tmp/felt-release.tests; echo 'FAIL the checks did not pass'; exit 1; }
tail -1 /tmp/felt-release.tests
P=3987; B=$(mktemp); rm -f "$B"
PORT=$P BANK_FILE="$B" DATABASE_URL= node server/index.js > /tmp/felt-release.log 2>&1 & S=$!
trap 'kill $S 2>/dev/null; rm -f "$B"' EXIT
sleep 3
for f in / /casino.js /vendor/three.module.min.js /socket.io/socket.io.js /api/tables; do
  c=$(curl -s --compressed -o /tmp/felt-release.out -w '%{http_code} %{size_download}' "http://localhost:$P$f"); case "$c" in 200*) echo "ok   $f ($c bytes sent)";; *) echo "FAIL $f ($c)"; exit 1;; esac
done
node --check public/casino.js 2>/dev/null || node --input-type=module --check < public/casino.js
if grep -iE "error|exception" /tmp/felt-release.log; then echo "FAIL the server log has errors"; exit 1; fi
echo "Ready. Nothing has been published."
