// FELT Speedway: two real players race each other (plus 2 bots). Both screens show the other kart moving.
// Usage: node e2e/kart-friends.js URL?v5=1 OUTDIR
const { chromium } = require('playwright');
const URL0 = process.argv[2], out = process.argv[3] || '/tmp/felt-kart2'; require('fs').mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  async function player(tag) {
    const p = await (await b.newContext({ viewport: { width: 640, height: 400 } })).newPage();
    await p.addInitScript(() => { const R = requestAnimationFrame.bind(window); window.requestAnimationFrame = f => setTimeout(() => R(f), 60); });   // two games on one processor
    p.on('pageerror', e => { console.log(tag, 'PAGEERROR', e.message); fails++; });
    const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], #czSheet [data-cz="back"], .czx, [data-cz="noticex"]'); if (!x) break; await x.click({ timeout: 800 }).catch(() => {}); await sleep(600); } };
    await p.goto(URL0, { waitUntil: "commit" }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 120000 }); await sleep(1500); await closeAll();
    p.name = tag + Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 4);
    await p.evaluate(n => __felt.call('comp.signup', { name: n, pin: '1234', dev: 'devkart' + n + '00001' }).then(r => { __felt.got(r); }), p.name);
    await sleep(2500); await closeAll(); await sleep(1200); await closeAll();
    await p.evaluate(() => __felt.pick({ kind: 'kart' })); await sleep(2500);
    console.log('    ' + tag + ' is in the kart'); return p;
  }
  const A = await player('Ace'), B = await player('Bee');
  await A.click('[data-a="v:friends"]'); await sleep(300);
  await A.click('[data-f="laps"][data-v="1"]'); await A.click('[data-f="fbots"][data-v="2"]'); await sleep(200);
  await A.screenshot({ path: out + '/1-make-race.png' });
  await A.click('[data-a="friends"]'); await sleep(1200);
  ok(await A.evaluate(() => KTS.view === 'lobby'), 'A is on the grid screen');
  await sleep(500); const join = await B.$('[data-j]'); ok(!!join, 'B sees the open race'); if (join) await join.click(); await sleep(1200);
  ok(await B.evaluate(() => KTS.view === 'lobby' && KTS.race.members.length === 2), 'B joined the grid');
  await A.screenshot({ path: out + '/2-grid-lobby.png' });
  await A.click('[data-a="start"]'); await sleep(1500);
  ok(await A.evaluate(() => FELT_KART.driving) && await B.evaluate(() => FELT_KART.driving), 'both are on the grid');
  await A.evaluate(() => { FELT_KART.auto = 0.95; }); await B.evaluate(() => { FELT_KART.auto = 0.9; });
  await sleep(9000);
  const seen = await B.evaluate(() => { const d = FELT_KART.dots(); return d.length; }); ok(seen === 4, 'B sees 4 karts on the map (' + seen + ')');
  await B.evaluate(() => { FELT_KART.camMode(); }); await sleep(1500); await B.screenshot({ path: out + '/3-B-view.png' }); await B.evaluate(() => { FELT_KART.camMode(); FELT_KART.camMode(); });
  await A.screenshot({ path: out + '/4-A-view.png' });
  for (let i = 0; i < 120; i++) { await sleep(1000); if (await A.evaluate(() => KTS.view === 'results') && await B.evaluate(() => KTS.view === 'results')) break; }
  const res = await A.evaluate(() => KTS.done && KTS.done.results.map(x => (x.place || 'DNF') + ' ' + x.name + ' ' + FELT_KARTS.fmtTime(x.fin)));
  console.log('    ' + (res || []).join(' | '));
  ok(res && res.filter(r => !/DNF/.test(r)).length === 4, 'all four karts finished');
  await B.screenshot({ path: out + '/5-results.png' });
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
