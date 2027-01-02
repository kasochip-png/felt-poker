// Builds the single-player FELT demo into demo/dist: the same page and 3D casino as the live game, with the game server
// bundled into the page (demo/shims.js), so any free static host can serve it. Usage: sh build.sh && node demo/build.js
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.join(__dirname, '..'), PLAYER = process.env.PLAYER === 'wg' ? 'wg' : process.env.PLAYER === '1', SOLO = process.env.GAMEALIA === '1' || PLAYER, OUT = PLAYER ? path.join(ROOT, PLAYER === 'wg' ? 'gamealia/player-wg' : 'gamealia/player') : SOLO ? path.join(ROOT, 'gamealia/dist') : path.join(__dirname, 'dist'), PUB = path.join(ROOT, 'public');
const mods = new Map();
function add(file) {
  if (mods.has(file)) return; mods.set(file, null);
  const src = fs.readFileSync(file, 'utf8').replace(/require\((['"])(\.[^'"]+)\1\)/g, (m, q, r) => {
    let f = path.resolve(path.dirname(file), r); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f += '.js';
    add(f); return 'require(' + JSON.stringify(path.relative(ROOT, f)) + ')';
  });
  mods.set(file, src);
}
add(path.join(ROOT, 'server/index.js'));
// The live game's one-time account clean-ups name real players and mean nothing here: leave them, and all comments, out.
{ const k = path.join(ROOT, 'server/comp.js'); let c = mods.get(k);
  const drop = (start, end, put) => { const a = c.indexOf(start), b = c.indexOf(end, a); if (a < 0 || b < 0) throw new Error('demo: could not find ' + start); c = c.slice(0, a) + put + c.slice(b + end.length); };
  drop('async function liftTodaysBans() {', '\n  }', 'async function liftTodaysBans() {}');
  drop('async function security() {', '\n  }', 'async function security() {}');
  drop('async function whoReview() {', '\n  }', 'async function whoReview() { return null; }');
  drop('async function banReview() {', '\n  }', 'async function banReview() { return null; }');
  drop('const GRANTS = [', '];', 'const GRANTS = [];');
  mods.set(k, c); }
for (const [f, src] of mods) mods.set(f, src.split('\n').filter(l => !/^\s*\/\/ /.test(l)).join('\n'));
// The live game's bots carry joke names that play on famous poker players. The demo goes to brands, so it uses the house's own names.
const NAMES = { 'Tom “Durrr” Swan': 'The Showman', 'Phil Hellmood': 'The Grinder', 'Gus Handsome': 'The Maniac', 'Danny Negreano': 'The Professor', 'Johnny Chance': 'The Trapper', 'Mike “The Mouth” Matuslow': 'The Sheriff', 'Mikki Mace': 'The High Roller', 'Phil Ivory': 'The Wizard', 'Doyle Brunchson': 'The Bully' };
const house = s => { for (const k in NAMES) s = s.split(k).join(NAMES[k]); return s; };
let js = '(function(){\n' + fs.readFileSync(path.join(__dirname, 'shims.js'), 'utf8') + '\nvar FELT_MODS = {\n';
for (const [f, src] of mods) js += JSON.stringify(path.relative(ROOT, f)) + ': function(module, exports, require, __dirname){\n' + src + '\n},\n';
js += `};
var FELT_CACHE = {};
function feltRequire(n){ n = n.replace(/^node:/, ''); if(FELT_SHIM[n]) return FELT_SHIM[n]; if(FELT_CACHE[n]) return FELT_CACHE[n].exports; if(!FELT_MODS[n]) throw new Error('demo: no module ' + n);
  var m = FELT_CACHE[n] = { exports: {} }; FELT_MODS[n](m, m.exports, feltRequire, '/' + n.replace(/\\/[^/]*$/, '')); return m.exports; }
${fs.readFileSync(path.join(__dirname, 'boot.js'), 'utf8')}
feltRequire('server/index.js');
})();
`;
for (const bad of [/ahrendt/i, /icker'/i, /charlie [12b]/i, /sully/i, /mc \?k/i]) if (bad.test(js)) throw new Error('demo: a real player is still named in the bundle: ' + bad);
fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
for (const f of ['casino.js', 'ads.json', 'vendor', 'models', 'img', 'manifest.webmanifest', 'privacy.html']) fs.cpSync(path.join(PUB, f), path.join(OUT, f), { recursive: true });
// free hosts often serve a site from a folder (user.github.io/felt-poker/), so every file is asked for relative to the page
const rel = t => t.replace(/(["'(=])\/(casino\.js|ads\.json|ads\/|vendor\/|models\/|img\/|manifest\.webmanifest|privacy\.html|demo-server\.js)/g, '$1./$2');
fs.writeFileSync(path.join(OUT, 'casino.js'), rel(fs.readFileSync(path.join(OUT, 'casino.js'), 'utf8')));
// what plays on the casino's big screens in the demo: open spots, and one made-up brand so a company can see how a real ad looks
fs.writeFileSync(path.join(OUT, 'ads.json'), JSON.stringify({ ads: [{ id: 'open-ink', name: 'Your ad here', draw: 'spaceInk', secs: 11, house: 1 }, { id: 'sample-fizz', name: 'Glimmerfizz (sample brand)', draw: 'fizz', secs: 11, sample: 1 }, { id: 'open-sun', name: 'Your ad here', draw: 'spaceSun', secs: 11, house: 1 }, { id: 'open-mint', name: 'Your ad here', draw: 'spaceMint', secs: 11, house: 1 }] }, null, 1));
js = house(js);
fs.writeFileSync(path.join(OUT, 'manifest.webmanifest'), rel(fs.readFileSync(path.join(OUT, 'manifest.webmanifest'), 'utf8')).replace(/"\/"/g, '"./"').replace(/ "\/img/g, ' "./img'));
const hash = crypto.createHash('md5').update(js).digest('hex').slice(0, 10);
fs.writeFileSync(path.join(OUT, 'demo-server.js'), js);
let html = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8');
const tag = '<script src="/socket.io/socket.io.js"></script>'; if (!html.includes(tag)) throw new Error('socket.io tag not found');
// some sites frame a game so tightly that the browser refuses it any storage: then it is kept in memory, and the game still opens
const STORE = "<script>['localStorage','sessionStorage'].forEach(function(k){try{window[k].getItem('x')}catch(e){var m=new Map();Object.defineProperty(window,k,{configurable:true,value:{getItem:function(a){a=String(a);return m.has(a)?m.get(a):null},setItem:function(a,v){m.set(String(a),String(v))},removeItem:function(a){m.delete(String(a))},clear:function(){m.clear()},key:function(i){return Array.from(m.keys())[i]||null},get length(){return m.size}}})}})</script>";
html = html.replace(tag, () => STORE + '<script>window.FELT_DEMO = true;</script><script src="/demo-server.js?v=' + hash + '"></script>').replace("if('serviceWorker' in navigator &&", "if(!window.FELT_DEMO && 'serviceWorker' in navigator &&");
// the picture and words a shared link shows: the demo's own address, and that it is a single-player preview
const SITE = 'https://kasochip-png.github.io/felt-poker/', shareImg = 'https://felt-poker-zej5.onrender.com/img/share.jpg'; if (!html.includes(shareImg)) throw new Error('demo: share picture tag not found');
html = html.replace(shareImg, SITE + 'img/share.jpg').replace(/(<meta (?:name="description"|property="og:description") content=")[^"]*/g, '$1Single-player preview of FELT, a free 3D casino game: four levels, dozens of real 3D games, and the ad spots inside them. Free chips only, nothing to buy or cash out. Ages 13+.').replace('<meta property="og:title" content="FELT — Poker Night">', '<meta property="og:title" content="FELT — advertiser preview">');
fs.writeFileSync(path.join(OUT, 'index.html'), rel(house(html))); fs.writeFileSync(path.join(OUT, '.nojekyll'), '');
fs.writeFileSync(path.join(OUT, '_headers'), '/vendor/*\n  Cache-Control: public, max-age=604800\n/img/*\n  Cache-Control: public, max-age=604800\n');
if (SOLO) require('../gamealia/patch.js')(OUT, PLAYER);   // the Gamealia release: GAMEALIA=1 node demo/build.js; the same game for any other site, with no company's code in it: PLAYER=1; with WGPlayground's ad tag: PLAYER=wg
require('../tools/shrink.js')(OUT);   // about a quarter less to download
// GitHub Pages serves the docs folder: `node demo/build.js docs` refreshes it
if (process.argv[2] === 'docs') { const D = path.join(ROOT, 'docs'); for (const f of fs.readdirSync(OUT)) { fs.rmSync(path.join(D, f), { recursive: true, force: true }); fs.cpSync(path.join(OUT, f), path.join(D, f), { recursive: true }); } }
console.log('demo built: ' + mods.size + ' server modules, demo-server.js ' + Math.round(js.length / 1024) + ' KB');
