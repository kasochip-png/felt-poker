// Video poker in a real browser: the cards you see are the server's hand, held cards stay, every payout matches the pay table,
// and a hand dealt before a reload comes back (the bet is never lost). Usage: node e2e/vpoker.js "URL?v5=1" OUTDIR [hands]
const { chromium } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const VP = require('../src/vpoker.js');
const URL0 = process.argv[2], OUT = process.argv[3] || '/tmp/vpoker', N = +process.argv[4] || 15; require('fs').mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 760 } })).newPage(); const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('PAGEERROR', e.message); });
  const close = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-cz="noticex"], [data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(500); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 90000 }); await close(); await sleep(1200);
  if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
  await p.waitForSelector('#cName'); await p.fill('#cName', 'Vp' + Math.floor(Math.random() * 99999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); await sleep(3000); await close();
  const clk = s => p.evaluate(s => document.querySelector(s).click(), s);
  const bank = () => p.evaluate(() => __felt.cp.me.player.bank);
  const shown = () => p.evaluate(() => [...document.querySelectorAll('.vpslot .card')].map(c => c.classList.contains('down') ? null : (c.querySelector('.r').textContent + [...c.classList].find(k => k.startsWith('s-')).slice(2))));
  const norm = h => h.map(c => (c[0] === 'T' ? '10' : c[0]) + c[1]);
  // open the slot machine, switch to the Video Poker tab
  await p.evaluate(() => __felt.pick({ kind: 'table', game: 'slots' })); await sleep(600);
  await clk('[data-c="vptab"][data-to="vpoker"]'); await sleep(300);
  ok(await p.$('.vpcards'), 'the Video Poker tab opens from the slot machine');
  let showBad = 0, holdBad = 0, payBad = 0, wins = 0;
  for (let k = 0; k < N; k++) {
    const b0 = await bank(); await clk('[data-c="vpdeal"]');
    await p.waitForFunction(() => __felt.games.VPK.dealt && !__felt.games.VPK.busy, null, { timeout: 8000 });
    const dealt = await p.evaluate(() => __felt.games.VPK.hand.slice()), see = await shown();
    if (see.join() !== norm(dealt).join()) { showBad++; console.log('  dealt shows', see, 'server', dealt); }
    if (await bank() !== b0 - 10) { payBad++; console.log('  bet not taken', b0, await bank()); }
    const hold = VP.hint(dealt); for (let i = 0; i < 5; i++) if (hold[i]) await clk('[data-vphold="' + i + '"]');
    if (k === 0) { await sleep(1200); await p.screenshot({ path: OUT + '/vp-held.png' }); }
    await clk('[data-c="vpdeal"]'); await p.waitForFunction(() => !__felt.games.VPK.dealt && !__felt.games.VPK.busy && __felt.games.VPK.res, null, { timeout: 8000 }); await sleep(400);
    const r = await p.evaluate(() => JSON.parse(JSON.stringify(__felt.games.VPK.res)));
    if (hold.some((h, i) => h && r.hand[i] !== dealt[i]) || r.hold.join() !== hold.map(Boolean).join()) { holdBad++; console.log('  hold broke', dealt, hold, r.hand); }
    if ((await shown()).join() !== norm(r.hand).join()) { showBad++; console.log('  final shows', await shown(), r.hand); }
    const pay = VP.pay(r.hand), b1 = await bank();
    if (r.win !== 10 * pay[0] || r.mult !== pay[0] || b1 !== b0 - 10 + r.win) { payBad++; console.log('  pay', b0, b1, JSON.stringify(r)); }
    if (r.win > 10 && !wins++) await p.screenshot({ path: OUT + '/vp-win.png' });
  }
  ok(!showBad, 'the cards on screen are the server hand (deal and draw), ' + N + ' hands');
  ok(!holdBad, 'held cards always stay');
  ok(!payBad, 'bets taken and every payout matched the pay table (' + wins + ' paying wins)');
  // a hand dealt before a reload comes back
  const b0 = await bank(); await clk('[data-c="vpdeal"]'); await p.waitForFunction(() => __felt.games.VPK.dealt, null, { timeout: 8000 });
  const dealt = await p.evaluate(() => __felt.games.VPK.hand.slice());
  await p.reload(); await p.waitForSelector('#czLoad.gone', { timeout: 90000 }); await sleep(2500); await close();
  await p.evaluate(() => __felt.pick({ kind: 'table', game: 'slots' })); await sleep(600); await clk('[data-c="vptab"][data-to="vpoker"]'); await sleep(300);
  await clk('[data-c="vpdeal"]'); await p.waitForFunction(() => __felt.games.VPK.dealt && !__felt.games.VPK.busy, null, { timeout: 8000 });
  const again = await p.evaluate(() => __felt.games.VPK.hand.slice());
  ok(again.join() === dealt.join() && await bank() === b0 - 10, 'after a reload the same hand comes back and no second bet is taken');
  ok(!errs.length, 'no page errors');
  await b.close(); console.log(fails ? fails + ' FAILED' : 'ALL OK'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
