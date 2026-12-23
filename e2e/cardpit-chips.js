// Card Pit with real chips: clicking a dealer table sits you at it, your chips wait on the rail, you drag them onto the
// printed spots, the hand pays or sweeps them. Usage: node e2e/cardpit-chips.js URL OUTDIR   (server FAIRPLAY_TEST=1)
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3311/?v5=1', OUT = process.argv[3] || '/tmp/felt-cpchips'; fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1400, height: 860 }, deviceScaleFactor: 1 })).newPage(); await p.addInitScript(() => { try { localStorage.setItem('felt.cpbtns', '1'); } catch (e) {} });   // this test presses the panel's buttons; e2e/plates.js covers the ones on the table
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const close = async () => { for (let i = 0; i < 6; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx, [data-upd="go"], [data-cz="noticex"]'); if (!x) break; await x.click().catch(() => {}); await sleep(600); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 120000, state: 'attached' }); await sleep(1500);
  if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
  await p.waitForSelector('#cName'); await p.fill('#cName', 'Chip' + Math.floor(Math.random() * 9999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await p.waitForFunction(() => window.__felt && __felt.cp.me, null, { timeout: 60000 }); await sleep(2500); await close(); await sleep(1200); await close();
  await p.evaluate(() => __felt.call('test.grant', { chips: 50000 }).then(() => __felt.call('comp.me')).then(r => __felt.got(r))); await sleep(800);
  const bank = () => p.evaluate(() => __felt.cp.me.player.bank);
  const drag = async (from, to) => { await p.mouse.move(from.x, from.y); await p.mouse.down(); for (let i = 1; i <= 12; i++) { await p.mouse.move(from.x + (to.x - from.x) * i / 12, from.y + (to.y - from.y) * i / 12); await sleep(25); } await sleep(120); await p.mouse.up(); await sleep(700); };
  const open = async g => { await p.evaluate(g => { __felt.cp.modal = null; __felt.pick({ kind: 'cardgame', game: g }); }, g); await sleep(2800); };
  const info = () => p.evaluate(() => FELT_CASINO.chips.info);

  // ---- Casino War: drag a 25 and a 10 onto BET, deal, chips pay or sweep ----
  await open('war');
  ok(await p.evaluate(() => FELT_CASINO.chips.on && FELT_CASINO.chips.game === 'war'), 'war: table opens with 3D chips');
  ok(!!(await p.$('#cmodal .cpdock')), 'war: the panel docks to the side');
  let i0 = await info(); ok(i0.stacks >= 3, 'war: chip stacks on the rail (' + i0.stacks + ')');
  ok(i0.bets.bet === 10, 'war: the current bet is already on the BET spot: ' + JSON.stringify(i0.bets));
  await p.screenshot({ path: OUT + '/war-1-seated.png' });
  const spot = await p.evaluate(() => FELT_CASINO.chips.screenOf('bet')), s25 = await p.evaluate(() => FELT_CASINO.chips.stackScreen(25));
  ok(spot && s25 && spot.x > 0 && spot.x < 1400 && spot.y > 0 && spot.y < 860, 'war: spot and stack on screen ' + JSON.stringify([spot, s25]));
  await drag(s25, spot);
  ok(await p.evaluate(() => FELT_CPT.st.war.bet) === 35, 'war: dragging a 25 makes the bet 35: ' + await p.evaluate(() => FELT_CPT.st.war.bet));
  ok(/Deal · 35/.test(await p.textContent('#cmodal')), 'war: the Deal button follows the chips');
  await p.screenshot({ path: OUT + '/war-2-bet.png' });
  const b0 = await bank(); await p.click('[data-c="wardeal"]'); await sleep(2500);
  let r = await p.evaluate(() => FELT_CPT.st.war.res);
  if (r && r.outcome === 'tie') { await p.click('[data-c="warsur"]'); await sleep(2500); r = await p.evaluate(() => FELT_CPT.st.war.res); }
  const b1 = await bank(); ok(r && b1 === b0 - 35 + (r.back || 0), 'war: ' + r.outcome + ', bank ' + b0 + ' -> ' + b1 + ' (back ' + r.back + ')');
  await sleep(2600); await p.screenshot({ path: OUT + '/war-3-after.png' });
  i0 = await info(); ok(i0.bets.bet === 35, 'war: same bet set up again for the next hand: ' + JSON.stringify(i0.bets));

  // taking chips back off the spot
  const sp2 = await p.evaluate(() => FELT_CASINO.chips.screenOf('bet'));
  await drag(sp2, { x: sp2.x, y: sp2.y + 160 });
  ok(await p.evaluate(() => FELT_CPT.st.war.bet) < 35, 'war: dragging a chip off lowers the bet to ' + await p.evaluate(() => FELT_CPT.st.war.bet));
  await close(); await sleep(1200);
  ok(await p.evaluate(() => !FELT_CASINO.chips.on), 'war: closing puts the chips away');

  // ---- Three Card Poker: ante and Pair Plus spots ----
  await open('tcp');
  ok(await p.evaluate(() => FELT_CASINO.chips.on && FELT_CASINO.chips.game === 'tcp'), 'tcp: table opens with 3D chips');
  const pp = await p.evaluate(() => FELT_CASINO.chips.screenOf('pp')), s10 = await p.evaluate(() => FELT_CASINO.chips.stackScreen(25));
  await drag(s10, pp);
  ok(await p.evaluate(() => FELT_CPT.st.tcp.pp) === 25, 'tcp: a 25 on PAIR+ sets Pair Plus to 25');
  await p.screenshot({ path: OUT + '/tcp-1-bets.png' });
  const t0 = await bank(); await p.click('[data-c="tcdeal"]'); await sleep(2000);
  ok(await p.evaluate(() => !!FELT_CPT.st.tcp.hand), 'tcp: dealt with ante 10 and Pair Plus 25 (bank ' + t0 + ' -> ' + await bank() + ')');
  await p.click('[data-c="tcplay"]'); await sleep(4000);
  const tr = await p.evaluate(() => FELT_CPT.st.tcp.res); ok(tr && tr.outcome, 'tcp: hand played out: ' + (tr && tr.outcome));
  await p.screenshot({ path: OUT + '/tcp-2-after.png' }); await close(); await sleep(800);

  // ---- every other dealer table opens with chips on its spots ----
  for (const g of ['reddog', 'lir', 'uth', 'paigow']) {
    await open(g); const ii = await info();
    ok(await p.evaluate(g => FELT_CASINO.chips.on && FELT_CASINO.chips.game === g, g) && Object.keys(ii.bets).length >= 1, g + ': opens with chips on its spot ' + JSON.stringify(ii.bets));
    await p.screenshot({ path: OUT + '/' + g + '.png' }); await close(); await sleep(800);
  }
  // pull tabs is a machine, not a table: no chips
  await open('pulltab'); ok(await p.evaluate(() => !FELT_CASINO.chips.on), 'pull tabs: no table chips'); await close();
  // a bet between the old fixed sizes is accepted by the server
  const odd = await p.evaluate(() => __felt.call('comp.war', { act: 'deal', bet: 35 }).then(r => r.outcome, e => 'ERR ' + e.message));
  ok(!/^ERR/.test(odd), 'server takes a 35 War bet: ' + odd);
  const big = await p.evaluate(() => __felt.call('comp.reddog', { act: 'deal', bet: 5000 }).then(r => 'took it', e => 'ERR ' + e.message));
  ok(/^ERR/.test(big), 'server still refuses a bet over the table max: ' + big);
  console.log(fails ? fails + ' FAILED' : 'all good'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('ERR', e); process.exit(1); });
