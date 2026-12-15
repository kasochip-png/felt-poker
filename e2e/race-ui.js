// Horse racing: race book in 3D, bet on two horses, watch the shared race, check the payout. Usage: node e2e/race-ui.js URL OUTDIR (takes ~70 s)
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3311/?v5=1', OUT = process.argv[3] || '/tmp/felt-race'; fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1400, height: 860 }, deviceScaleFactor: 1 })).newPage();
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const close = async () => { for (let i = 0; i < 5; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx, [data-upd="go"], [data-cz="noticex"]'); if (!x) break; await x.click().catch(() => {}); await sleep(600); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 90000, state: 'attached' }); await sleep(1500);
  if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
  await p.waitForSelector('#cName'); await p.fill('#cName', 'Racer' + Math.floor(Math.random() * 9999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); await sleep(1200); await close();
  const shot = async n => { await sleep(250); await p.screenshot({ path: OUT + '/' + n + '.png' }); };
  const ob = await p.evaluate(() => FELT_CASINO.obstacles);
  console.log('obstacles near race book:', JSON.stringify(ob.filter(o => !o.lvl && o.x > 9 && o.x < 19 && o.z > 25 && o.z < 34)));
  console.log('navReach:', JSON.stringify(await p.evaluate(() => FELT_CASINO.navReach())).slice(0, 200));
  ok(await p.evaluate(() => !!FELT_CASINO.standAt('ng', 'race')), 'can walk up to a betting terminal');
  await p.evaluate(() => { __felt.cp.modal = null; __felt.pick({ kind: 'ng', game: 'race' }); }); await sleep(1200);
  let st = await p.evaluate(() => NG.rc.st && { phase: NG.rc.st.phase, id: NG.rc.st.id });
  ok(st, 'race screen opens with state ' + JSON.stringify(st));
  // wait for a fresh betting window with at least 12 s left
  for (let i = 0; i < 120; i++) { const ok2 = await p.evaluate(() => { const s = NG.rc.st; return s && s.phase === 'bet' && s.betMs - (Date.now() + NG.rc.off - s.t0) > 12000; }); if (ok2) break; await sleep(500); }
  const b0 = await p.evaluate(() => __felt.player.bank);
  await p.click('[data-ngchip="100"]'); await p.click('[data-ngrh="0"]'); await sleep(700); await p.click('[data-ngrh="3"]'); await sleep(700); await p.click('[data-ngrh="3"]'); await sleep(700);
  const mine = await p.evaluate(() => NG.rc.mine); ok(mine && mine[0] === 100 && mine[3] === 200, 'bets placed ' + JSON.stringify(mine));
  ok(await p.evaluate(() => __felt.player.bank) === b0 - 300, 'bank took the 300 stake');
  await shot('race-betting');
  for (let i = 0; i < 90; i++) { if (await p.evaluate(() => NG.rc.st.phase === 'run' && Date.now() + NG.rc.off - NG.rc.st.t0 > 7000)) break; await sleep(500); }
  await shot('race-running');
  await p.evaluate(() => { __felt.cp.modal = null; __felt.cp && 0; }); await p.evaluate(() => { const x = document.querySelector('#cmodal [data-c="close"]'); if (x) x.click(); });
  await p.evaluate(() => FELT_CASINO.debugCam([13.7, 3.4, 37], [13.7, 3.4, 27], 55)); await sleep(1500); await shot('race-book-3d');
  for (let i = 0; i < 80; i++) { if (await p.evaluate(() => NG.rc.paid && NG.rc.st.phase === 'end')) break; await sleep(500); }
  const r = await p.evaluate(() => ({ paid: NG.rc.paid, order: NG.rc.st.order, field: NG.rc.st.field.map(f => f.odds), bank: __felt.player.bank }));
  const w = r.order && r.order[0], expect = w === 0 ? Math.floor(100 * r.field[0]) : w === 3 ? Math.floor(200 * r.field[3]) : 0;
  ok(r.paid && (r.paid.back === expect || r.paid.boost), 'paid ' + (r.paid && r.paid.back) + ', expected ' + expect + ' (winner ' + w + ')');
  ok(r.bank === b0 - 300 + (r.paid ? r.paid.back : 0), 'bank ' + b0 + ' -> ' + r.bank);
  await p.evaluate(() => { __felt.cp.modal = null; __felt.pick({ kind: 'ng', game: 'race' }); }); await sleep(1500); await shot('race-result');
  console.log(fails ? fails + ' FAILED' : 'all good'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('ERR', e); process.exit(1); });
