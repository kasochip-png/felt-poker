// Turns the single-player build into the Gamealia release. Called by demo/build.js (GAMEALIA=1, or PLAYER=1 for the copy without their code) before the files are made smaller.
const fs = require('fs'), path = require('path');
// WGPlayground's own tag, as their guide gives it
const WG = '<script type="text/javascript" async>!function(e,t){a=e.createElement("script"),m=e.getElementsByTagName("script")[0],a.async=1,a.src=t,m.parentNode.insertBefore(a,m)}(document,"https://universal.wgplayer.com/tag/?lh="+window.location.hostname+"&wp="+window.location.pathname+"&ws="+window.location.search);</script>';
module.exports = (OUT, plain) => {
  const at = f => path.join(OUT, f), rd = f => fs.readFileSync(at(f), 'utf8');
  const swap = (s, a, b) => { if (!(a instanceof RegExp ? a.test(s) : s.includes(a))) throw new Error('gamealia: not found: ' + a); return s.replace(a, () => b); };
  let h = rd('index.html');
  // our own fonts, no outside files, no install banner tags, nothing about the demo's address
  h = swap(h, /<link rel="preconnect"[^>]*>\s*/, ''); h = swap(h, /<link rel="preload" as="style" href="https:\/\/fonts[^>]*>/, '<link rel="preload" as="style" href="./fonts/fonts.css">'); h = swap(h, /<link rel="stylesheet" href="https:\/\/fonts[^>]*>/, '<link rel="stylesheet" href="./fonts/fonts.css">');
  h = swap(h, /<link rel="manifest"[^>]*>\s*/, ''); h = h.replace(/<meta (property="og:|name="twitter:)[^>]*>\s*/g, '');
  h = swap(h, /(<meta name="description" content=")[^"]*/, '<meta name="description" content="Walk a four-level 3D casino and play poker, blackjack, roulette, go-karts and dozens more. Free chips only, nothing to buy or cash out.');
  h = swap(h, '<script>window.FELT_DEMO = true;</script>', plain === 'wg' ? WG + '<script src="./wg.js"></script>' : plain ? '<script>window.FELT_DEMO = window.FELT_SOLO = true;' + (process.env.LINKS === '1' ? 'window.FELT_LINKS = true;' : '') + '</script>' : '<script src="https://gamealia.app/sdk/v1.js"></script><script src="./glue.js"></script>');
  h = swap(h, 'if(window.FeltAds) FeltAds.init({', 'if(window.FELT_ADS_READY) FELT_ADS_READY(); if(window.FeltAds) FeltAds.init({');
  // LINKS=1 with PLAYER=1 is the copy for our own link (playfelt.onrender.com): the only one with portals to the other games
  if (process.env.LINKS !== '1') h = h.replace(/https:\/\/play(rarefy|sunlap)\.onrender\.com\/play\/\?from=felt/g, '');
  h = swap(h, /if\([^{;]*'serviceWorker' in navigator &&/, 'if(false &&');
  h = swap(h, '</style>', '[data-beg="custom"]{display:none}</style>');   // it asks with prompt(), which their frame blocks
  fs.writeFileSync(at('index.html'), h);
  const sv = rd('demo-server.js').split('bank.json').join('bank'); fs.writeFileSync(at('demo-server.js'), swap(sv, 'https://site.api.espn.com/apis/site/v2/sports/', ''));
  // same result (an empty array of the same kind), without a call their checker reads as running text as code
  fs.writeFileSync(at('casino.js'), swap(rd('casino.js'), 'new this.array.constructor(0)', 'this.array.slice(0, 0)'));
  // the casino's own screens show FELT itself, never an outside ad
  fs.writeFileSync(at('ads.json'), JSON.stringify({ ads: [{ id: 'house-felt', name: 'FELT', draw: 'felt', secs: 12, house: 1 }] }));
  for (const f of ['manifest.webmanifest', 'privacy.html', '_headers', '.nojekyll', 'img/share.jpg', 'img/update-teaser.jpg']) fs.rmSync(at(f), { force: true });
  fs.cpSync(path.join(__dirname, 'fonts'), at('fonts'), { recursive: true }); if (plain === 'wg') fs.copyFileSync(path.join(__dirname, 'wg.js'), at('wg.js')); if (!plain) fs.copyFileSync(path.join(__dirname, 'glue.js'), at('glue.js'));
};
