// Craps with 3D chips: the camera leans over the real layout, you drag chips onto Pass Line / Field, roll, chips resolve.
// Usage: node e2e/crchips3d.js URL?v5=1 OUTDIR   (server with NEW_BANK=10000)
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2]; const out = process.argv[3] || '/tmp/felt-cr3d'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
(async () => {
  const b = await chromium.launch({ args: GL });
  const p = await (await b.newContext({ viewport: { width: +(process.env.VW || 1408), height: +(process.env.VH || 759) } })).newPage();
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], #czSheet [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(700); } };
  await p.addInitScript(() => { try { localStorage.setItem('felt.cpbtns', '1'); } catch (e) {} }); await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 }); await sleep(1500); await closeAll();
  await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
  await p.fill('#cName', 'Dice' + Math.floor(Math.random() * 999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await sleep(2500); await closeAll(); await sleep(1500); await closeAll();
  await p.evaluate(() => __felt.pick({ kind: 'table', game: 'craps' })); await sleep(2600);
  ok(await p.$('#cmodal .rl3d') != null, 'slim panel, the table is the board');
  ok(await p.evaluate(() => FELT_CASINO.chips.on && FELT_CASINO.chips.game === 'craps'), '3D chips are on');
  await p.screenshot({ path: out + '/1-rail.png' });
  const drag = async (v, key) => {
    const s = await p.evaluate(v => FELT_CASINO.chips.stackScreen(v), v), c = await p.evaluate(k => FELT_CASINO.chips.screenOf(k), key);
    if (!s || !c) return false;
    await p.mouse.move(s.x, s.y); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(s.x + (c.x - s.x) * i / 12, s.y + (c.y - s.y) * i / 12); await sleep(25); }
    await p.mouse.up(); await sleep(600); return true;
  };
  ok(await drag(100, 'pass'), 'dragged 100 to the Pass Line');
  ok(await drag(25, 'field'), 'dragged 25 to the Field');
  const txt = await p.textContent('#cmodal .rl3bet'); ok(/New bets\s*125/.test(txt), 'bets read 125: ' + txt);
  await p.screenshot({ path: out + '/2-bets.png' });
  for (let r = 0; r < 3; r++) {
    const btn = await p.$('[data-c="crroll"]:not([disabled])'); if (!btn) break;
    await btn.click(); await sleep(1600); await p.screenshot({ path: out + '/3-roll' + r + '.png' });
    await p.waitForFunction(() => !document.querySelector('[data-c="crroll"]') || !/…/.test(document.body.textContent) , null, { timeout: 15000 }).catch(() => {});
    await sleep(1800); console.log('roll', r, await p.evaluate(() => document.querySelector('#cmodal .crinfo') && document.querySelector('#cmodal .crinfo').textContent), JSON.stringify(await p.evaluate(() => FELT_CASINO.chips.info)));
  }
  await p.screenshot({ path: out + '/4-after.png' });
  await p.click('#cmodal [data-c="close"]'); await sleep(1500);
  ok(!(await p.evaluate(() => FELT_CASINO.chips.on)), 'leaving takes the chips away');
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
