// Makes the three Render sites: a small front page at /, privacy page, ads.txt (Kason's AdSense account) and the game at /play/.
//   node publish/render/make.mjs <game> <unpacked game folder>
// Writes sites/<game>/ and refreshes sites/render.yaml. Everything is served by Render.
import fs from 'node:fs';
import path from 'node:path';
import games from './games.mjs';
import looks from './looks.mjs';

const root = path.resolve(import.meta.dirname, '../..'), [id, src] = process.argv.slice(2), g = games[id], look = looks[id];
if (!g || !fs.existsSync(path.join(src || '', 'index.html'))) {
  console.error('usage: make.mjs felt|rarefy|sunlap <unpacked game folder>'); process.exit(1);
}
const out = path.join(root, 'sites', id);
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(src, path.join(out, 'play'), { recursive: true });
// Rarefy and Sunlap also show one small ad on their menu and results screens (game-ads.js). Safe to run on a copy that already has it.
if (id !== 'felt') {
  const html = path.join(out, 'play/index.html'), tag = `<script src="own-ads.js" data-game="${id}"></script>\n`;
  fs.writeFileSync(html, fs.readFileSync(html, 'utf8').replace(tag, '').replace('</body>', tag + '</body>'));
  fs.copyFileSync(path.join(import.meta.dirname, 'game-ads.js'), path.join(out, 'play/own-ads.js'));
}
// FELT's seven big screens (its src/adtv5.js): a sponsor spot for sale and our other two games. A paid spot goes here too, without `house`, with "from" and "to" dates.
if (id === 'felt') {
  fs.cpSync(path.join(import.meta.dirname, 'screens'), path.join(out, 'play/screens'), { recursive: true });
  const show = (name, secs = 10) => ({ id: 'own-' + name, name, img: `screens/${name}.webp`, secs, house: 1 });
  fs.writeFileSync(path.join(out, 'play/ads.json'), JSON.stringify({ ads: [show('brand', 12), show('sunlap'), show('rarefy'), { id: 'house-felt', name: 'FELT', draw: 'felt', secs: 8, house: 1 }] }) + '\n');
}
fs.cpSync(path.join(import.meta.dirname, 'pics', id), path.join(out, 'pics'), { recursive: true });

// Google fills this once it approves the site; until then the block stays hidden. Kept well below the Play button: ads may not sit next to controls.
const client = 'ca-pub-9554348182532559';
const ad = `<div class="ad"><small>Advertisement</small>
<ins class="adsbygoogle" data-ad-client="${client}" data-ad-slot="${g.adSlot}" data-ad-format="auto" data-full-width-responsive="true"></ins></div>
<script>(adsbygoogle = window.adsbygoogle || []).requestNonPersonalizedAds = 1; adsbygoogle.push({});</script>
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${client}" crossorigin="anonymous"></script>`;

// Playgama's in-page ad, Rarefy and Sunlap only (FELT waits for Playgama's OK). Hidden until an ad really shows. Never request its full-screen types here.
const clid = 'p_a1c7cbf2-a0cd-4609-b06f-7ed05a5ce4e4', playgama = id !== 'felt';
const ad2 = playgama ? `<div class="ad2"><small>Advertisement</small><div id="pg-ad"></div></div>
<script>(window.pgAdsCallbacks = window.pgAdsCallbacks || []).push(async () => {
  await pgAds.init();
  const box = document.querySelector('.ad2'), ad = await pgAds.requestPageAd({ el: 'pg-ad', type: 'banner_1', sizes: [[300, 250]] });
  ad.addEventListener('rendered', () => box.classList.add('on'));
  ad.addEventListener('empty', () => box.classList.remove('on'));
  if (ad.state === 'showing') box.classList.add('on');
});</script>
<script async src="https://playgama.com/ads/v0.3.js?clid=${clid}"></script>
` : `<div class="ad2"><small>Advertisement</small><a href="https://www.spreadiom.com/156188-TV/link" target="_blank" rel="sponsored noopener"><img src="https://www.spreadiom.com/156188-TV/img" width="300" height="250" alt="Advertisement" onload="this.naturalWidth > 1 && this.closest('.ad2').classList.add('on')"></a></div>
`; // FELT: Spreadiom, an ad spot sold by the day; Kason approves every ad

const site = `https://${g.site}.onrender.com/`;
// What search engines and chat apps read. The rest of a page's words are in games.mjs.
const attr = t => t.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
const facts = JSON.stringify({ '@context': 'https://schema.org', '@type': 'VideoGame', name: g.name, url: site, description: g.desc, image: `${site}pics/share.jpg`, genre: g.genre, gamePlatform: 'Web browser', playMode: g.online ? ['SinglePlayer', 'MultiPlayer'] : 'SinglePlayer', inLanguage: 'en',
  author: { '@type': 'Organization', name: 'Kason Game Studios', url: 'https://kasongamestudios.onrender.com/' }, offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' } });
const share = at => `<meta property="og:type" content="website"><meta property="og:site_name" content="Kason Game Studios"><meta property="og:title" content="${attr(g.title)}"><meta property="og:description" content="${attr(g.desc)}">
<meta property="og:url" content="${site}${at}"><meta property="og:image" content="${site}pics/share.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">`;
const page = (title, desc, at, body, cls = '') => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title><meta name="description" content="${attr(desc)}"><link rel="canonical" href="${site}${at}">
<meta name="theme-color" content="${look.theme}">${share(at)}
${at ? '' : `<script type="application/ld+json">${facts}</script>
`}<style>
*{box-sizing:border-box}body{margin:0;font:18px/1.6 system-ui,sans-serif}
.hero{position:relative;height:92vh;height:92svh;min-height:520px;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:clamp(28px,6vh,72px) 20px clamp(30px,6vh,60px);text-align:center;isolation:isolate}
.hero::after{content:"";position:absolute;inset:0;z-index:-1}picture{position:absolute;inset:0;z-index:-2}.cover{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-2}
h1{line-height:1;margin:0}.title p{font-size:clamp(20px,2.6vw,28px);line-height:1.3;margin:14px 0 0;text-wrap:balance}
.play{display:block;position:relative;min-width:min(340px,86vw);padding:20px 40px;font-size:clamp(24px,3vw,30px);line-height:1.2;font-weight:700;text-decoration:none;transition:transform .12s}
.go{display:flex;flex-direction:column;align-items:center;gap:20px}.online{position:relative;color:#fff;font-size:21px;font-weight:700;line-height:1.2;padding:12px 26px;border-radius:14px;background:#0009;text-decoration:none}.online:hover{background:#000c}.online:focus-visible{outline:4px solid #fff;outline-offset:4px}
.play:hover{transform:translateY(-3px)}.play:active{transform:translateY(4px)}.play:focus-visible{outline:4px solid #fff;outline-offset:4px}
main{padding:72px 24px 40px}main>*{max-width:720px;margin:0 auto 64px}h2{font-size:clamp(28px,4vw,38px);line-height:1.15;margin:0 0 14px;text-wrap:balance}h3{font-size:20px;line-height:1.3;margin:24px 0 6px}
p{margin:0 0 16px}ul{margin:0;padding-left:22px}li{margin:0 0 8px}.more h2:not(:first-child){margin-top:44px}footer{font-size:16px}
.adsbygoogle{display:block}.adsbygoogle[data-ad-status=unfilled],.ad small{display:none}.ad:not(:has([data-ad-status=filled])){margin:0 auto!important;padding:0!important}.ad:has([data-ad-status=filled]) small{display:block}
${`.ad2{text-align:center}.ad2:not(.on){height:0;padding:0!important;overflow:hidden;margin:0 auto!important}.ad2 small{display:block}#pg-ad{width:300px;height:250px;margin:0 auto}
`}${look.css}
@media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
</style></head><body${cls && ` class="${cls}"`}>
${body}
</body></html>
`;
const p = t => `<p>${t}</p>`;
fs.writeFileSync(path.join(out, 'index.html'), page(g.title, g.desc, '', `<header class="hero">${look.hero(g)}</header>
<main>
<section class="words about"><h2>${g.aboutTitle}</h2>
${g.about.map(p).join('\n')}</section>
${ad}
${look.show(g)}
<section class="words play-how"><h2>How to play</h2>
<ul>${g.how.map(t => `<li>${t}</li>`).join('')}</ul></section>
${ad2}<section class="words more"><h2>Controls</h2>
${p(g.controls)}
<h2>Who it's for</h2>
${p(g.ages)}
<h2>Questions</h2>
${g.faq.map(([q, a]) => `<h3>${q}</h3>\n${p(a)}`).join('\n')}
<h2>More free games</h2>
<ul>${Object.entries(games).filter(([k]) => k !== id).map(([, o]) => `<li><a href="https://${o.site}.onrender.com/">${o.name}</a>: ${o.line}</li>`).join('')}</ul></section>
<footer class="words"><a href="privacy.html">Privacy</a> &nbsp; <a href="https://kasongamestudios.onrender.com/">Made by Kason Game Studios</a></footer>
</main>`));
fs.writeFileSync(path.join(out, 'privacy.html'), page(`${g.name}: privacy`, `What ${g.name} saves, and how ads work on this site.`, 'privacy.html', `<main><section class="words about"><h2>${g.name} and your privacy</h2>
<p>${g.name} is free${g.online ? ', and playing solo needs no account' : ' and needs no account on this site'}.</p>
<h3>What is saved</h3>
<p>Your progress and settings are saved in your own browser. Clearing your browser's site data erases them.</p>${g.online ? `
<h3>Playing online</h3>
<p>${g.onlinePrivacy}</p>` : ''}
<h3>What our host sees</h3>
<p>The site is hosted by Render. Like any web host, it handles your internet address and the pages you ask for so it can send them to you.</p>
<h3>Ads</h3>
<p>The front page of this site shows ads from ${playgama ? 'Playgama' : 'Spreadiom'}, and from Google AdSense once Google has approved the site. ${playgama ? 'The game shows one small Playgama ad on its menu and results screens, never while you play.' : 'The big screens inside the casino show our own games and sponsor pictures, which collect nothing about you.'}</p>
<p>Google and its partners may use cookies and your internet address to show ads, limit repeats and measure them. Our players include teens, so we ask for ads that are not based on personal interests. You can read <a href="https://policies.google.com/technologies/partner-sites">how Google uses data from sites like this one</a> and change your choices in <a href="https://myadcenter.google.com/">My Ad Center</a>.</p>
${playgama ? `<p>Playgama and its ad partners may also use cookies and your internet address to show, limit and measure ads. You can read <a href="https://playgama.com/confidential">Playgama's privacy policy</a>.</p>
` : `<p>The Spreadiom ad is a plain picture and link. Loading it shows Spreadiom your internet address.</p>
`}</section>
<footer class="words"><a href="./">Back to ${g.name}</a></footer></main>`));
fs.writeFileSync(path.join(out, 'ads.txt'), 'google.com, pub-9554348182532559, DIRECT, f08c47fec0942fa0\n'
  + (playgama ? `playgama.com, ${clid}, DIRECT\n` : ''));

// For search engines: what they may read, and which pages there are.
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}sitemap.xml\n`);
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${['', 'play/', 'privacy.html'].map(u => `  <url><loc>${site}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
// The game's own page gets a share picture too, unless it brings one. Runs again safely.
{ const f = path.join(out, 'play/index.html'), h = fs.readFileSync(f, 'utf8'); if (!h.includes('property="og:title"')) fs.writeFileSync(f, h.replace('</title>', () => '</title>\n' + share('play/'))); }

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
${[...long.map(d => `/play/${d}/*`), '/pics/*'].map(x => `      - path: ${x}
        name: Cache-Control
        value: public, max-age=2592000`).join('\n')}
`).join(''));
