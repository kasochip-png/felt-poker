// FELT Speedway on its own page: the same track, karts and driving as the game, with no casino, chips, wagers or links to it.
// Usage: sh build.sh && node karts/build.js   (writes karts/dist; needs esbuild for the small files: npm i --no-save esbuild)
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '..'), OUT = path.join(__dirname, 'dist');
const rd = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
const swap = (t, a, b) => { if (!t.includes(a)) throw new Error('karts: text not found: ' + a.slice(0, 80)); return t.split(a).join(b); };
// the 3D module: an empty scene in place of the casino floor, then straight to the track
let js = rd('public/casino.js');
js = swap(js, '\nfunction build() {', `
function build() {
  scene = new THREE.Scene(); scene.background = new THREE.Color(0x0b101a); envTex = envTex || (pmrem = new THREE.PMREMGenerator(R)).fromScene(new RoomEnvironment(), 0.04).texture; scene.environment = envTex;
  R.toneMappingExposure = lite ? 0.98 : 0.95; mats(); home = homePose(); camHeld = true; if (composer) composer.dispose(); composer = lite ? null : new Film6(scene, { glow: 0.13, wide: 0.92, knee: 0.95, ao: 0.9 });
}
function buildFloor() {`);
js = swap(js, "'BLAST OFF', 'GRAND WHEEL', 'FELT BANK', 'CHESS LOUNGE', 'HIGH LIMIT'", "'LAP RECORDS', 'FULL THROTTLE', 'PIT LANE', 'CHECKERED FLAG', 'FASTEST LAP'");
// a big field: bots far back on the grid face down the track, and keep a little apart in the corners
js = swap(js, 'p2 = KTR.at(s + 2, KTR.botLine(s + 2, B.b.lane));', 'p2 = KTR.at(s + 2, ms <= 0 ? off : B.lane0 + (KTR.botLine(s + 2, B.b.lane) - B.lane0) * Math.min(1, ms / 4000));');
js = js.replace(/(["'(=])\/(vendor\/|models\/|img\/)/g, '$1./$2');
// the menus: only racing
let ui = rd('src/kart-ui.js');
ui = swap(ui, ' Podium finishes pay chips.', ' You start on pole.');
ui = ui.replace(/    h \+= '<button class="big" data-a="v:friends">.*\n/, `    h += '<button class="big" data-a="last"><i>🔥</i><div>Last to first<span>20 karts, 5 laps, and you start dead last.</span></div></button>';\n`);
ui = swap(ui, `h += err+'<button class="ghost" data-a="exit">← Back to the casino</button>';`, 'h += err;');
ui = ui.replace(/    if\(KTS\.top && KTS\.top\[0\]\) h \+= .*RECORD_BONUS.*\n/, '');
ui = ui.replace(/    h \+= '<div class="fine">Prizes \('.*\n/, '');
ui = swap(ui, "if(a==='exit') return ktClose();", "if(a==='last') return ktCreate('last');");
ui = swap(ui, "var F = KTS.form, arg = mode==='tt'", "var F = KTS.form, arg = mode==='last' ? { mode:'last', level:F.level } : mode==='tt'");
ui = swap(ui, "if(mode==='bots') return cCall('kart.start')", "if(mode==='bots' || mode==='last') return cCall('kart.start')");
ui = swap(ui, "if(d && d.mode==='tt') return ktCreate('tt');", "if(d && d.mode==='tt') return ktCreate('tt'); if(d && d.last) return ktCreate('last');");
ui = swap(ui, "function ktClose(){\n", "function ktClose(){ return;\n");
ui = swap(ui, 'bot</small>', 'computer</small>');
ui = ui.split('Cinzel,Georgia,serif').join('Inter,Arial,sans-serif');
ui = swap(ui, 'BACK TO THE CASINO', '');
const cut = (t, a, b) => { const i = t.indexOf(a), j = t.indexOf(b, i); if (i < 0 || j < 0) throw new Error('karts: part not found: ' + a); return t.slice(0, i) + t.slice(j); };
ui = cut(ui, "  else if(KTS.view==='friends'){", "  else if(KTS.view==='watch'){");   // wagers and the friends lobby
const DESC = 'Free 3D go-kart racing in your browser. Race the computer, start last and fight to first, or chase your best lap. No download, no sign-up.';
const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>FELT Speedway: free go-kart racing</title><meta name="description" content="${DESC}"><meta name="theme-color" content="#0b101a">
<meta property="og:title" content="FELT Speedway"><meta property="og:description" content="${DESC}"><meta property="og:type" content="website">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ctext y='.9em' font-size='90'%3E%F0%9F%8F%81%3C/text%3E%3C/svg%3E">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@500;600;700;800;900&display=swap">
<style>*{box-sizing:border-box}html,body{margin:0;height:100%;overflow:hidden;background:#0b101a;color:#fff;font-family:Inter,Arial,sans-serif}#stage{position:fixed;inset:0}#stage canvas{width:100%;height:100%;display:block}#load{position:fixed;inset:0;z-index:99;display:flex;align-items:center;justify-content:center;background:#0b101a;font:900 26px Inter,Arial;letter-spacing:.12em;transition:opacity .5s}</style>
<script type="importmap">{"imports":{"three":"./vendor/three.module.min.js","three/addons/":"./vendor/addons/"}}</script></head>
<body><div id="stage"></div><div id="load">FELT SPEEDWAY</div>
<script>/*KARTS*/</script><script>/*LOCAL*/</script><script>/*UI*/</script>
<script type="module">
import './track.js';
const weak = /[?&]lite=1/.test(location.search) || !/[?&]full\\b/.test(location.search) && ((navigator.hardwareConcurrency || 4) <= 4 && /CrOS|Android/.test(navigator.userAgent));
const go = () => { FELT_CASINO.mount(document.getElementById('stage'), { lite: weak }); ktOpen(true); setTimeout(() => { const l = document.getElementById('load'); l.style.opacity = 0; setTimeout(() => l.remove(), 600); }, 400); };
setTimeout(go, 30);
</script></body></html>`.replace('/*KARTS*/', () => rd('src/karts.js')).replace('/*LOCAL*/', () => rd('karts/local.js')).replace('/*UI*/', () => ui);
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(path.join(ROOT, 'public/vendor'), path.join(OUT, 'vendor'), { recursive: true });
fs.writeFileSync(path.join(OUT, 'track.js'), js); fs.writeFileSync(path.join(OUT, 'index.html'), html);
let es = null; try { es = require('esbuild'); } catch (e) { console.warn('karts: esbuild not found, files are not made smaller'); }
if (es) fs.writeFileSync(path.join(OUT, 'track.js'), es.buildSync({ stdin: { contents: js, resolveDir: OUT, loader: 'js' }, bundle: true, packages: 'external', external: ['./vendor/*', 'three', 'three/*'], format: 'esm', minify: true, write: false }).outputFiles[0].text);
console.log('karts built: track.js ' + Math.round(fs.statSync(path.join(OUT, 'track.js')).size / 1024) + ' KB');
