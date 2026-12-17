// Hold'em cards in 3D: dealt onto the felt, board flips up, Hide cards turns yours face down.
// Usage: node e2e/pkcards3d.js URL?v5=1 OUTDIR   (server NEW_BANK=10000)
const { chromium } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL0 = process.argv[2], OUT = process.argv[3] || '/tmp/pk3d'; require('fs').mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: +(process.env.VW || 1408), height: +(process.env.VH || 759) } })).newPage();
  p.on('pageerror', e => { fails++; console.log('PAGEERROR', e.message); });
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 });
  const close = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(500); } };
  await close(); await sleep(1000);
  if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
  await p.waitForSelector('#cName'); await p.fill('#cName', 'pk' + Math.floor(Math.random() * 99999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); await sleep(800);
  await p.evaluate(() => __felt.pick({ kind: 'table', game: 'poker' })); await p.waitForSelector('[data-cz="play"]'); await sleep(1500); await p.click('[data-cz="play"]');
  await p.waitForFunction(() => /#room-/.test(location.hash) && __felt.L.room, null, { timeout: 20000 });
  const meIdx = () => p.evaluate(() => __felt.L.room.seats.findIndex(s => s && s.id === __felt.me));
  const cnt = () => p.evaluate(() => FELT_CASINO.pkCardsN);
  await p.waitForFunction(() => __felt.L.room.phase === 'hand', null, { timeout: 60000 }); await sleep(2500);
  ok(await cnt() >= 4, '3D hole cards dealt: ' + await cnt());
  ok(await p.evaluate(() => document.documentElement.classList.contains('cards3d')), 'flat cards step aside');
  await p.screenshot({ path: OUT + '/1-dealt.png' });
  // play along (check/call) until the flop is out
  for (let t = 0; t < 60; t++) {
    const st = await p.evaluate(() => { const R = __felt.L.room; return { n: (R.community || []).length, ph: R.phase }; });
    if (st.n >= 3 && st.ph === 'hand') break;
    const f = await p.$('[data-a="check"], [data-a="call"]'); if (f) await f.click().catch(() => {}); await sleep(1000);
  }
  await sleep(1500); const n2 = await cnt(); ok(n2 >= 5, 'board cards on the felt: ' + n2);
  await p.screenshot({ path: OUT + '/2-flop.png' });
  await p.click('[data-a="peek"]').catch(() => {}); await sleep(900); await p.screenshot({ path: OUT + '/3-hidden.png' });
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
