// Roulette at the real 3D table: opening it docks the camera at the wheel, the panel docks right with the odds bar,
// and a spin lands the 3D ball in the pocket the server picked.
// Usage: node e2e/roulette3d.js URL?v5=1 OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3391/?v5=1'; const out = process.argv[3] || '/tmp/felt-rl'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
(async () => {
  const b = await chromium.launch({ args: GL });
  const p = await (await b.newContext({ viewport: { width: 1400, height: 800 } })).newPage();
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(700); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 90000, state: 'attached' }); await sleep(1500); await closeAll();
  await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
  await p.fill('#cName', 'Wheel' + Math.floor(Math.random() * 999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await sleep(2500); await closeAll(); await sleep(1500); await closeAll();
  ok(await p.evaluate(() => FELT_CASINO.rlReady), 'the 3D wheel is built');
  await p.screenshot({ path: out + '/0-floor.png' });
  await p.evaluate(() => { __felt.pick(FELT_CASINO.rlUd); });
  await sleep(2200);
  ok(await p.$('#cmodal .rldock') != null, 'panel docks beside the 3D wheel');
  ok(await p.$('#cmodal .rlwheel') == null, 'flat 2D wheel is hidden');
  ok(await p.$('#cmodal .oddsbar') != null, 'odds and payout bar shows');
  await p.screenshot({ path: out + '/1-docked.png' });
  await p.click('[data-rl="red"]'); await p.click('[data-rl="n:17"]'); await sleep(200);
  const t0 = Date.now(); await p.click('[data-c="rlspin"]');
  await sleep(2200); await p.screenshot({ path: out + '/2-rolling.png' });
  await sleep(2600); await p.screenshot({ path: out + '/3-dropping.png' });
  await p.waitForFunction(() => document.querySelector('#cmodal .rlnum') && /\d/.test(document.querySelector('#cmodal .rlnum').textContent), null, { timeout: 20000 });
  console.log('spin took', Date.now() - t0, 'ms');
  const n = await p.evaluate(() => +document.querySelector('#cmodal .rlnum').textContent);
  const at = await p.evaluate(() => FELT_CASINO.rlBall());
  ok(at === n, 'ball rests in pocket ' + at + ', result ' + n);
  await p.screenshot({ path: out + '/4-landed.png' });
  await p.click('#cmodal [data-c="close"]'); await sleep(1500);
  ok(await p.$('#cmodal .modal') == null, 'leaving closes the table');
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
