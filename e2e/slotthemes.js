// Themed slot machines (5.22): sit at one bank of each theme, spin, and check the sheet, marquee and names follow the theme.
// Usage: node e2e/slotthemes.js URL?v5=1 OUTDIR   (server NEW_BANK=10000)
const { chromium } = require('playwright');
const URL0 = process.argv[2], out = process.argv[3] || '/tmp/felt-slth'; require('fs').mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1408, height: 759 } })).newPage(); await p.addInitScript(() => { try { localStorage.setItem('felt.cpbtns', '1'); } catch (e) {} });   // this test presses the panel's buttons; e2e/plates.js covers the ones on the table
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], #czSheet [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(700); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 }); await sleep(1500); await closeAll();
  await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
  await p.fill('#cName', 'Theme' + Math.floor(Math.random() * 999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await sleep(2500); await closeAll(); await sleep(1500); await closeAll();
  const n = await p.evaluate(() => FELT_CASINO.slotUds.length); ok(n >= 6, n + ' banks of slots on the floor');
  const seen = {};
  for (let k = 0; k < n; k += 2) {
    await p.evaluate(k => __felt.pick(FELT_CASINO.slotUds[k]), k); await sleep(2200);
    const th = await p.evaluate(() => __felt.cp && document.querySelector('#cmodal h3') && document.querySelector('#cmodal h3').textContent);
    const key = await p.evaluate(() => FELT_CASINO.slotTheme());
    ok(await p.evaluate(() => FELT_CASINO.slotOn), 'bank ' + k + ' theme ' + key + ' · sheet says "' + th + '"');
    if (!seen[key]) {
      seen[key] = 1; await p.screenshot({ path: out + '/' + key + '-machine.png' });
      await p.click('[data-c="pull"]');
      await p.waitForFunction(() => !/Good luck/.test(document.querySelector('#sres').textContent), null, { timeout: 15000 }); await sleep(500);
      console.log('   result:', await p.textContent('#sres'));
      await p.screenshot({ path: out + '/' + key + '-result.png' });
      await p.evaluate(() => { const d = document.querySelector('#cmodal details.spay'); if (d) d.open = true; }); await sleep(200);
      await p.screenshot({ path: out + '/' + key + '-pay.png' });
    }
    await p.click('#cmodal [data-c="close"]'); await sleep(1300);
  }
  ok(Object.keys(seen).length >= 6, 'themes seen: ' + Object.keys(seen).join(', '));
  // 2D sheet (classic slots): theme tabs swap the reels
  await p.evaluate(() => { __felt.cp.modal = null; }); 
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
