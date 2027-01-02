// In-Between with 3D chips: sit, wait for your turn, push chips toward the cards, press Bet, check the bet amount.
// Usage: node e2e/ibchips3d.js URL?v5=1 OUTDIR   (server NEW_BANK=10000)
const { chromium } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL0 = process.argv[2], OUT = process.argv[3] || '/tmp/ib3d'; require('fs').mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: +(process.env.VW || 1408), height: +(process.env.VH || 759) } })).newPage();
  await p.addInitScript(() => localStorage.setItem('felt.cpbtns', '1'));   // this one tests the buttons; demo-play.js SLIM=1 tests the plates on the cloth
  p.on('pageerror', e => { fails++; console.log('PAGEERROR', e.message); });
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 });
  const close = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(500); } };
  await close(); await sleep(1000);
  if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
  await p.waitForSelector('#cName'); await p.fill('#cName', 'ib' + Math.floor(Math.random() * 99999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); await sleep(800);
  await p.evaluate(() => __felt.pick({ kind: 'table', game: 'inbetween' })); await p.waitForSelector('[data-cz="play"]'); await sleep(1500); await p.click('[data-cz="play"]');
  await p.waitForFunction(() => /#room-/.test(location.hash) && __felt.L.room, null, { timeout: 20000 });
  const meIdx = () => p.evaluate(() => __felt.L.room.seats.findIndex(s => s && s.id === __felt.me));
  // wait for a turn where we may raise
  let got = false;
  for (let t = 0; t < 40 && !got; t++) {
    got = await p.waitForFunction(() => { const R = __felt.L.room, me = R.seats.findIndex(s => s && s.id === __felt.me); const Lg = FE.ibLegal(R, me); return Lg && Lg.canBet && document.querySelector('[data-a="ibbet"]'); }, null, { timeout: 8000 }).then(() => true).catch(() => false);
    if (!got) { const f = await p.$('[data-a="ibpass"]'); if (f) await f.click().catch(() => {}); }
  }
  ok(got, 'my turn with Bet available');
  ok(await p.evaluate(() => FELT_CASINO.chips.on && FELT_CASINO.chips.game === 'inbetween'), '3D chips at the In-Between table');
  await sleep(1200); await p.screenshot({ path: OUT + '/1-turn.png' });
  const before = await p.evaluate(() => { const R = __felt.L.room, me = R.seats.findIndex(s => s && s.id === __felt.me); return { stack: R.seats[me].stack, min: FE.ibLegal(R, me).min }; }).catch(() => null);
  const st = await p.evaluate(() => { const C = FELT_CASINO.chips; return C.stackScreen(100) || C.stackScreen(500) || C.stackScreen(25); }), cell = await p.evaluate(() => FELT_CASINO.chips.screenOf('bet'));
  ok(st && cell, 'stack and betting line on screen ' + JSON.stringify([st, cell]));
  for (let k = 0; k < 3; k++) {
    await p.mouse.move(st.x, st.y); await p.mouse.down(); for (let i = 1; i <= 10; i++) { await p.mouse.move(st.x + (cell.x - st.x) * i / 10, st.y + (cell.y - st.y) * i / 10); await sleep(25); }
    await p.mouse.up(); await sleep(400);
  }
  await sleep(500); await p.screenshot({ path: OUT + '/2-pushed.png' });
  const lab = await p.evaluate(() => { const b = document.querySelector('[data-a="ibbet"]'); return b && b.textContent; });
  const info = await p.evaluate(() => FELT_CASINO.chips.info);
  ok(info.bets.bet > 0, 'chips over the line: ' + JSON.stringify(info.bets) + ' button: ' + lab);
  await p.click('[data-a="ibbet"]'); await sleep(2500);
  const after = await p.evaluate(() => { const R = __felt.L.room, me = R.seats.findIndex(s => s && s.id === __felt.me); return { stack: R.seats[me].stack, ph: R.phase, out: R.ib && R.ib.outcome, paid: R.ib && R.ib.paid, log: (R.log || []).slice(-2) }; });
  ok(after.out && after.out !== 'pass' && after.log.some(l => l.indexOf('bets ' + info.bets.bet) >= 0), 'bet went in at the pushed size ' + JSON.stringify([before, after]));
  await p.screenshot({ path: OUT + '/3-after.png' });
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
