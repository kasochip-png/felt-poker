// Blackjack with 3D chips: sit at a competitive blackjack table, drag a chip from your stack into your betting circle.
// Usage: node e2e/bjchips3d.js URL?v5=1 OUTDIR   (server NEW_BANK=10000)
const { chromium } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL0 = process.argv[2], OUT = process.argv[3] || '/tmp/bj3d'; require('fs').mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: +(process.env.VW || 1408), height: +(process.env.VH || 759) } })).newPage();
  p.on('pageerror', e => { fails++; console.log('PAGEERROR', e.message); });
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 });
  const close = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(500); } };
  await close(); await sleep(1000);
  if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
  await p.waitForSelector('#cName'); await p.fill('#cName', 'bj' + Math.floor(Math.random() * 99999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); await sleep(800);
  await p.evaluate(() => __felt.pick({ kind: 'table', game: 'blackjack' })); await p.waitForSelector('[data-cz="play"]'); await sleep(1500); await p.click('[data-cz="play"]');
  await p.waitForFunction(() => /#room-/.test(location.hash) && __felt.L.room, null, { timeout: 20000 });
  await p.waitForFunction(() => __felt.L.room.phase === 'betting', null, { timeout: 60000 }); await sleep(2500);
  ok(await p.evaluate(() => FELT_CASINO.chips.on && FELT_CASINO.chips.game === 'blackjack'), '3D chips at the blackjack table');
  await p.screenshot({ path: OUT + '/1-betting.png' });
  const mn = await p.evaluate(() => __felt.L.room.settings.minBet);
  const st = await p.evaluate(v => { const C = FELT_CASINO.chips; return C.stackScreen(v) || C.stackScreen(25) || C.stackScreen(100); }, mn), cell = await p.evaluate(() => FELT_CASINO.chips.screenOf('bet'));
  ok(st && cell, 'stack and circle on screen ' + JSON.stringify([st, cell]));
  await p.mouse.move(st.x, st.y); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(st.x + (cell.x - st.x) * i / 12, st.y + (cell.y - st.y) * i / 12); await sleep(30); }
  await sleep(150); await p.screenshot({ path: OUT + '/2-drag.png' }); await p.mouse.up(); await sleep(1200);
  const bet = await p.evaluate(() => { const R = __felt.L.room, me = R.seats.findIndex(s => s && s.id === __felt.me); return R.seats[me].bjBet || 0; });
  ok(bet > 0, 'bet set by dragging: ' + bet);
  await p.screenshot({ path: OUT + '/3-bet.png' });
  await p.click('[data-a="bjready"]').catch(() => {}); await p.waitForFunction(() => __felt.L.room.phase === 'playing', null, { timeout: 40000 }).catch(() => {}); await sleep(2500); await p.screenshot({ path: OUT + '/4-dealt.png' });
  console.log('dbg', await p.evaluate(() => JSON.stringify({ on: FELT_CASINO.chips.on, game: FELT_CASINO.chips.game, ph: __felt.L.room.phase, info: FELT_CASINO.chips.info })));
  console.log(fails ? fails + ' FAILED' : 'ALL PASSED'); await b.close(); process.exit(fails ? 1 : 0);
})();
