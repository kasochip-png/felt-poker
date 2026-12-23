// Baccarat and Sic Bo with real chips: clicking the 3D table sits you at it, you drag chips onto the cloth, the round
// pays or sweeps them. Usage: node e2e/ngtables-chips.js URL OUTDIR   (server FAIRPLAY_TEST=1)
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3311/?v5=1', OUT = process.argv[3] || '/tmp/felt-ngchips'; fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1400, height: 860 }, deviceScaleFactor: 1 })).newPage(); await p.addInitScript(() => { try { localStorage.setItem('felt.cpbtns', '1'); } catch (e) {} });   // this test presses the panel's buttons; e2e/plates.js covers the ones on the table
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const close = async () => { for (let i = 0; i < 6; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx, [data-upd="go"], [data-cz="noticex"]'); if (!x) break; await x.click().catch(() => {}); await sleep(600); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 120000, state: 'attached' }); await sleep(1500);
  if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
  await p.waitForSelector('#cName'); await p.fill('#cName', 'Ng' + Math.floor(Math.random() * 99999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await p.waitForFunction(() => window.__felt && __felt.cp.me, null, { timeout: 60000 }); await sleep(3500); await close(); await sleep(1200); await close();
  await p.evaluate(() => __felt.call('test.grant', { chips: 50000 }).then(() => __felt.call('comp.me')).then(r => __felt.got(r))); await sleep(800);
  const bank = () => p.evaluate(() => __felt.cp.me.player.bank);
  const drag = async (from, to) => { await p.mouse.move(from.x, from.y); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(from.x + (to.x - from.x) * i / 12, from.y + (to.y - from.y) * i / 12); await sleep(25); } await sleep(120); await p.mouse.up(); await sleep(700); };
  const open = async g => { await p.evaluate(g => { __felt.cp.modal = null; __felt.pick({ kind: 'ng', game: g }); }, g); await sleep(2800); };
  const scr = k => p.evaluate(k => FELT_CASINO.chips.screenOf(k), k), stack = v => p.evaluate(v => FELT_CASINO.chips.stackScreen(v), v);

  // ---- Baccarat ----
  await open('baccarat');
  ok(await p.evaluate(() => FELT_CASINO.chips.on && FELT_CASINO.chips.game === 'baccarat'), 'baccarat: table opens with 3D chips');
  ok(!!(await p.$('#cmodal .cpdock')), 'baccarat: the panel docks to the side');
  await p.screenshot({ path: OUT + '/bac-1-seated.png' });
  const pl = await scr('player'), s100 = await stack(100);
  ok(pl && s100 && pl.x > 0 && pl.x < 1400 && pl.y > 0 && pl.y < 860, 'baccarat: PLAYER spot and 100 stack on screen ' + JSON.stringify([pl, s100]));
  await drag(s100, pl);
  ok(await p.evaluate(() => NG.bac.bets.player) === 100, 'baccarat: 100 on PLAYER: ' + JSON.stringify(await p.evaluate(() => NG.bac.bets)));
  const bk = await scr('banker'); await drag(await stack(100), bk);
  ok(!(await p.evaluate(() => NG.bac.bets.banker)), 'baccarat: Banker refused while Player has a bet');
  const ti = await scr('tie'), s25 = await stack(25); await drag(s25, ti);
  ok(await p.evaluate(() => NG.bac.bets.tie) === 25, 'baccarat: 25 on TIE');
  await p.screenshot({ path: OUT + '/bac-2-bets.png' });
  const b0 = await bank(); await p.click('[data-ng="bacdeal"]'); await sleep(7500);
  const r = await p.evaluate(() => NG.bac.res); const b1 = await bank();
  ok(r && b1 === b0 - 125 + r.back, 'baccarat: ' + r.deal.win + ', bank ' + b0 + ' -> ' + b1 + ' (back ' + r.back + ')');
  await sleep(2500); await p.screenshot({ path: OUT + '/bac-3-after.png' });
  const inf = await p.evaluate(() => FELT_CASINO.chips.info);
  ok(inf.bets.player === 100 && inf.bets.tie === 25, 'baccarat: same bets set up again: ' + JSON.stringify(inf.bets));
  await close(); await sleep(1200);
  ok(await p.evaluate(() => !FELT_CASINO.chips.on), 'baccarat: closing puts the chips away');

  // ---- Sic Bo ----
  await open('sicbo');
  ok(await p.evaluate(() => FELT_CASINO.chips.on && FELT_CASINO.chips.game === 'sicbo'), 'sicbo: table opens with 3D chips');
  await p.screenshot({ path: OUT + '/sb-1-seated.png' });
  await drag(await stack(100), await scr('small'));
  await drag(await stack(25), await scr('t10'));
  await drag(await stack(25), await scr('n6'));
  const sb = await p.evaluate(() => NG.sb.bets);
  ok(sb.small === 100 && sb.t10 === 25 && sb.n6 === 25, 'sicbo: chips on SMALL, 10 and the single 6: ' + JSON.stringify(sb));
  await p.screenshot({ path: OUT + '/sb-2-bets.png' });
  const c0 = await bank(); await p.click('[data-ng="sbroll"]'); await sleep(4500);
  const sr = await p.evaluate(() => NG.sb.res); const c1 = await bank();
  ok(sr && c1 === c0 - 150 + sr.back, 'sicbo: dice ' + sr.dice.join(' ') + ', bank ' + c0 + ' -> ' + c1 + ' (back ' + sr.back + ')');
  await sleep(2500); await p.screenshot({ path: OUT + '/sb-3-after.png' });
  ok((await p.evaluate(() => FELT_CASINO.chips.info)).bets.small === 100, 'sicbo: bets stay for the next roll');
  await close(); await sleep(800);
  // the arcade machines have their own tests: arcade-chips.js and plates.js
  console.log(fails ? fails + ' FAILED' : 'all good'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('ERR', e); process.exit(1); });
