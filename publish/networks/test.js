// node publish/networks/test.js ZIP... : plays each upload against a stand-in ad kit, never a real ad. Name must be GAME-NET.zip
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), os = require('os'), path = require('path'), { execFileSync } = require('child_process');
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', woff2: 'font/woff2', wasm: 'application/wasm' };
const fake = net => `(()=>{const o=window.${net === 'gd' ? 'GD_OPTIONS' : 'SDK_OPTIONS'};window.__ads=0;window.__id=o.gameId;const ev=n=>o.onEvent({name:n});
const f=()=>{window.__ads++;if(window.__mode==='silent')return;setTimeout(()=>{ev('SDK_GAME_PAUSE');window.__during=true},50);setTimeout(()=>{ev('SDK_GAME_START')},700)};
window.${net === 'gd' ? 'gdsdk={showAd:f}' : 'sdk={showBanner:f}'};setTimeout(()=>ev('SDK_READY'),100)})()`;
async function one(zip, mode, b) {
  const [game, net] = path.basename(zip, '.zip').split('-'), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'net-')); execFileSync('unzip', ['-q', zip, '-d', dir]);
  const srv = http.createServer((q, r) => { const p = path.join(dir, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!p.startsWith(dir) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': TYPES[p.split('.').pop()] || 'application/octet-stream' }); fs.createReadStream(p).pipe(r); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const ctx = await b.newContext({ viewport: game === 'sunlap' ? { width: 400, height: 260 } : { width: 960, height: 600 } }), pg = await ctx.newPage(), errs = [], outside = new Set();
  pg.on('pageerror', e => errs.push(e.message));
  await ctx.route(u => u.hostname !== '127.0.0.1', r => { const u = r.request().url(); if (/gamemonetize\.com\/sdk|gamedistribution\.com\/main/.test(u)) return mode === 'blocked' ? r.abort() : r.fulfill({ contentType: 'text/javascript', body: fake(net) }); outside.add(u.slice(0, 80)); r.abort(); });
  await pg.addInitScript(m => { window.__mode = m; window.__hush = []; addEventListener('sunlap-hush', e => window.__hush.push(e.detail)); try { localStorage.setItem('felt.ads.age', '1'); } catch (e) {} }, mode);
  await pg.goto(`http://127.0.0.1:${srv.address().port}/`, { waitUntil: 'commit' });
  const ready = { felt: () => window.FeltAds && window.FeltAds.on(), rarefy: () => !!document.querySelector('.screen[data-active]') && !document.getElementById('portal-loading'), sunlap: () => { const b = document.getElementById('b-race'); return b && b.offsetParent && !b.disabled; } }[game];
  await pg.waitForFunction(ready, null, { timeout: 60000 }); if (mode !== 'blocked') await pg.waitForFunction(() => window.__id, null, { timeout: 60000 }); await pg.waitForTimeout(600);
  const res = await pg.evaluate(async game => {
    const t = Date.now(), wait = ms => new Promise(r => setTimeout(r, ms));
    if (game === 'felt') { const D = Date.now; Date.now = () => D() + 400000; while (window.__mode !== 'blocked' && !FeltAds.can('break') && D() - t < 30000) await wait(200);   // FELT says no while it is still signing the player in
      const can = FeltAds.can('break'), rew = FeltAds.can('reward'); const r = await FeltAds.show('break', 'test'); return { can, rew, status: r.status, ms: D() - t }; }
    if (game === 'rarefy') { const from = document.querySelector('.screen[data-active]'), over = document.getElementById('screen-over'); from.removeAttribute('data-active'); over.setAttribute('data-active', ''); await wait(50);
      let held = false; const iv = setInterval(() => { held = held || document.body.inert === true; }, 20); over.querySelector('[data-go="home"]').click();
      while (document.querySelector('.screen[data-active]').id === 'screen-over' && Date.now() - t < 15000) await wait(50); clearInterval(iv); return { held, after: document.querySelector('.screen[data-active]').id, inert: document.body.inert, ms: Date.now() - t }; }
    const btn = document.getElementById('b-ad').hidden; document.getElementById('b-race').click(); await wait(300); const A = window.SUNLAP_ADS, loose = A.ready(); const inPress = A.breaks && A.ready(); await A.show('next'); await wait(0); return { rewardHidden: btn, loose, inPress, after: A.ready(), hush: window.__hush, ms: Date.now() - t };
  }, game);
  const ads = await pg.evaluate(() => ({ asked: window.__ads || 0, id: window.__id }));
  let ok; const q = mode === 'ad';
  if (game === 'felt') ok = !res.rew && res.can === (mode !== 'blocked') && (!q || res.status === 'complete');
  if (game === 'rarefy') ok = res.after !== 'screen-over' && !res.inert && res.held === q;
  if (game === 'sunlap') ok = res.rewardHidden && !res.loose && !res.after && res.inPress === (mode !== 'blocked') && res.hush.join() === (q ? 'true,false' : 'false');
  if (game === 'sunlap' && mode === 'blocked') ok = res.rewardHidden && !res.inPress;
  ok = ok && ads.asked === (mode === 'blocked' ? 0 : 1) && !errs.length;
  console.log(ok ? 'ok  ' : 'FAIL', game, net, mode, JSON.stringify(res), JSON.stringify(ads), errs.length ? errs.slice(0, 3) : '', [...outside].join(' ')); await ctx.close(); srv.close(); fs.rmSync(dir, { recursive: true }); return ok;
}
(async () => { const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] }); let bad = 0;
  for (const z of process.argv.slice(2)) for (const m of (process.env.MODES || 'ad,silent,blocked').split(',')) { try { if (!await one(z, m, b)) bad++; } catch (e) { bad++; console.log('FAIL', z, m, e.message.split('\n')[0]); } }
  await b.close(); process.exit(bad ? 1 : 0); })();
