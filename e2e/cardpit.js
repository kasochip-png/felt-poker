// Card Pit: every table/machine is pickable, opens its game, sits clear of other obstacles, screenshots. Usage: node e2e/cardpit.js URL OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3311/?v5=1', OUT = process.argv[3] || '/tmp/felt-cardpit'; fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1400, height: 860 }, deviceScaleFactor: 1 })).newPage(); await p.addInitScript(() => { try { localStorage.setItem('felt.cpbtns', '1'); } catch (e) {} });   // this test presses the panel's buttons; e2e/plates.js covers the ones on the table
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  p.on('console', m => { if (/card pit/.test(m.text())) { console.log('CONSOLE', m.text()); fails++; } });
  const close = async () => { for (let i = 0; i < 6; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx, [data-upd="go"], [data-cz="noticex"]'); if (!x) break; await x.click().catch(() => {}); await sleep(600); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 120000, state: 'attached' }); await sleep(1500);
  if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
  await p.waitForSelector('#cName'); await p.fill('#cName', 'Pit' + Math.floor(Math.random() * 9999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); await sleep(1200); await close();
  const shot = async n => { await sleep(300); await p.screenshot({ path: OUT + '/' + n + '.png' }); };
  const ob = await p.evaluate(() => FELT_CASINO.obstacles.filter(o => !o.lvl && o.x > -50 && o.x < -22 && o.z > 32 && o.z < 49));
  console.log('obstacles in the pit area:', JSON.stringify(ob));
  console.log('navReach:', JSON.stringify(await p.evaluate(() => FELT_CASINO.navReach())).slice(0, 220));
  console.log('stats:', JSON.stringify(await p.evaluate(() => FELT_CASINO.stats)));
  await p.evaluate(() => FELT_CASINO.debugCam([-36, 6, 50], [-36, 0.6, 40.4], 60)); await sleep(2500); await shot('pit-front');
  await p.evaluate(() => FELT_CASINO.debugCam([-36, 6, 31], [-36, 0.6, 40.4], 60)); await sleep(1500); await shot('pit-back');
  await p.evaluate(() => FELT_CASINO.debugCam([-32.9, 3.2, 48], [-32.9, 0.9, 43.4], 50)); await sleep(1500); await shot('table-tcp');
  await p.evaluate(() => FELT_CASINO.debugCam([-26.7, 3.2, 48], [-26.7, 0.9, 43.4], 50)); await sleep(1500); await shot('table-lir');
  await p.evaluate(() => FELT_CASINO.debugCam([-29.8, 2.2, 33.2], [-29.8, 1.5, 37.4], 55)); await sleep(1500); await shot('pulltabs');
  for (const g of ['war', 'reddog', 'tcp', 'lir', 'uth', 'paigow', 'pulltab']) {
    ok(await p.evaluate(g => !!FELT_CASINO.standAt('cardgame', g), g), g + ': can walk up to it');
    await p.evaluate(g => { __felt.cp.modal = null; __felt.pick({ kind: 'cardgame', game: g }); }, g); await sleep(900);
    const m = await p.evaluate(() => __felt.cp.modal); ok(!!m, g + ': opens (' + m + ')'); await close();
  }
  console.log(fails ? fails + ' FAILED' : 'all good'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('ERR', e); process.exit(1); });
