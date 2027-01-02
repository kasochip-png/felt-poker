// FELT Speedway: watch a live race from the stands, then chase the record holder's ghost lap in time trial.
// Usage: node e2e/kart-watch.js URL?v5=1 OUTDIR   (server: FAIRPLAY_TEST=1, a fresh BANK_FILE so the record is set here)
const { chromium } = require('playwright');
const URL0 = process.argv[2], out = process.argv[3] || '/tmp/felt-kart3'; require('fs').mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  async function player(tag) {
    const p = await (await b.newContext({ viewport: { width: 1100, height: 650 } })).newPage();
    p.on('pageerror', e => { console.log(tag, 'PAGEERROR', e.message); fails++; });
    const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], #czSheet [data-cz="back"], .czx, [data-cz="noticex"]'); if (!x) break; await x.click().catch(() => {}); await sleep(600); } };
    await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 120000 }); await sleep(1500); await closeAll();
    await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
    p.name = tag + Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 4);
    await p.fill('#cName', p.name); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
    await sleep(2500); await closeAll(); await sleep(1200); await closeAll();
    await p.evaluate(() => __felt.pick({ kind: 'kart' })); await sleep(2500);
    return p;
  }
  const A = await player('Ace'), B = await player('Bee');
  // A races 2 laps against 5 Club bots; B watches
  await A.click('[data-a="v:bots"]'); await sleep(300); await A.click('[data-f="laps"][data-v="2"]'); await A.click('[data-f="bots"][data-v="5"]'); await A.click('[data-a="bots"]'); await sleep(1500);
  ok(await A.evaluate(() => FELT_KART.driving), 'A is on the grid'); await A.evaluate(() => { FELT_KART.auto = 1.0; });
  await sleep(6000);
  const w = await B.$('[data-w]'); ok(!!w, 'B sees the race under Live now'); await B.screenshot({ path: out + '/1-live-now.png' });
  if (w) await w.click(); await sleep(2500);
  ok(await B.evaluate(() => KTS.view === 'watch' && FELT_KART.watching), 'B is watching from the stands');
  const kn = await B.evaluate(() => FELT_KART.dots().length); ok(kn === 6, 'B sees all 6 karts (' + kn + ')');
  await sleep(2000); await B.screenshot({ path: out + '/2-watch-tv.png' });
  const f1 = await B.evaluate(() => FELT_KART.watchInfo.name); await B.click('[data-a="wnext"]'); await sleep(400); const f2 = await B.evaluate(() => FELT_KART.watchInfo.name);
  ok(f1 !== f2, 'next driver: ' + f1 + ' -> ' + f2);
  await B.click('[data-a="wcam"]'); await sleep(2500); ok(await B.evaluate(() => FELT_KART.watchInfo.mode === 'chase'), 'chase camera'); await B.screenshot({ path: out + '/3-watch-chase.png' });
  await B.click('[data-a="wcam"]');
  for (let i = 0; i < 150; i++) { await sleep(1000); if (await B.evaluate(() => KTS.view === 'results') && await A.evaluate(() => KTS.view === 'results')) break; }
  ok(await B.evaluate(() => KTS.view === 'results' && KTS.doneWatch && !document.querySelector('[data-a="again"]')), 'B sees the results (no Race again button)');
  await B.screenshot({ path: out + '/4-watch-results.png' });
  // A sets the lap record in time trial; the lap is uploaded as the ghost
  await A.click('[data-a="v:home"]'); await sleep(300); await A.click('[data-a="tt"]'); await sleep(1500); await A.evaluate(() => { FELT_KART.auto = 1.04; });
  for (let i = 0; i < 90; i++) { await sleep(1000); if (await B.evaluate(() => KTS.ghost && KTS.ghost.pts && KTS.ghost.pts.length > 100)) break; }
  const gh = await B.evaluate(() => KTS.ghost && { name: KTS.ghost.name, ms: KTS.ghost.ms, n: KTS.ghost.pts.length / 3 });
  ok(gh && gh.name === A.name, 'record ghost reached B: ' + JSON.stringify(gh));
  await A.evaluate(() => KTUI.esc()); await sleep(1500);
  // B drives a time trial and the ghost kart runs ahead
  await B.click('[data-a="v:home"]').catch(() => {}); await sleep(300); await B.click('[data-a="tt"]'); await sleep(1500); await B.evaluate(() => { FELT_KART.auto = 0.92; });
  let seen = false; for (let i = 0; i < 70; i++) { await sleep(1000); if (await B.evaluate(() => FELT_KART.ghostOn)) { seen = true; break; } }
  ok(seen, 'ghost kart is on track in B\'s time trial'); await sleep(3000);
  await B.evaluate(() => { FELT_KART.camMode(); }); await sleep(1200); await B.screenshot({ path: out + '/5-ghost.png' });
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
