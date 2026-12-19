// FELT Speedway in the browser: the doors on the floor, the track, a bot race driven by the test autopilot, results.
// Usage: node e2e/kart-ui.js URL?v5=1 OUTDIR   (server: FAIRPLAY_TEST=1, any bank)
const { chromium } = require('playwright');
const URL0 = process.argv[2], out = process.argv[3] || '/tmp/felt-kart'; require('fs').mkdirSync(out, { recursive: true });
const FAST = +process.env.KART_AUTO || 0.97;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1408, height: 759 } })).newPage();
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  p.on('console', m => { if (m.type() === 'error' && !/favicon|404|Failed to load/.test(m.text())) console.log('console:', m.text().slice(0, 200)); });
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], #czSheet [data-cz="back"], .czx, [data-cz="noticex"]'); if (!x) break; await x.click().catch(() => {}); await sleep(700); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 120000 }); await sleep(1500); await closeAll();
  await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
  await p.fill('#cName', 'Kart' + Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 5)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await sleep(2500); await closeAll(); await sleep(1500); await closeAll();
  // the doors on the casino floor
  ok(await p.evaluate(() => !!FELT_CASINO.screenOf('kart')), 'Speedway doors are on the floor');
  await p.evaluate(() => FELT_CASINO.debugCam([-36, 4.2, 37], [-46.4, 2.2, 33], 60)); await sleep(700); await p.screenshot({ path: out + '/1-doors.png' });
  // walk through them (the same thing a click does)
  await p.evaluate(() => __felt.pick({ kind: 'kart', label: 'FELT Speedway' })); await sleep(2600);
  ok(await p.evaluate(() => FELT_KART.on), 'the Speedway scene is showing');
  ok(!!(await p.$('#ktUI .big')), 'Speedway menu is open');
  await sleep(1500); await p.screenshot({ path: out + '/2-paddock.png' });
  const st0 = await p.evaluate(() => FELT_KART.stats); console.log('    draw calls', st0 && st0.calls, 'tris', st0 && st0.tris);
  // race the bots: Club, 1 lap, 5 bots
  await p.click('[data-a="v:bots"]'); await sleep(300); await p.click('[data-f="laps"][data-v="1"]'); await p.click('[data-f="bots"][data-v="5"]'); await sleep(200);
  await p.screenshot({ path: out + '/3-bots-menu.png' });
  await p.click('[data-a="bots"]'); await sleep(1500);
  ok(await p.evaluate(() => FELT_KART.driving), 'on the grid');
  await p.screenshot({ path: out + '/4-grid-lights.png' });
  await p.evaluate(f => { FELT_KART.auto = f; }, FAST);
  await sleep(4500); await p.screenshot({ path: out + '/5-green.png' });
  let H = null, shots = 0, maxLat = 0; const t0 = Date.now();
  while (Date.now() - t0 < 120000) {
    await sleep(500); H = await p.evaluate(() => FELT_KART.hud); if (!H) break; maxLat = Math.max(maxLat, Math.abs(H.lat));
    if (shots < 4 && Date.now() - t0 > 7000 + shots * 5000) { await p.screenshot({ path: out + '/6-race-' + shots + '.png' }); shots++; }
    if (H.done) break;
  }
  ok(maxLat < 7.5, 'autopilot stayed on the tarmac (max offset ' + maxLat.toFixed(1) + ' m)');
  for (let i = 0; i < 80 && !(await p.$('#ktUI table')); i++) await sleep(500);
  ok(!!(await p.$('#ktUI table')), 'results card shows');
  const res = await p.evaluate(() => KTS.done && KTS.done.results.map(x => (x.place || 'DNF') + ' ' + x.name + ' ' + FELT_KARTS.fmtTime(x.fin) + (x.prize ? ' +' + x.prize : '')));
  console.log('    ' + (res || []).join(' | '));
  const mine = await p.evaluate(() => { const me = __felt.player.id; const r = KTS.done && KTS.done.results.find(x => x.pid === me); return r; });
  ok(mine && mine.fin > 0, 'I finished: P' + (mine && mine.place) + ' in ' + (mine && mine.fin) + ' ms');
  await p.screenshot({ path: out + '/7-results.png' });
  // time trial: one lap, then back to the casino
  await p.click('[data-a="v:home"]'); await sleep(300); await p.click('[data-a="tt"]'); await sleep(1500);
  await p.evaluate(f => { FELT_KART.auto = f; }, FAST);
  const t1 = Date.now(); let lapped = false; while (Date.now() - t1 < 60000) { await sleep(500); const h = await p.evaluate(() => FELT_KART.hud); if (h && h.last > 0) { lapped = true; break; } }
  ok(lapped, 'time trial lap counted');
  await sleep(600); await p.screenshot({ path: out + '/8-time-trial.png' });
  const top = await p.evaluate(() => __felt.call('kart.hello').then(r => r.top)); ok(top && top.length > 0, 'lap record board: ' + (top || []).map(x => x.name + ' ' + x.ms).join(', '));
  await p.keyboard.press('Escape'); await sleep(800); await p.click('[data-a="exit"]').catch(() => {}); await sleep(1800);
  ok(await p.evaluate(() => !FELT_KART.on && !!FELT_CASINO.pos), 'back in the casino');
  await p.screenshot({ path: out + '/9-back.png' });
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
