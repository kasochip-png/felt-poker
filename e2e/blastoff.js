// Blast Off (5.22): the rocket on the floor flies the shared crash round; sit at a stand, bet, cash out.
// Usage: node e2e/blastoff.js URL?v5=1 OUTDIR   (server NEW_BANK=10000)
const { chromium } = require('playwright');
const URL0 = process.argv[2], out = process.argv[3] || '/tmp/felt-bo'; require('fs').mkdirSync(out, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1408, height: 759 } })).newPage();
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const closeAll = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], .czs [data-cz="back"], #czSheet [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(700); } };
  const phase = () => p.evaluate(() => window.FELT_CRASH && FELT_CRASH.st ? FELT_CRASH.st.phase : null);
  const waitPhase = async (ph, ms) => { const t0 = Date.now(); while (Date.now() - t0 < (ms || 60000)) { if (await phase() === ph) return true; await sleep(100); } return false; };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 }); await sleep(1500); await closeAll();
  await p.evaluate(() => document.querySelector('[data-cz="signin"]').click()); await sleep(500);
  await p.fill('#cName', 'Rocket' + Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 5)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]');
  await sleep(2500); await closeAll(); await sleep(1500); await closeAll();
  const st = await p.evaluate(() => window.FELT_BO && FELT_BO.state); ok(st && st.terms === 5, 'pad built with ' + (st && st.terms) + ' betting stands');
  ok(await p.evaluate(() => !!(window.FELT_CRASH && FELT_CRASH.st)), 'the shared round is watched without opening the sheet');
  // overview: the pad while bets are open, the rocket mid-flight, and the explosion
  const view = () => p.evaluate(() => FELT_CASINO.debugCam([8.7, 5.5, 84.8], [0, 4.2, 76], 60));
  await waitPhase('bet'); await sleep(2200); await view(); await sleep(600); await p.screenshot({ path: out + '/1-pad.png' });
  await waitPhase('run'); await view(); await sleep(2600); const s2 = await p.evaluate(() => FELT_BO.state); await p.screenshot({ path: out + '/2-liftoff.png' });
  ok(s2.phase === 'run' || s2.boom, 'rocket lifting off (y ' + s2.y + ')');
  await waitPhase('end'); await sleep(250); await p.screenshot({ path: out + '/3-boom.png' }); const s3 = await p.evaluate(() => FELT_BO.state); ok(s3.boom, 'explodes at the crash point');
  await waitPhase('bet'); await sleep(1800); const s4 = await p.evaluate(() => FELT_BO.state); ok(!s4.hidden && s4.y > 0.5 && s4.y < 1.2, 'a new rocket rises onto the pad (y ' + s4.y + ')');
  // walk-free sit: open a stand the way a tap on it does
  await p.evaluate(() => FELT_CASINO.goTo('blastoff')); await sleep(500);
  await p.evaluate(() => __felt.pick({ kind: 'ng', game: 'crash', boA: Math.PI / 3, term: 1, label: 'BLAST OFF' })); await sleep(1500);
  ok(await p.evaluate(() => FELT_BO.on), 'camera moved to the stand');
  ok(!!(await p.$('#cmodal .bodock')), 'sheet docked to the side');
  if (await phase() !== 'bet') await waitPhase('bet');
  const bank0 = await p.evaluate(() => __felt.player.bank);
  await p.evaluate(() => { const a = document.getElementById('crAuto'); if (a) a.value = ''; });
  await p.evaluate(() => document.querySelector('[data-ng="crbet"]').click());   // a DOM click: on a slow software renderer the button never holds still long enough for p.click
  await sleep(800);
  const bank1 = await p.evaluate(() => __felt.player.bank); ok(bank1 === bank0 - 100, 'bet 100 taken (' + bank0 + ' -> ' + bank1 + ')');
  await p.screenshot({ path: out + '/4-seated-bet.png' });
  await waitPhase('run');
  let cashed = false;
  for (let i = 0; i < 400; i++) { await sleep(100); const ph = await phase(); if (ph !== 'run') break; const x = await p.evaluate(() => FELT_GAMES.crashAt(Date.now() + FELT_CRASH.off - FELT_CRASH.st.t0)); if (x >= (+process.env.BO_AT || 1.15)) { await p.screenshot({ path: out + '/5-seated-flight.png' }); const bt = await p.$('[data-ng="crout"]'); if (bt) { await bt.click(); cashed = true; } break; } }
  await sleep(1200);
  const res = await p.evaluate(() => ({ bank: __felt.player.bank, paid: FELT_CRASH.paid, point: FELT_CRASH.st.point, phase: FELT_CRASH.st.phase }));
  if (cashed && res.paid) ok(res.bank === bank1 + res.paid.back, 'cashed out at ' + res.paid.at + 'x, paid ' + res.paid.back);
  else { await waitPhase('end'); const r2 = await p.evaluate(() => ({ bank: __felt.player.bank, point: FELT_CRASH.st.point })); ok(r2.bank === bank1, 'rocket blew up at ' + r2.point + 'x before cash-out, bet lost'); }
  await waitPhase('end'); await sleep(300); await p.screenshot({ path: out + '/6-seated-end.png' });
  await p.click('#cmodal [data-c="close"]'); await sleep(1300);
  ok(!(await p.evaluate(() => FELT_BO.on)), 'closing the sheet leaves the stand view');
  // 2D sheet (opened without a stand): rocket view in the sheet
  await p.evaluate(() => __felt.pick({ kind: 'ng', game: 'crash' })); await sleep(1200);
  ok(!!(await p.$('#crCv')) && !(await p.$('#cmodal .bodock')), 'sheet shows its own rocket view off the floor');
  await waitPhase('run'); await sleep(2500); await p.screenshot({ path: out + '/7-sheet-flight.png' });
  const h3 = await p.textContent('#cmodal h3'); ok(/Blast Off/.test(h3), 'sheet title: ' + h3);
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
