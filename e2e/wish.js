// the wishing well in the demo: node e2e/wish.js URL OUT
const { chromium } = require('playwright'), [, , URL0, OUT = '/tmp'] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await (await b.newContext({ viewport: { width: 900, height: 540 } })).newPage(); let bad = 0; const ok = (v, t) => { if (!v) bad++; console.log((v ? 'ok   ' : 'FAIL ') + t); };
  p.on('pageerror', e => { bad++; console.log('PAGEERROR', e.message, (e.stack || '').split('\n')[1]); });
  await p.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); const R = requestAnimationFrame.bind(window); window.requestAnimationFrame = f => setTimeout(() => R(f), 40); });
  await p.goto(URL0, { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 }); await p.waitForTimeout(1500);
  const bank = () => p.evaluate(() => __felt.player.bank); let b0 = await bank(); ok(await p.evaluate(() => FELT_CASINO.goTo('wish')), 'you can go there'); await p.waitForTimeout(2200); await p.screenshot({ path: OUT + '/wish1.png' });
  let won = 0, n = 0, shot = 0; for (let i = 0; i < 6; i++) { const pick = () => p.evaluate(() => { let u; FELT_CASINO._dbg.scene.traverse(o => { if (!u && o.userData.kind === 'wish') u = o.userData; }); __felt.pick(u); }); await pick(); if (!shot) { shot = 1; await p.waitForTimeout(500); await p.screenshot({ path: OUT + '/wish2.png' }); } await p.waitForTimeout(1900); const b1 = await bank(); if (b1 !== b0) n++; if (b1 > b0) { if (!won) await p.screenshot({ path: OUT + '/wish3.png' }); won++; } ok([-100, 500, 0].includes(b1 - b0), 'wish ' + (i + 1) + ': ' + (b1 - b0)); b0 = b1; }
  ok(n >= 4, n + ' wishes landed, ' + won + ' came true'); console.log(bad ? bad + ' FAILED' : 'all good'); await b.close(); process.exit(bad ? 1 : 0);
})();
