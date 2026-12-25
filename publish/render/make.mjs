// Makes the three Render sites: a small front page at /, privacy page, ads.txt (Kason's AdSense account) and the game at /play/.
//   node publish/render/make.mjs <game> <unpacked game folder> <front picture.jpg>
// Writes sites/<game>/ and refreshes sites/render.yaml. Everything is served by Render.
import fs from 'node:fs';
import path from 'node:path';
import games from './games.mjs';

const root = path.resolve(import.meta.dirname, '../..'), [id, src, pic] = process.argv.slice(2), g = games[id];
if (!g || !fs.existsSync(path.join(src || '', 'index.html')) || !fs.existsSync(pic || '')) {
  console.error('usage: make.mjs felt|rarefy|sunlap <unpacked game folder> <front picture.jpg>'); process.exit(1);
}
const out = path.join(root, 'sites', id);
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(src, path.join(out, 'play'), { recursive: true });
fs.copyFileSync(pic, path.join(out, 'front.jpg'));

// Google fills this once it approves the site; until then the block stays hidden. Kept well below the Play button: ads may not sit next to controls.
const client = 'ca-pub-9554348182532559';
const ad = `<div class="ad"><small>Advertisement</small>
<ins class="adsbygoogle" data-ad-client="${client}" data-ad-slot="${g.adSlot}" data-ad-format="auto" data-full-width-responsive="true"></ins></div>
<script>(adsbygoogle = window.adsbygoogle || []).requestNonPersonalizedAds = 1; adsbygoogle.push({});</script>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}" crossorigin="anonymous"></script>`;

const page = (title, body) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${g.line} Free in your browser, no download.">
<style>
*{box-sizing:border-box}body{margin:0;background:${g.back};color:#f4f1ec;font:17px/1.6 system-ui,sans-serif}
main{max-width:760px;margin:auto;padding:28px 20px 48px}h1{font-size:44px;line-height:1.1;margin:0 0 6px}h2{font-size:22px;margin:34px 0 6px}
.line{font-size:20px;margin:0 0 18px}img{display:block;width:100%;height:auto;border-radius:12px}a{color:${g.accent}}
.play{display:block;margin:18px 0;padding:16px;border-radius:12px;background:${g.accent};color:#14100a;font-size:21px;font-weight:700;text-align:center;text-decoration:none}
.play:focus-visible{outline:3px solid #fff;outline-offset:3px}footer{margin-top:40px;font-size:15px}
.adsbygoogle{display:block}.adsbygoogle[data-ad-status=unfilled],.ad small{display:none}.ad:has([data-ad-status=filled]){margin:34px 0}.ad:has([data-ad-status=filled]) small{display:block}
</style></head><body><main>
${body}
</main></body></html>
`;
const p = t => `<p>${t}</p>`;
fs.writeFileSync(path.join(out, 'index.html'), page(`${g.name}: ${g.line}`, `<h1>${g.name}</h1>
<p class="line">${g.line}</p>
<img src="front.jpg" width="960" height="540" alt="${g.picture}">
<a class="play" href="play/">Play ${g.name}</a>
<h2>About the game</h2>
${g.about.map(p).join('\n')}
${ad}
<h2>How to play</h2>
<ul>${g.how.map(t => `<li>${t}</li>`).join('')}</ul>
<h2>Controls</h2>
${p(g.controls)}
<h2>Who it's for</h2>
${p(g.ages)}
<footer><a href="privacy.html">Privacy</a></footer>`));
fs.writeFileSync(path.join(out, 'privacy.html'), page(`${g.name}: privacy`, `<h1>Privacy</h1>
<p>${g.name} is free and needs no account on this site.</p>
<h2>What is saved</h2>
<p>Your progress and settings are saved in your own browser. Clearing your browser's site data erases them.</p>
<h2>What our host sees</h2>
<p>The site is hosted by Render. Like any web host, it handles your internet address and the pages you ask for so it can send them to you.</p>
<h2>Ads</h2>
<p>The front page of this site shows ads from Google AdSense, once Google has approved the site. The game itself has no ads right now.</p>
<p>Google and its partners may use cookies and your internet address to show ads, limit repeats and measure them. Our players include teens, so we ask for ads that are not based on personal interests. You can read <a href="https://policies.google.com/technologies/partner-sites">how Google uses data from sites like this one</a> and change your choices in <a href="https://myadcenter.google.com/">My Ad Center</a>.</p>
<footer><a href="./">Back to ${g.name}</a></footer>`));
fs.writeFileSync(path.join(out, 'ads.txt'), 'google.com, pub-9554348182532559, DIRECT, f08c47fec0942fa0\n');

// Models, pictures and fonts are kept by the player's browser for 30 days, so coming back costs almost no data.
const long = ['models', 'art', 'img', 'vendor', 'fonts', 'assets'];
fs.writeFileSync(path.join(root, 'sites/render.yaml'), `# Three free static sites on Render. Made by publish/render/make.mjs.
services:
` + Object.entries(games).map(([k, v]) => `  - type: web
    name: ${v.site}
    runtime: static
    buildCommand: "true"
    staticPublishPath: ./sites/${k}
    autoDeployTrigger: commit
    headers:
${[...long.map(d => `/play/${d}/*`), '/front.jpg'].map(x => `      - path: ${x}
        name: Cache-Control
        value: public, max-age=2592000`).join('\n')}
`).join(''));
