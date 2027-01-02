// Money Row in a real browser: walk-up boards, Chip Bank deposit, a stock trade and a sports bet through to the final.
// Server: FAIRPLAY_TEST=1 MARKETS_FAST=1. Usage: node e2e/markets-ui.js URL OUTDIR
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3311/', OUT = process.argv[3] || '/tmp/felt-markets'; fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: +(process.env.VW || 1400), height: +(process.env.VH || 860) }, deviceScaleFactor: +(process.env.DPR || 1) })).newPage();
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const close = async () => { for (let i = 0; i < 5; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx, [data-upd="go"], [data-cz="noticex"]'); if (!x) break; await x.click().catch(() => {}); await sleep(600); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 120000, state: 'attached' }); await sleep(1500);
  if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
  await p.waitForSelector('#cName'); await p.fill('#cName', 'Banker' + Math.floor(Math.random() * 9999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); await sleep(1200); await close();
  ok(await p.evaluate(() => !!(__felt.player)), 'signed in');
  await p.evaluate(() => __felt.call('test.grant', { chips: 250000 }).then(() => __felt.call('comp.me')).then(r => __felt.got(r)));
  await sleep(800);
  const shot = async n => { await sleep(300); await p.screenshot({ path: OUT + '/' + n + '.png' }); };
  const bank = () => p.evaluate(() => __felt.player.bank);
  ok((await bank()) >= 250000, 'granted chips: ' + (await bank()));
  // the row itself
  await p.evaluate(() => FELT_CASINO.debugCam([23, 4.2, 11.2], [13.5, 2.6, 11.2], 64)); await sleep(2500); await shot('money-row');
  ok(await p.evaluate(() => FELT_CASINO.goTo('sports')), 'Go to → Sportsbook works');
  const open = async g => { await p.evaluate(g => { __felt.cp.modal = null; __felt.pick({ kind: 'ng', game: g }); }, g); await sleep(1200); ok(await p.$('#cmodal .m-ng'), g + ': screen opens'); };
  // ---- bank ----
  await open('bank'); await p.waitForSelector('#mkAmt');
  await p.fill('#mkAmt', '10000'); await sleep(200); let b0 = await bank();
  await p.click('[data-mk="dep"]'); await sleep(1200);
  ok(await p.evaluate(() => MK.bank && MK.bank.bal === 10000), 'bank: deposited 10,000 into the vault');
  ok((await bank()) === b0 - 10000, 'bank: chips left the bank');
  await shot('chip-bank');
  await sleep(3500);   // a test "day" is 4 s
  await p.evaluate(() => { __felt.cp.modal = null; __felt.pick({ kind: 'ng', game: 'bank' }); }); await sleep(1500);
  ok(await p.evaluate(() => MK.bank && MK.bank.bal === 10000 + FELT_MARKETS.interestOn(10000)), 'bank: a day later the vault paid interest (' + (await p.evaluate(() => MK.bank && MK.bank.bal)) + ')');
  // ---- stocks ----
  await open('stocks'); await p.waitForSelector('#mkChart'); await sleep(800);
  await p.click('[data-mk="sel"][data-v="ROKT"]'); await sleep(300); await p.click('[data-mk="n"][data-v="100"]'); await sleep(200);
  b0 = await bank(); await p.click('[data-mk="buy"]'); await sleep(1200);
  ok(await p.evaluate(() => MK.st.me.hold.ROKT && MK.st.me.hold.ROKT.n === 100), 'stocks: bought 100 ROKT');
  ok((await bank()) < b0, 'stocks: paid ' + (b0 - (await bank())));
  await sleep(5500); await shot('exchange');
  ok(await p.evaluate(() => { const e = document.getElementById('mkP_ROKT'); return !!e && +e.textContent > 0; }), 'stocks: live prices on screen');
  // ---- sports ----
  await open('sports'); await p.click('[data-mk="sbt"][data-v="quick"]'); await p.waitForSelector('#mkSb');
  for (let i = 0; i < 60; i++) { if (await p.evaluate(() => MK.sb && MK.sb.phase === 'bet' && (Date.now() + MK.off - MK.sb.t0) < MK.sb.betMs - 3000)) break; await sleep(250); }
  await p.click('[data-mk="pick"][data-g="0"][data-v="home"]'); await sleep(300);
  await p.fill('#mkStake', '2500'); await sleep(150); await shot('sportsbook-pick');
  b0 = await bank(); await p.click('#mkBetBtn'); await sleep(1000);
  ok(await p.evaluate(() => MK.mine && MK.mine.length === 1), 'sports: bet placed'); ok((await bank()) === b0 - 2500, 'sports: 2,500 taken');
  for (let i = 0; i < 40; i++) { if (await p.evaluate(() => MK.sb.phase === 'live')) break; await sleep(250); }
  await sleep(1500); await shot('sportsbook-live');
  ok(await p.evaluate(() => /–/.test((document.getElementById('mkSc0') || {}).textContent || '')), 'sports: live score on screen');
  for (let i = 0; i < 60; i++) { if (await p.evaluate(() => MK.paid && MK.paid.id === MK.sb.id)) break; await sleep(250); }
  await sleep(800); await shot('sportsbook-final');
  ok(await p.evaluate(() => !!MK.paid && MK.paid.stake === 2500), 'sports: settled, back ' + (await p.evaluate(() => MK.paid && MK.paid.back)));
  await p.setViewportSize({ width: 390, height: 844 }); await sleep(800); await shot('sportsbook-phone');
  await b.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
