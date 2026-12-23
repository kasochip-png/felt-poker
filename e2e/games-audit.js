// Plays the house games in a real browser and checks that what you SEE matches what the server decided.
// Slots: the middle row shows the server's reels. Roulette: the pocket under the marker and the ball are the winning number.
// Craps: the die faces turned toward you are the server's dice. Every bank change matches the published payouts.
// Usage: node e2e/games-audit.js "URL?v5=1" OUTDIR [rounds]
const { chromium } = require('playwright'); const sleep = ms => new Promise(r => setTimeout(r, ms));
const URL0 = process.argv[2], OUT = process.argv[3] || '/tmp/games-audit', N = +process.argv[4] || 12; require('fs').mkdirSync(OUT, { recursive: true });
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1280, height: 760 } })).newPage(); await p.addInitScript(() => { try { localStorage.setItem('felt.cpbtns', '1'); } catch (e) {} });   // this test presses the panel's buttons; e2e/plates.js covers the ones on the table const errs = [];
  p.on('pageerror', e => { errs.push(e.message); console.log('PAGEERROR', e.message); });
  await p.goto(URL0); await p.waitForSelector('#czLoad.gone', { timeout: 90000, state: 'attached' });
  const close = async () => { for (let i = 0; i < 4; i++) { const x = await p.$('[data-grand="go"], #cmodal [data-c="close"], #czSheet [data-cz="back"], .czx'); if (!x) break; await x.click().catch(() => {}); await sleep(500); } };
  await close(); await sleep(1200);
  if (!(await p.$('#cName'))) await p.evaluate(() => { const b = document.querySelector('[data-cz="signin"]'); if (b) b.click(); });
  await p.waitForSelector('#cName'); await p.fill('#cName', 'Odds' + Math.floor(Math.random() * 9999)); await p.fill('#cPin', '1234'); await p.click('[data-cz="signup"]'); await sleep(2500); await close(); await sleep(1000);
  // record every server answer the page gets
  await p.evaluate(() => { window.G = __felt.games; });
  const bank = () => p.evaluate(() => __felt.cp.me.player.bank);
  const last = ev => p.evaluate(ev => ({ r: JSON.parse(JSON.stringify({ 'comp.slot': G.SL.res, 'comp.roulette': G.RLT.res, 'comp.craps': G.CRP.res }[ev])) }), ev);

  // ---------------- SLOTS ----------------
  await p.evaluate(() => __felt.pick({ kind: 'table', game: 'slots' })); await sleep(600);
  let slotBad = 0, slotMath = 0;
  for (let k = 0; k < N; k++) {
    const b0 = await bank(); await p.evaluate(() => G.slotPull()); await sleep(2400);
    await p.waitForFunction(() => G.SL.res && !G.SL.spinning, null, { timeout: 8000 }).catch(() => {}); const x = await last('comp.slot'), seen = await p.evaluate(() => [0, 1, 2].map(r => { const w = document.querySelector('#sreel' + r), wr = w.getBoundingClientRect(), mid = wr.top + wr.height / 2;
      const cells = [...w.querySelectorAll('.scell')], c = cells.find(c => { const q = c.getBoundingClientRect(); return q.top <= mid && q.bottom >= mid; }); return c ? c.innerHTML : null; }));
    const want = await p.evaluate(r => r.map(s => { const d = document.createElement('div'); d.innerHTML = G.SL_SYM[s]; return d.innerHTML; }), x.r.reels);
    if (seen.join() !== want.join()) { slotBad++; console.log('  slot shows', seen.map(h => (h || '').slice(0, 40)), 'server', x.r.reels); }
    const pay = await p.evaluate(r => G.slPay(r), x.r.reels); const b1 = await bank();
    if (x.r.win !== 10 * pay[0] || b1 !== b0 - 10 + x.r.win) { slotMath++; console.log('  slot bank', b0, b1, JSON.stringify(x.r)); }
    if (k === 0 || x.r.win) await p.screenshot({ path: OUT + '/slots-' + k + '.png' });
  }
  ok(!slotBad, 'slots: the middle row matched the server reels on ' + N + ' spins'); ok(!slotMath, 'slots: every payout and bank change matched the pay table');
  await close(); await sleep(400);

  // ---------------- ROULETTE ----------------
  await p.evaluate(() => __felt.pick({ kind: 'table', game: 'roulette' })); await sleep(600);
  let rlBad = 0, ballBad = 0, rlMath = 0, txtBad = 0;
  for (let k = 0; k < N; k++) {
    await p.evaluate(() => { G.RLT.bets = { 'n:17': 10, red: 20, d2: 10, c1: 10 }; G.render(); });
    const b0 = await bank(); await p.evaluate(() => G.rlSpin()); await sleep(4500); await p.waitForFunction(() => G.RLT.res && !G.RLT.spinning, null, { timeout: 8000 }).catch(() => {});
    const x = await last('comp.roulette');
    const v = await p.evaluate(() => { const ang = el => { const m = new DOMMatrix(getComputedStyle(el).transform); return Math.atan2(m.b, m.a) * 180 / Math.PI; };
      const d = ang(document.querySelector('.rldisc')), bl = ang(document.querySelector('.rlballw')), step = 360 / 37;
      // pocket i is drawn i*step clockwise from the top; after turning the disc by d it sits at i*step + d
      const top = ((Math.round(-d / step) % 37) + 37) % 37; const ball = ((Math.round((bl - d) / step) % 37) + 37) % 37;
      return { top: G.RL_ORDER[top], ball: G.RL_ORDER[ball], txt: (document.querySelector('.rlnum') || {}).textContent }; });
    if (v.top !== x.r.n) { rlBad++; console.log('  marker on', v.top, 'server', x.r.n); }
    if (v.ball !== x.r.n) { ballBad++; console.log('  ball in', v.ball, 'server', x.r.n); }
    if (String(v.txt).trim() !== String(x.r.n)) { txtBad++; }
    const want = await p.evaluate(n => { let back = 0; for (const [k, a] of Object.entries({ 'n:17': 10, red: 20, d2: 10, c1: 10 })) { const w = G.rlWin(k, n); if (w > 0) back += a * (w + 1); } return back; }, x.r.n);
    const b1 = await bank(); if (want !== x.r.win || b1 !== b0 - 50 + x.r.win) { rlMath++; console.log('  roulette bank', b0, b1, want, JSON.stringify(x.r)); }
    if (k < 2) await p.screenshot({ path: OUT + '/roulette-' + k + '.png' });
  }
  ok(!rlBad, 'roulette: the pocket under the marker was the winning number on ' + N + ' spins'); ok(!ballBad, 'roulette: the ball sat in the winning pocket');
  // Lightning mode: struck numbers light up, straight-ups pay 29 to 1 or the multiplier
  let ltBad = 0, ltSeen = 0;
  await p.evaluate(() => { G.RLT.mode = 'lightning'; G.render(); });
  for (let k = 0; k < Math.max(4, N / 2); k++) {
    await p.evaluate(() => { const b = {}; for (let n = 0; n <= 36; n += 3) b['n:' + n] = 10; G.RLT.bets = b; G.render(); });
    const b0 = await bank(); await p.evaluate(() => G.rlSpin()); await sleep(1200);
    const litShown = await p.evaluate(() => document.querySelectorAll('.rlx.lit').length);
    await sleep(3300); await p.waitForFunction(() => G.RLT.res && !G.RLT.spinning, null, { timeout: 8000 }).catch(() => {});
    const x = await last('comp.roulette'), lt = x.r.lightning || []; ltSeen += lt.length;
    if (litShown !== lt.filter(q => q.n % 3 === 0 || true).length) { ltBad++; console.log('  lit on board', litShown, 'server', JSON.stringify(lt)); }
    let want = 0; if (x.r.n % 3 === 0) { const hit = lt.find(q => q.n === x.r.n); want = 10 * ((hit ? hit.x : 29) + 1); }
    const b1 = await bank(); if (x.r.win !== want || b1 !== b0 - 130 + want) { ltBad++; console.log('  lightning pay', JSON.stringify(x.r), 'want', want, b0, b1); }
    if (k === 0) await p.screenshot({ path: OUT + '/roulette-lightning.png' });
  }
  ok(!ltBad && ltSeen > 0, 'roulette lightning: ' + ltSeen + ' struck numbers lit on the board and every straight-up paid 29 to 1 or its multiplier');
  await p.evaluate(() => { G.RLT.mode = 'classic'; G.RLT.lit = null; });
  ok(!txtBad, 'roulette: the big number shown was the winning number'); ok(!rlMath, 'roulette: payouts and bank changes matched');
  await close(); await sleep(400);

  // ---------------- CRAPS ----------------
  await p.evaluate(() => __felt.pick({ kind: 'table', game: 'craps' })); await sleep(900);
  let dieBad = 0, crMath = 0, sumBad = 0;
  for (let k = 0; k < N * 2; k++) {
    const before = await p.evaluate(() => JSON.parse(JSON.stringify(G.crState())));
    const bets = before.p ? { field: 10, place6: before.place6 ? 0 : 12, horn: k % 3 === 0 ? 20 : 0 } : { pass: 10, field: 10, hard6: before.hard6 ? 0 : 10, yo: 10, ce: k % 2 ? 10 : 0 };
    await p.evaluate(bt => { G.CRP.bets = {}; for (const k in bt) if (bt[k]) G.CRP.bets[k] = bt[k]; G.render(); }, bets);
    const b0 = await bank(); await p.evaluate(() => G.crRoll()); await sleep(1400); await p.waitForFunction(() => G.CRP.res && !G.CRP.rolling, null, { timeout: 8000 }).catch(() => {});
    const x = await last('comp.craps');
    const faces = await p.evaluate(() => [0, 1].map(i => { const cube = document.querySelector('#crDie' + i + ' .crcube'), M = new DOMMatrix(getComputedStyle(cube).transform);
      let best = null, bz = -9; cube.querySelectorAll('.crf').forEach(f => { const F = M.multiply(new DOMMatrix(getComputedStyle(f).transform)); const z = F.m33; if (z > bz) { bz = z; best = f; } });
      return best.querySelectorAll('b').length; }));
    if (faces.join() !== x.r.d.join()) { dieBad++; console.log('  dice show', faces, 'server', x.r.d); }
    const shown = await p.evaluate(() => (document.querySelector('.crsum') || {}).textContent); if (+shown !== x.r.d[0] + x.r.d[1]) sumBad++;
    const want = await p.evaluate(([before, bets, d]) => { const st = FELT_CRAPS.clean(before); FELT_CRAPS.LINE.forEach(k => st[k] += bets[k] || 0); const one = {}; FELT_CRAPS.ONE.forEach(k => one[k] = bets[k] || 0); return FELT_CRAPS.roll(st, one, d).back; }, [before, bets, x.r.d]);
    const tot = Object.values(bets).reduce((a, c) => a + c, 0), b1 = await bank();
    if (want !== x.r.back || b1 !== b0 - tot + x.r.back) { crMath++; console.log('  craps bank', b0, b1, want, JSON.stringify(x.r)); }
    if (k < 2) await p.screenshot({ path: OUT + '/craps-' + k + '.png' });
  }
  ok(!dieBad, 'craps: the die faces showing matched the server dice on ' + (N * 2) + ' rolls'); ok(!sumBad, 'craps: the total shown matched'); ok(!crMath, 'craps: payouts and bank changes matched the rules');
  await close();
  ok(errs.length === 0, 'no page errors');
  console.log(fails ? fails + ' FAILED' : 'ALL OK'); await b.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
