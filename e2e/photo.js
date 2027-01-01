// photo mode: node e2e/photo.js URL OUT
const { chromium } = require('playwright'), [, , URL0, OUT = '/tmp'] = process.argv;
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await (await b.newContext({ viewport: { width: +(process.env.VW || 900), height: +(process.env.VH || 540) } })).newPage(); let bad = 0; const ok = (v, t) => { if (!v) bad++; console.log((v ? 'ok   ' : 'FAIL ') + t); };
  p.on('pageerror', e => { bad++; console.log('PAGEERROR', e.message, (e.stack || '').split('\n')[1]); });
  await p.addInitScript(() => { Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }); const R = requestAnimationFrame.bind(window); window.requestAnimationFrame = f => setTimeout(() => R(f), 40); });
  await p.goto(URL0, { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 }); await p.waitForTimeout(1500);
  const word = t => p.evaluate(t => { const e = [...document.querySelectorAll('button')].find(e => e.getClientRects().length && new RegExp(t, 'i').test(e.textContent)); if (e) e.click(); return !!e; }, t), hit = q => p.evaluate(q => { const e = document.querySelector(q); if (e) e.click(); return !!e; }, q);
  await p.evaluate(() => FELT_CASINO.goTo('level1')); await p.waitForTimeout(1200); ok(await word('^\\s*menu'), 'menu opens'); await p.waitForTimeout(600); ok(await hit('[data-pho="open"]'), 'photo mode is in the menu'); await p.waitForTimeout(2800);
  ok(await p.evaluate(() => document.documentElement.classList.contains('phm') && getComputedStyle(document.querySelector('#czTop') || document.body.children[0]).visibility === 'hidden'), 'the screen is clear'); await p.screenshot({ path: OUT + '/ph1.png' });
  await hit('[data-pho="pose"]'); await p.waitForTimeout(1200); await hit('[data-pho="snap"]'); await p.waitForTimeout(1500); ok(await p.evaluate(() => { const i = document.querySelector('#phm img'); return i && i.naturalWidth > 300; }), 'the picture is there'); await p.screenshot({ path: OUT + '/ph2.png' });
  const d = p.waitForEvent('download', { timeout: 6000 }).catch(() => null); await hit('[data-pho="save"]'); ok(await d, 'it saves'); await hit('[data-pho="x"]'); await p.waitForTimeout(900); ok(await p.evaluate(() => !document.querySelector('#phm') && !document.documentElement.classList.contains('phm')), 'back in the casino');
  console.log(bad ? bad + ' FAILED' : 'all good'); await b.close(); process.exit(bad ? 1 : 0);
})();
