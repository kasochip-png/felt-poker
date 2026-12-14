// Climb both grand staircases like a player (straight and at an angle), walk into the gallery, then back down.
// Usage: node e2e/stairs.js URL   (URL with ?v5=1 before the reset date)
const { chromium } = require('playwright');
const URL0 = process.argv[2]; const sleep = ms => new Promise(r => setTimeout(r, ms));
const GL = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'];
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: GL });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 760 } })).newPage();
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const pos = () => p.evaluate(() => FELT_CASINO.pos);
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(700); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 90000, state: 'attached' }); await sleep(1500); await closeAll();
  if (!(await p.$('#cName'))) { await p.evaluate(() => { const s = document.querySelector('[data-cz="signin"]'); s && s.click(); }); await sleep(500); }
  await p.fill('#cName', 'Stair' + Math.floor(Math.random() * 999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await sleep(2500); await closeAll(); await sleep(1500); await closeAll();
  // speed up: run W until condition or timeout
  const walkUntil = async (yaw, cond, ms) => { await p.evaluate(y => { FELT_CASINO.yaw = y; }, yaw); await p.keyboard.down('w'); const t0 = Date.now(); let q; while (Date.now() - t0 < ms) { await sleep(300); q = await pos(); if (cond(q)) break; } await p.keyboard.up('w'); await sleep(200); return await pos(); };
  for (const side of [-1, 1]) for (const skew of [0, 0.25, -0.25]) {
    await p.evaluate(s => FELT_CASINO.teleport(s * 14, -32), side); await sleep(300);
    const up = side < 0 ? Math.PI / 2 : -Math.PI / 2;
    let q = await walkUntil(up + skew, q => q.y >= 5.99 && Math.abs(q.x) > 28.6, 25000);
    ok(q.y >= 5.99, `side ${side} skew ${skew}: holding W up the stairs reaches the upper floor (${q.x},${q.y},${q.z})`);
    q = await walkUntil(0, q => q.z < -36, 8000);
    ok(q.y >= 5.99 && q.z < -35, `side ${side} skew ${skew}: then turning toward the back walks into the gallery (${q.x},${q.y},${q.z})`);
    // back down: toward the landing then down the flight
    q = await walkUntil(Math.PI, q => q.z > -32, 6000);
    q = await walkUntil(-up, q => q.y < 0.01 && Math.abs(q.x) < 16.5, 25000);
    ok(q.y < 0.01, `side ${side} skew ${skew}: walking back down reaches the main floor (${q.x},${q.y},${q.z})`);
  }
  // nav path across floors goes through the landing
  const path = await p.evaluate(() => FELT_CASINO.pathDebug('axe') || FELT_CASINO.pathDebug('range'));
  console.log('path to axe:', JSON.stringify(path));
  console.log('navReach:', JSON.stringify(await p.evaluate(() => FELT_CASINO.navReach())).slice(0, 400));
  await p.evaluate(() => { FELT_CASINO.teleport(-26, -32, 5.2); }); await sleep(400);
  console.log(fails ? fails + ' FAILED' : 'all ok'); await b.close(); process.exit(fails ? 1 : 0);
})();
