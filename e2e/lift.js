// High Limit express lift: walk on at the Table Games room, ride up, step off onto the balcony, ride back down.
// Usage: node e2e/lift.js URL OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3391/?v5=1'; const out = process.argv[3] || '/tmp/felt-lift'; fs.mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 760 } })).newPage();
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(700); } };
  const pos = () => p.evaluate(() => FELT_CASINO.pos);
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 90000, state: 'attached' }); await closeAll();
  await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
  await p.fill('#cName', 'Lifter' + Math.floor(Math.random() * 999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await sleep(2500); await closeAll(); await sleep(1500); await closeAll();
  const walkTo = async (x, z, ms) => p.evaluate(([x, z, ms]) => new Promise(res => { const C = FELT_CASINO, t0 = performance.now(); dispatchEvent(new KeyboardEvent('keydown', { key: 'w' }));
    const f = () => { const q = C.pos; C.yaw = Math.atan2(-(x - q.x), -(z - q.z)); if (Math.hypot(q.x - x, q.z - z) < 0.3 || performance.now() - t0 > ms) { dispatchEvent(new KeyboardEvent('keyup', { key: 'w' })); return res(C.pos); } requestAnimationFrame(f); }; requestAnimationFrame(f); }), [x, z, ms]);
  await p.evaluate(() => FELT_CASINO.teleport(-35.5, -3.2, 0)); await sleep(500);
  let q = await walkTo(-35.5, 0.45, 4000); ok(q.y > 0.05 && q.y < 0.5, 'stepped onto the lift at the bottom (y ' + q.y + ')');
  for (let i = 0; i < 30 && (await pos()).y < 5.9; i++) await sleep(500); await sleep(800); q = await pos(); ok(q.y > 5.9, 'it carried me up to the High Limit balcony (y ' + q.y + ')');
  await p.screenshot({ path: out + '/top.png' });
  q = await walkTo(-35.5, -4, 3000); await sleep(600); q = await pos(); ok(q.y > 5.9 && q.z < -2, 'stepped off onto the balcony (y ' + q.y + ', z ' + q.z + ')');
  await sleep(9000);   // empty lift goes back down
  console.log('lift after wait', JSON.stringify(await p.evaluate(() => FELT_CASINO.lift)), JSON.stringify(await pos()));
  q = await walkTo(-35.5, 0.45, 4000); for (let i = 0; i < 40 && (await pos()).y > 0.5; i++) await sleep(500); await sleep(800); q = await pos(); console.log('lift', JSON.stringify(await p.evaluate(() => FELT_CASINO.lift))); ok(q.y < 0.5, 'called it from upstairs and rode back down (y ' + q.y + ')');
  q = await walkTo(-35.5, -4, 3000); await sleep(500); q = await pos(); ok(q.y < 0.05, 'walked off on the casino floor (y ' + q.y + ')');
  await p.evaluate(() => FELT_CASINO.debugCam([-31, 2.2, -7], [-35.5, 2, 0.5], 60)); await sleep(1500); await p.screenshot({ path: out + '/bottom.png' });
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
