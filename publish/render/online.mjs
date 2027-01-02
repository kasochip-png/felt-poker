// Adds multiplayer to a Render site: sites/<game>/online/ is the full game's page, talking to the live server at the game's old address.
//   node publish/render/online.mjs felt public            (after `sh build.sh`, and after make.mjs put the same build in play/)
//   node publish/render/online.mjs rarefy <rarefy>/public
// make.mjs empties sites/<game>/, so run this after it, every time.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { RAREFY_ONLINE } from './games.mjs';

const here = import.meta.dirname, root = path.resolve(here, '../..'), [id, src] = process.argv.slice(2), require = createRequire(import.meta.url);
const BACK = { felt: 'https://felt-poker-zej5.onrender.com', rarefy: 'https://rarefy.onrender.com' }[id], HUB = 'https://kasongamestudios.onrender.com/';
if (!BACK || !fs.existsSync(path.join(src || '', 'index.html'))) { console.error('usage: online.mjs felt|rarefy <the full game\'s public folder>'); process.exit(1); }
const play = path.join(root, 'sites', id, 'play'), out = path.join(root, 'sites', id, 'online'), rd = f => fs.readFileSync(f, 'utf8');
const swap = (s, a, b) => { if (!s.includes(a)) throw new Error('online: not found: ' + a); return s.replaceAll(a, () => b); };
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true });
const own = f => rd(path.join(here, 'online', f)).replaceAll('__ID__', id).replaceAll('__BACK__', BACK).replaceAll('__HUB__', HUB);
fs.writeFileSync(path.join(out, 'move.html'), own('move.html'));
fs.writeFileSync(path.join(out, 'online.js'), own('online.js'));
fs.copyFileSync(path.join(path.dirname(require.resolve('socket.io/package.json')), 'client-dist/socket.io.min.js'), path.join(out, 'socket.io.js'));
const sock = '<script src="/socket.io/socket.io.js"></script>', ours = '<script src="/online/online.js"></script><script src="/online/socket.io.js"></script>';
let html = swap(rd(path.join(src, 'index.html')), sock, ours);

if (id === 'felt') {
  // The casino, its models and pictures are the same files the solo game uses, so nobody downloads them twice. Both must come from one build.
  const ver = s => (s.match(/casino\.js\?v=(\w+)/) || [])[1];
  if (!ver(html) || ver(html) !== ver(rd(path.join(play, 'index.html')))) throw new Error('online: play/ is from another build. Build both from the same code.');
  html = html.replace(/(["'(=])\/(casino\.js|ads\.json|vendor\/|models\/|img\/|manifest\.webmanifest)/g, '$1/play/$2');
  html = html.replace(/<link rel="manifest"[^>]*>\s*/, '').replace("if('serviceWorker' in navigator &&", 'if(false &&');
  html = swap(html, "(window.FELT_DEMO ? location.pathname : '/') + '?ref='", "location.pathname + '?ref='");
  html = swap(html, 'https://felt-poker-zej5.onrender.com/img/share.jpg', 'https://playfelt.onrender.com/pics/share.jpg');
  // casino.js asks for its files next to the page
  html = swap(html, '<head>', '<head>\n<base href="/play/">');
  const es = require('esbuild'), min = (c, o) => es.transformSync(c, { minify: true, charset: 'utf8', legalComments: 'none', ...o }).code.trim();
  html = html.replace(/<script>([\s\S]*?)<\/script>/g, (m, c) => `<script>${min(c)}</script>`).replace(/<style>([\s\S]*?)<\/style>/g, (m, c) => `<style>${min(c, { loader: 'css' })}</style>`);
} else {
  const lib = 'vendor/three.module.min.js', same = fs.readFileSync(path.join(src, lib)).equals(fs.readFileSync(path.join(play, lib)));
  if (!same) throw new Error('online: play/ has another three.js');
  for (const f of fs.readdirSync(src)) if (f.endsWith('.js') || f.endsWith('.css') || f === 'privacy.html') fs.copyFileSync(path.join(src, f), path.join(out, f));
  const edit = (f, a, b) => fs.writeFileSync(path.join(out, f), swap(rd(path.join(out, f)), a, b));
  edit('blox.js', 'import("/vendor/three.module.min.js")', 'import("/play/vendor/three.module.min.js")');
  for (const f of ['app.js', 'blox.js', 'hideout.js']) edit(f, '${location.origin}/?', '${location.origin}/online/?');
  const all = require(path.resolve(src, '../server/allages.js')).ON;
  if (all !== (RAREFY_ONLINE === 'all')) throw new Error(`online: the server is ${all ? 'all ages' : 'for adults'}, the website says "${RAREFY_ONLINE}". Change games.mjs or rarefy server/allages.js.`);
  if (all) html = swap(html, '<script src="/whatsnew.js"></script>', '');   // its news is about the full question set
  html = html.replace(/(src|href)="\/(?!\/|online\/)/g, '$1="/online/');
}
fs.writeFileSync(path.join(out, 'index.html'), html);
const size = fs.readdirSync(out).reduce((n, f) => n + fs.statSync(path.join(out, f)).size, 0);
console.log(`sites/${id}/online: ${(size / 1e6).toFixed(1)} MB, server ${BACK}`);
