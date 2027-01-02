#!/bin/sh
# Builds public/index.html from src/ (engine + UI + styles + network shim).
cd "$(dirname "$0")"
mkdir -p public
{
cat <<'H'
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>FELT — Poker Night</title>
<meta name="description" content="A free 3D casino to explore with friends: poker, blackjack, roulette, go-karts and dozens more games. Free chips only, nothing to buy or cash out. Ages 13+.">
<meta name="theme-color" content="#0b101a">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/img/icon-192.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta property="og:title" content="FELT — Poker Night">
<meta property="og:type" content="website">
<meta property="og:image" content="https://felt-poker-zej5.onrender.com/img/share.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:description" content="Walk a four-level 3D casino with friends: poker, blackjack, roulette, go-karts and dozens more. Free chips only, nothing to buy or cash out.">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E%E2%99%A0%3C/text%3E%3C/svg%3E">
<link rel="preload" as="image" href="/img/load.webp">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preload" as="style" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;600;700;800;900&family=Atkinson+Hyperlegible:wght@400;700&display=swap">
<style>
H
cat src/style.css
cat src/games.css
cat src/lux.css
cat src/chess.css
cat <<'H'
#netbar{position:fixed;left:50%;top:10px;transform:translateX(-50%);z-index:999;background:#3a2a0a;border:1px solid #e9bd55;color:#ffe7a8;font:700 13px Inter,system-ui,sans-serif;padding:6px 14px;border-radius:20px;box-shadow:0 6px 20px #000a}
.namegate{display:flex;align-items:center;justify-content:center}
.namegate input{font-size:18px;text-align:center}
H
echo '</style>'
echo '</head>'
echo '<body>'
# the loading screen is plain HTML, so it shows before any script or font has arrived; casino-ui.js draws the same one over it
echo '<div id="app"><div class="czload" style="position:fixed"><div class="czlogo big">FELT</div><div class="czbar"><i></i></div><small>Opening the casino doors…</small></div></div>'
echo '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700&family=Cormorant+Garamond:wght@500;600;700&family=Inter:wght@400;600;700;800;900&family=Atkinson+Hyperlegible:wght@400;700&display=swap">'
echo '<script type="importmap">{"imports":{"three":"/vendor/three.module.min.js?v=__V3__","three/addons/":"/vendor/addons/"}}</script>'
# fetch the 3D casino and its three.js pieces in parallel with the page instead of one after another
for m in '/casino.js?v=__CZV__' '/vendor/three.module.min.js?v=__V3__' /vendor/addons/environments/RoomEnvironment.js /vendor/addons/geometries/RoundedBoxGeometry.js /vendor/addons/shaders/CopyShader.js /vendor/addons/shaders/LuminosityHighPassShader.js /vendor/addons/shaders/OutputShader.js /vendor/addons/libs/meshopt_decoder.module.js; do echo "<link rel=\"modulepreload\" href=\"$m\">"; done
echo '<link rel="preload" as="fetch" fetchpriority="low" crossorigin href="/models/rocket.glb">'
echo '<link rel="preload" as="fetch" fetchpriority="low" crossorigin href="/models/reef.glb">'
echo '<link rel="preload" as="fetch" fetchpriority="low" crossorigin href="/models/vault.glb">'
echo '<link rel="preload" as="fetch" fetchpriority="low" crossorigin href="/models/statues-marble.glb">'
echo '<link rel="preload" as="fetch" fetchpriority="low" crossorigin href="/models/statues-gold.glb">'
echo '<link rel="preload" as="fetch" fetchpriority="low" crossorigin href="/models/cars.glb">'
echo '<link rel="preload" as="fetch" fetchpriority="low" crossorigin href="/models/chandelier.glb">'
echo '<script src="/socket.io/socket.io.js"></script>'
if [ -n "$FELT_ADS_JSON" ]; then echo "<script>window.FELT_ADS=$FELT_ADS_JSON</script>"; fi   # which ad company, if any (see src/ads.js)
echo '<script>'; cat src/ads.js; echo '</script>'
echo '<script>'; cat src/slotskins.js; echo '</script>'
echo '<script>'; cat src/shop.js; echo '</script>'
echo '<script>'; cat src/craps.js; echo '</script>'
echo '<script>'; cat src/rl.js; echo '</script>'
echo '<script>'; cat src/pool.js; echo '</script>'
echo '<script>'; cat src/liar.js; echo '</script>'
echo '<script>'; cat src/games.js; echo '</script>'
echo '<script>'; cat src/markets.js; echo '</script>'
echo '<script>'; cat src/karts.js; echo '</script>'
echo '<script>'; cat src/lounge-config.js; echo '</script>'
echo '<script>'; cat src/chess.js; echo '</script>'
echo '<script>'; cat src/net.js; echo '</script>'
echo '<script>'; cat src/engine.js; echo '</script>'
echo '<script>'; cat src/pulltab.js; echo '</script>'
echo '<script>'; cat src/paigow.js; echo '</script>'
echo '<script>'; cat src/tcp.js; echo '</script>'
echo '<script>'; cat src/letitride.js; echo '</script>'
echo '<script>'; cat src/uth.js; echo '</script>'
echo '<script>'; sed -e '/\/\*@COMP@\*\//r src/comp-ui.js' -e '/\/\*@COMP@\*\//r src/casino-ui.js' -e '/\/\*@COMP@\*\//r src/games-ui.js' -e '/\/\*@COMP@\*\//r src/run-ui.js' -e '/\/\*@COMP@\*\//r src/juke-ui.js' -e '/\/\*@COMP@\*\//r src/photo-ui.js' -e '/\/\*@COMP@\*\//r src/road-ui.js' -e '/\/\*@COMP@\*\//r src/skill-ui.js' -e '/\/\*@COMP@\*\//r src/markets-ui.js' -e '/\/\*@COMP@\*\//r src/live-ui.js' -e '/\/\*@COMP@\*\//r src/fun-ui.js' -e '/\/\*@COMP@\*\//r src/mod-ui.js' -e '/\/\*@COMP@\*\//r src/xmas-ui.js' -e '/\/\*@COMP@\*\//r src/feedback-ui.js' -e '/\/\*@COMP@\*\//r src/mail-ui.js' -e '/\/\*@COMP@\*\//r src/chess-ui.js' -e '/\/\*@COMP@\*\//r src/kart-ui.js' -e '/\/\*@COMP@\*\//r src/first-ui.js' -e '/\/\*@COMP@\*\//r src/coach-ui.js' src/ui.js; echo '</script>'
echo '</body>'
echo '</html>'
} > public/index.html
awk '/^window.FELT_CASINO = /{ while ((getline l < "src/arrive6.js") > 0) print l; while ((getline l < "src/guide6.js") > 0) print l; while ((getline l < "src/open6.js") > 0) print l; while ((getline l < "src/mirror6.js") > 0) print l; while ((getline l < "src/env6.js") > 0) print l; while ((getline l < "src/lean6.js") > 0) print l; while ((getline l < "src/unseen6.js") > 0) print l; while ((getline l < "src/film6.js") > 0) print l; while ((getline l < "src/lost6.js") > 0) print l; while ((getline l < "src/speedroom6.js") > 0) print l; while ((getline l < "src/model6.js") > 0) print l; while ((getline l < "src/people.js") > 0) print l; while ((getline l < "src/casino5.js") > 0) print l; while ((getline l < "src/rotunda6.js") > 0) print l; while ((getline l < "src/week6.js") > 0) print l; while ((getline l < "src/court6.js") > 0) print l; while ((getline l < "src/range6.js") > 0) print l; while ((getline l < "src/batch6.js") > 0) print l; while ((getline l < "src/levels6.js") > 0) print l; while ((getline l < "src/gallery6.js") > 0) print l; while ((getline l < "src/pieces6.js") > 0) print l; while ((getline l < "src/throw6.js") > 0) print l; while ((getline l < "src/ticket6.js") > 0) print l; while ((getline l < "src/race6.js") > 0) print l; while ((getline l < "src/bank6.js") > 0) print l; while ((getline l < "src/exchange6.js") > 0) print l; while ((getline l < "src/sports6.js") > 0) print l; while ((getline l < "src/map6.js") > 0) print l; while ((getline l < "src/rain6.js") > 0) print l; while ((getline l < "src/card6.js") > 0) print l; while ((getline l < "src/statue6.js") > 0) print l; while ((getline l < "src/cars6.js") > 0) print l; while ((getline l < "src/pets6.js") > 0) print l; while ((getline l < "src/arcade6.js") > 0) print l; while ((getline l < "src/airhockey6.js") > 0) print l; while ((getline l < "src/light6.js") > 0) print l; while ((getline l < "src/pool6.js") > 0) print l; while ((getline l < "src/goal6.js") > 0) print l; while ((getline l < "src/days6.js") > 0) print l; while ((getline l < "src/golden6.js") > 0) print l; while ((getline l < "src/dance6.js") > 0) print l; while ((getline l < "src/save6.js") > 0) print l; while ((getline l < "src/wish6.js") > 0) print l; while ((getline l < "src/road6.js") > 0) print l; while ((getline l < "src/vest6.js") > 0) print l; while ((getline l < "src/shower6.js") > 0) print l; while ((getline l < "src/sign6.js") > 0) print l; while ((getline l < "src/pent6.js") > 0) print l; while ((getline l < "src/show6.js") > 0) print l; while ((getline l < "src/tour6.js") > 0) print l; while ((getline l < "src/duel6.js") > 0) print l; while ((getline l < "src/roll6.js") > 0) print l; while ((getline l < "src/shoot6.js") > 0) print l; while ((getline l < "src/liar6.js") > 0) print l; while ((getline l < "src/drink6.js") > 0) print l; while ((getline l < "src/roof6.js") > 0) print l; while ((getline l < "src/auction6.js") > 0) print l; while ((getline l < "src/pusher6.js") > 0) print l; while ((getline l < "src/claw6.js") > 0) print l; while ((getline l < "src/bingo6.js") > 0) print l; while ((getline l < "src/mines6.js") > 0) print l; while ((getline l < "src/vslot6.js") > 0) print l; while ((getline l < "src/trophy6.js") > 0) print l; while ((getline l < "src/xmas5.js") > 0) print l; while ((getline l < "src/adtv5.js") > 0) print l; while ((getline l < "src/studio6.js") > 0) print l; while ((getline l < "src/parkour5.js") > 0) print l; while ((getline l < "src/games3d.js") > 0) print l; while ((getline l < "src/blastoff3d.js") > 0) print l; while ((getline l < "src/markets3d.js") > 0) print l; while ((getline l < "src/markets-rooms3d.js") > 0) print l; while ((getline l < "src/live5.js") > 0) print l; while ((getline l < "src/casino-fun.js") > 0) print l; while ((getline l < "src/chips3d.js") > 0) print l; while ((getline l < "src/chess3d.js") > 0) print l; while ((getline l < "src/kartlook6.js") > 0) print l; while ((getline l < "src/kart3d.js") > 0) print l } { print }' src/casino.js > public/casino.js
# stamp the casino module URL with its content hash so browsers never run a stale copy
CZV=$(md5sum public/casino.js | cut -c1-10)
sed -i "s/__CZV__/$CZV/g" public/index.html
sed -i "s/__V3__/$(md5sum public/vendor/three.module.min.js | cut -c1-10)/g" public/index.html   # browsers keep vendor files for weeks: a changed file needs a new address
echo "built public/index.html ($(wc -c < public/index.html) bytes)"
