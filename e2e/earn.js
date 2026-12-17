// 5.17: Earn chips sheet, horse racing button, Go to entries. node e2e/earn.js URL OUTDIR
const { chromium } = require('playwright'); const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3000/?v5=1', out = process.argv[3] || '/tmp/earn'; fs.mkdirSync(out, { recursive: true });
const W = +process.argv[4] || 1400, H = +process.argv[5] || 800;
const sleep = ms => new Promise(r => setTimeout(r, ms)); let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: W, height: H } })).newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message));
  const shot = n => p.screenshot({ path: out + '/' + n + '.png' });
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(700); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 120000, state: 'attached' }); await sleep(1500); await closeAll();
  await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
  await p.fill('#cName', 'Earn' + Math.floor(Math.random() * 99999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await sleep(2500); await closeAll(); await sleep(1200); await closeAll();
  ok(await p.isVisible('#czTop [data-cz="earn"]'), 'Earn chips button in the top bar');
  ok(await p.evaluate(() => document.getElementById('czRace').classList.contains('on')), 'Bet on horse racing button shows on the floor');
  await shot('0-floor');
  await p.click('#czTop [data-cz="earn"]'); await sleep(800);
  const rows = await p.$$eval('#czSheet .lx-row b', l => l.map(x => x.textContent));
  ok(rows.length >= 8 && rows.includes('Daily challenges') && rows.includes('Horse racing') && rows.includes('Golden chips'), 'earn sheet rows: ' + rows.join(' | '));
  await shot('1-earn');
  await p.click('#czSheet [data-cz="wheel"]'); await sleep(800);
  ok(await p.evaluate(() => __felt.cz.sheet === 'wheel'), 'wheel row opens the Grand Wheel');
  await p.click('#czTop [data-cz="earn"]'); await sleep(600);
  await p.click('#czSheet [data-cz="race"]'); await sleep(1500);
  ok(await p.evaluate(() => __felt.cp.modal === 'ng' && NG.game === 'race' && !__felt.cz.sheet), 'horse racing row opens the race screen');
  await shot('2-race-from-earn');
  await p.evaluate(() => document.querySelector('#cmodal [data-c="close"]').click()); await sleep(1200);
  await p.click('#czTop [data-cz="menu"]'); await sleep(600); await p.click('#czSheet [data-cz="race"]'); await sleep(1500);
  ok(await p.evaluate(() => __felt.cp.modal === 'ng' && NG.game === 'race'), 'Bet on horse racing in the menu opens the race screen');
  await p.evaluate(() => document.querySelector('#cmodal [data-c="close"]').click()); await sleep(1200);
  await p.click('#czMap'); await sleep(500);
  const go = await p.$$eval('#czGoMenu button', l => l.map(x => x.textContent));
  ok(['Horse racing', 'Arcade games', 'Axe throwing', 'Archery'].every(k => go.includes(k)), 'Go to list: ' + go.join(', '));
  await shot('3-goto');
  for (const [k, x, z] of [['race', 13.7, 29], ['arcade', 33.35, 22.5]]) {
    await p.evaluate(k => { const m = document.getElementById('czGoMenu'); if (!m.classList.contains('on')) document.getElementById('czMap').click(); document.querySelector('#czGoMenu [data-k="' + k + '"]').click(); }, k); await sleep(1200);
    const pos = await p.evaluate(() => FELT_CASINO.pos); const d = Math.hypot(pos.x - x, pos.z - z);
    ok(d < 4, 'Go to ' + k + ' lands nearby (' + d.toFixed(1) + 'm)'); await shot('4-goto-' + k);
  }
  // not enough chips: the error links to the earn sheet
  await p.evaluate(() => { __felt.cp.err = 'Not enough chips in your bank.'; __felt.cz.sheet = 'wheel'; __felt.render(); }); await sleep(500);
  ok(await p.isVisible('#czSheet .err [data-cz="earn"]'), 'not-enough-chips error links to Earn free chips');
  await p.click('#czSheet .err [data-cz="earn"]'); await sleep(600);
  ok(await p.evaluate(() => __felt.cz.sheet === 'earn'), 'link opens the earn sheet');
  await p.evaluate(() => { __felt.cz.sheet = 'menu'; __felt.cp.err = ''; __felt.render(); }); await sleep(500);
  ok(await p.isVisible('#czSheet [data-cz="earn"]') && await p.isVisible('#czSheet [data-cz="race"]'), 'menu has Earn free chips and Bet on horse racing');
  await shot('5-menu');
  ok(!errs.length, 'no page errors ' + errs.join(' / '));
  console.log(fails ? fails + ' FAILED' : 'all good'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('ERR', e.message); process.exit(1); });
