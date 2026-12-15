// Gifts: locked countdown before the start, then the full opening show after it.
// Usage: node e2e/gifts.js URL OUTDIR locked|open
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2], out = process.argv[3] || '/tmp/felt-gifts', mode = process.argv[4] || 'open'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0, n = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
(async () => {
  const b = await chromium.launch({ args: GL });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 760 } })).newPage();
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const shot = async name => { await p.screenshot({ path: out + '/' + String(++n).padStart(2, '0') + '-' + name + '.png' }); };
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('#cmodal [data-c="close"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(600); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 60000, state: 'attached' }); await sleep(800); await closeAll();
  await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
  await p.fill('#cName', 'Gifty' + Math.floor(Math.random() * 999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await sleep(2500); await closeAll(); await sleep(800);
  await p.evaluate(() => FELT_CASINO.standAt('gifts')); await sleep(1200);
  console.log('near', await p.evaluate(() => JSON.stringify([FELT_CASINO.pos, document.querySelector('#czNear') && document.querySelector('#czNear').textContent]))); await p.keyboard.press('e'); await sleep(3500); await shot('after-e');
  ok(!!(await p.$('.gifts')), 'gifts open from the tree'); 
  if (mode === 'locked') {
    const t1 = await p.textContent('#gCount').catch(() => ''); await sleep(1500); const t2 = await p.textContent('#gCount').catch(() => '');
    ok(t1 && t1 !== t2, 'countdown ticks (' + t1 + ' → ' + t2 + ')');
    ok((await p.$$('.gbox.locked .glock')).length === 9, 'all nine show a lock'); await shot('locked');
  } else {
    await p.waitForSelector('.gbox.can', { timeout: 8000 }).catch(() => {});
    await p.click('.gbox.can', { force: true }); await sleep(300); await shot('drop');
    await p.waitForSelector('.gfx.s-hard', { timeout: 6000 }).catch(() => {}); await shot('shake');
    ok(!!(await p.$('.gfx.s-hard')), 'present shakes harder before opening');
    await p.waitForSelector('.gfx.s-burst', { timeout: 6000 }).catch(() => {}); await sleep(150); await shot('burst');
    ok(!!(await p.$('.gfx[class*="r-"]')), 'glow takes the prize rarity color');
    await p.waitForSelector('.gfx.s-done', { timeout: 8000 }).catch(() => {}); await sleep(400); await shot('reveal');
    ok(!!(await p.$('.gfx.s-done .gfx-name')), 'prize card with name: ' + (await p.textContent('.gfx-name').catch(() => '')));
    await p.click('[data-gfx="done"]'); await sleep(800);
    ok(!(await p.$('#gfx')) && (await p.$$('.gbox.opened')).length === 1, 'back to the tree with one present opened'); await shot('after');
  }
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
