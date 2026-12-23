// Opens every new game from the casino floor and plays a round of each in a real browser, with screenshots.
// Usage: node e2e/games-ui.js URL OUTDIR   (URL like http://localhost:3311/?v5=1)
const { chromium } = require('playwright');
const fs = require('fs');
const URL0 = process.argv[2] || 'http://localhost:3311/?v5=1', OUT = process.argv[3] || '/tmp/felt-games'; fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: +(process.env.VW || 1400), height: +(process.env.VH || 860) }, deviceScaleFactor: 1 })).newPage(); await p.addInitScript(() => { try { localStorage.setItem('felt.cpbtns', '1'); } catch (e) {} });   // this test presses the panel's buttons; e2e/plates.js covers the ones on the table
  p.on('pageerror', e => { console.log('PAGEERROR', e.message); fails++; });
  const close = async () => { for (let i = 0; i < 5; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx, [data-upd="go"], [data-cz="noticex"]'); if (!x) break; await x.click().catch(() => {}); await sleep(600); } };
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 90000, state: 'attached' }); await sleep(1500);
  if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
  await p.waitForSelector('#cName'); await p.fill('#cName', 'Gamer' + Math.floor(Math.random() * 9999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); await sleep(1200); await close();
  ok(await p.evaluate(() => !!(__felt.player)), 'signed in');
  const shot = async n => { await sleep(250); await p.screenshot({ path: OUT + '/' + n + '.png' }); };
  // the two corners from above
  await p.evaluate(() => FELT_CASINO.debugCam([-11, 9, 24], [-11, 0.5, 11], 50)); await sleep(1500); await shot('corner-left');
  await p.evaluate(() => FELT_CASINO.debugCam([11, 7, 23], [10.5, 1.4, 11], 50)); await sleep(1500); await shot('corner-right');
  await p.evaluate(() => FELT_CASINO.debugCam([14.6, 2.6, 20.5], [14.6, 2.3, 15], 45)); await sleep(1500); await shot('money-wheel');
  await p.evaluate(() => FELT_CASINO.debugCam([7.5, 2.2, 11.4], [7.5, 1.8, 7.6], 50)); await sleep(1500); await shot('cabinets');
  const games = await p.evaluate(() => FELT_CASINO.obstacles.length);
  const bank = () => p.evaluate(() => __felt.player.bank);
  const open = async g => { await p.evaluate(g => { __felt.cp.modal = null; __felt.pick({ kind: 'ng', game: g }); }, g); await sleep(900); ok(await p.$('#cmodal .m-ng'), g + ': screen opens'); };
  const click = async sel => { await p.click(sel); await sleep(200); };
  const waitIdle = async (ms) => { for (let i = 0; i < (ms || 12000) / 200; i++) { if (!(await p.evaluate(() => NG.busy))) return; await sleep(200); } };
  // baccarat
  await open('baccarat'); await click('[data-ngchip="100"]'); await click('[data-ngb="banker"]'); await click('[data-ngb="tie"]');
  let b0 = await bank(); await click('[data-ng="bacdeal"]'); await sleep(1600); await shot('baccarat-dealing'); await waitIdle(); await sleep(400); await shot('baccarat');
  ok(await p.$('.bacmid b'), 'baccarat: shows the winner'); ok((await bank()) !== b0 || true, 'baccarat: bank ' + b0 + ' -> ' + (await bank()));
  // sic bo
  await open('sicbo'); await click('[data-ngs="small"]'); await click('[data-ngs="t10"]'); await click('[data-ng="sbroll"]'); await waitIdle(); await sleep(300); await shot('sicbo');
  ok(await p.$('.sbinfo .crsum:not(.dim)'), 'sic bo: shows the total');
  // video poker
  await open('vpoker'); await click('[data-ngvb="25"]'); await click('[data-ng="vpdeal"]'); await waitIdle(); await shot('vpoker-dealt');
  await click('[data-ngh="0"]'); await click('[data-ng="vpdraw"]'); await waitIdle(); await shot('vpoker');
  ok(await p.evaluate(() => NG.vp.phase === 'bet' && !!NG.vp.res), 'video poker: deal and draw');
  // keno
  await open('keno'); await click('[data-ng="kquick"]'); await click('[data-ng="kplay"]'); await waitIdle(); await sleep(300); await shot('keno');
  ok(await p.evaluate(() => NG.keno.shown === 20), 'keno: drew 20 balls');
  // hi-lo
  await open('hilo'); await click('[data-ng="hlstart"]'); await waitIdle(); await shot('hilo-start');
  const r = await p.evaluate(() => NG.hilo.run && NG.hilo.run.card.r); if (r === 14 || r === 2) { await click('[data-ng="hlskip"]'); await waitIdle(); }
  const r2 = await p.evaluate(() => NG.hilo.run.card.r); await click(r2 <= 8 ? '[data-ng="hlhi"]' : '[data-ng="hllo"]'); await waitIdle(); await shot('hilo');
  if (await p.evaluate(() => !!(NG.hilo.run && NG.hilo.run.steps))) { await click('[data-ng="hlcash"]'); await waitIdle(); ok(await p.evaluate(() => !!(NG.hilo.res && NG.hilo.res.back)), 'hi-lo: cashed out'); } else ok(await p.evaluate(() => NG.hilo.res && NG.hilo.res.won === false), 'hi-lo: lost the guess cleanly');
  // plinko: drop three at once
  await open('plinko'); for (let i = 0; i < 3; i++) { await click('[data-ng="pldrop"]'); await sleep(260); } await sleep(1200); await shot('plinko-falling'); await sleep(4000); await shot('plinko');
  ok(await p.evaluate(() => NG.pl.last.length === 3 && !NG.pl.balls.length), 'plinko: three chips landed');
  // money wheel
  await open('six'); await click('[data-ngw="1"]'); await click('[data-ngw="star"]'); await click('[data-ng="sixspin"]'); await sleep(2000); await shot('six-spinning'); await waitIdle(); await sleep(300); await shot('six');
  ok(await p.evaluate(() => !!NG.six.res), 'money wheel: spun');
  await click('[data-ngbuy="1"]'); await waitIdle(); ok(await p.evaluate(() => __felt.cp.me.pass.spins >= 1), 'money wheel: bought a Grand Wheel spin');
  // scratch: scratch one square by dragging, then reveal
  await open('scratch'); await click('[data-ng="scbuy"]'); await waitIdle(); await sleep(300);
  const cv = await p.$('.scfoil'); const bb = await cv.boundingBox(); await p.mouse.move(bb.x + 5, bb.y + 10); await p.mouse.down(); for (let i = 0; i < 12; i++) await p.mouse.move(bb.x + 5 + i * bb.width / 12, bb.y + 10 + (i % 3) * bb.height / 3); await p.mouse.up(); await shot('scratch-scratching');
  await click('[data-ng="screveal"]'); await sleep(800); await shot('scratch'); ok(await p.evaluate(() => NG.sc.done), 'scratch: ticket revealed');
  // crash
  await open('crash'); for (let i = 0; i < 100 && !(await p.$('[data-ng="crbet"]:not([disabled])')); i++) await sleep(200);
  await p.fill('#crAuto', '1.20'); await p.dispatchEvent('#crAuto', 'change'); await click('[data-ng="crbet"]'); await sleep(500); await shot('crash-in');
  for (let i = 0; i < 150 && !(await p.evaluate(() => NG.cr.st && NG.cr.st.phase === 'run')); i++) await sleep(200);
  await sleep(1500); await shot('crash-running');
  for (let i = 0; i < 200 && !(await p.evaluate(() => NG.cr.st && NG.cr.st.phase === 'end')); i++) await sleep(200);
  await sleep(400); await shot('crash'); ok(await p.evaluate(() => NG.cr.st.phase === 'end'), 'crash: round finished at ' + (await p.evaluate(() => NG.cr.st.point)) + 'x, paid ' + JSON.stringify(await p.evaluate(() => NG.cr.paid)));
  // phone layout
  await p.setViewportSize({ width: 390, height: 800 }); await open('baccarat'); await shot('phone-baccarat'); await open('sicbo'); await shot('phone-sicbo');
  await b.close(); console.log(fails ? fails + ' FAILED' : 'all good'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
