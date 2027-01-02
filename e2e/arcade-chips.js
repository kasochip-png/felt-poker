// The Money Wheel and the arcade machines with real chips: sit at the machine, drag chips onto it, play, get paid.
// Usage: node e2e/arcade-chips.js URL OUTDIR [game,game]   (server FAIRPLAY_TEST=1)
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3311/?v5=1', OUT = process.argv[3] || '/tmp/felt-arcade'; fs.mkdirSync(OUT, { recursive: true });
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
  const only = (process.argv[4] || 'six,vpoker,keno,hilo,plinko,scratch').split(','), run = async (g, f) => { if (only.includes(g)) { await f(); await close(); await sleep(900); ok(await p.evaluate(() => !FELT_CASINO.chips.on), g + ': closing puts the chips away'); } };
  const scr = k => p.evaluate(k => FELT_CASINO.chips.screenOf(k), k), stack = v => p.evaluate(v => FELT_CASINO.chips.stackScreen(v), v);

  const click = s => p.click('#cmodal [data-ng="' + s + '"]'), info = () => p.evaluate(() => FELT_CASINO.chips.info), ng = k => p.evaluate(k => NG[k], k), shot = n => p.screenshot({ path: OUT + '/' + n + '.png' });
  const wait = f => p.waitForFunction(f, null, { timeout: 60000 });
  const seated = async g => { await open(g); ok(await p.evaluate(g => FELT_CASINO.chips.on && FELT_CASINO.chips.game === g, g) && !!(await p.$('#cmodal .cpdock')), g + ': sits you at it with 3D chips'); };
  // empty the BET spot by dragging its chips off, then lay 100 + 25
  const lay = async g => {
    for (let i = 0; i < 14 && (await info()).bets.bet; i++) { const c = await scr('bet'); await drag(c, { x: c.x, y: c.y + 260 }); }
    ok(!(await info()).bets.bet, g + ': chips drag back off the tray');
    await drag(await stack(100), await scr('bet')); await drag(await stack(25), await scr('bet'));
    ok((await info()).bets.bet === 125, g + ': 100 + 25 on BET: ' + JSON.stringify((await info()).bets));
  };

  await run('six', async () => {
    await seated('six'); await shot('six-1');
    await drag(await stack(100), await scr('1')); await drag(await stack(25), await scr('star')); await drag(await stack(25), await scr('10'));
    const B = (await ng('six')).bets; ok(B['1'] === 100 && B.star === 25 && B['10'] === 25, 'six: chips on 1, 10 and the star: ' + JSON.stringify(B)); await shot('six-2');
    const b0 = await bank(); await click('sixspin'); await sleep(2500); await shot('six-3-spinning'); await wait(() => NG.six.res && !NG.busy);
    const r = (await ng('six')).res, b1 = await bank(); ok(b1 === b0 - 150 + r.back, 'six: landed on ' + r.sym + ', bank ' + b0 + ' -> ' + b1 + ' (back ' + r.back + ')');
    // the 3D wheel's stop under the clapper is the server's stop
    await sleep(400); const under = await p.evaluate(() => { const f = Math.PI * 2, a = ((FELT_CASINO.sixAngle % f) + f) % f; return Math.floor(a / f * 54); });
    ok(under === r.stop, 'six: the 3D wheel stopped on ' + under + ', server said ' + r.stop); await shot('six-4-result');
    await sleep(3000); ok((await info()).bets['1'] === 100, 'six: bets stay for the next spin');
  });
  await run('vpoker', async () => {
    await seated('vpoker'); await shot('vpoker-1'); await lay('vpoker'); await shot('vpoker-2');
    const b0 = await bank(); await click('vpdeal'); await wait(() => NG.vp.phase === 'draw' && !NG.busy); await sleep(500);
    ok(await bank() === b0 - 125 && !(await info()).bets.bet, 'vpoker: 125 went into the machine'); await shot('vpoker-3');
    await click('vpdraw'); await wait(() => NG.vp.phase === 'bet' && NG.vp.res); const r = (await ng('vp')).res;
    ok(await bank() === b0 - 125 + r.back, 'vpoker: ' + (r.name || 'no win') + ', back ' + r.back); await sleep(1500);
    ok((await info()).bets.bet === 125, 'vpoker: same bet set up again');
  });
  await run('keno', async () => {
    await seated('keno'); await lay('keno'); await click('kquick'); const b0 = await bank(); await click('kplay'); await sleep(900); await shot('keno-2');
    await wait(() => NG.keno.res && NG.keno.shown >= 20 && !NG.busy); const r = (await ng('keno')).res;
    ok(await bank() === b0 - 125 + r.back, 'keno: ' + r.hits + ' hits, back ' + r.back); await sleep(1200); ok((await info()).bets.bet === 125, 'keno: same bet set up again');
  });
  await run('hilo', async () => {
    await seated('hilo'); await lay('hilo'); const b0 = await bank(); await click('hlstart'); await wait(() => NG.hilo.run && !NG.busy); await sleep(300);
    ok(await bank() === b0 - 125 && (await info()).bets.bet === 125, 'hilo: the stake stays on the felt');
    let R = null; for (let i = 0; i < 2; i++) { const c = (await ng('hilo')).run; if (!c) break; await click(c.card.r <= 8 ? 'hlhi' : 'hllo'); await wait(() => !NG.busy); await sleep(400); R = (await ng('hilo')).run; if (R) ok((await info()).bets.bet === Math.floor(R.bet * R.mult), 'hilo: chips grew to ' + Math.floor(R.bet * R.mult)); await shot('hilo-' + (i + 2)); }
    if (R) { await click('hlcash'); await wait(() => NG.hilo.res && !NG.busy); const r = (await ng('hilo')).res; ok(await bank() === b0 - 125 + r.back, 'hilo: cashed out ' + r.back); } else ok(await bank() === b0 - 125, 'hilo: lost the stake');
    await sleep(3200); ok((await info()).bets.bet === 125, 'hilo: same bet set up again');
  });
  await run('plinko', async () => {
    await seated('plinko'); await lay('plinko'); const b0 = await bank(); await click('pldrop'); await sleep(500); await click('pldrop'); await sleep(600); await shot('plinko-2');
    await wait(() => NG.pl.last.length === 2 && !NG.pl.balls.length); await sleep(1500); const L = (await ng('pl')).last;
    ok(await bank() === b0 - 250 + L.reduce((a, m) => a + Math.floor(125 * m), 0), 'plinko: two drops, ' + L.join('x ') + 'x'); ok((await info()).bets.bet === 125, 'plinko: bet still set up');
  });
  await run('scratch', async () => {
    await seated('scratch'); await shot('scratch-1'); ok((await info()).bets.lucky === 100, 'scratch: 100 counted out on Lucky Sevens');
    const c = await scr('lucky'); await drag(c, { x: c.x, y: c.y + 260 }); ok(await p.evaluate(() => document.querySelector('[data-ng="scbuy"]').disabled), 'scratch: no chips on a ticket, nothing to buy');
    await drag(await stack(100), await scr('gold')); ok((await info()).bets.gold === 1000, 'scratch: 1,000 counted out on Gold Rush'); await shot('scratch-2');
    const b0 = await bank(); await click('scbuy'); await wait(() => NG.sc.t && !NG.busy); await sleep(600); ok(!(await info()).bets.gold, 'scratch: chips went into the machine');
    await click('screveal'); await wait(() => NG.sc.done); const t = (await ng('sc')).t; ok(await bank() === b0 - 1000 + t.prize, 'scratch: prize ' + t.prize); await sleep(600); await shot('scratch-3');
  });
  console.log(fails ? fails + ' FAILED' : 'all good'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('ERR', e); process.exit(1); });
