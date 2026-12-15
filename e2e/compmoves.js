// Competitive blackjack and In-Between through server-run moves, plus card hiding. Usage: node e2e/compmoves.js URL
const { chromium } = require('playwright');
const URL0 = process.argv[2] || 'http://localhost:3999/';
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const browser = await chromium.launch(); let fails = 0;
  const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
  const ctx = await browser.newContext(); await ctx.addInitScript(() => localStorage.setItem('felt.grand', '5.0'));
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => { errs.push(e.message); console.log('PAGEERROR', e.message); });
  await p.goto(URL0 + '?classic&flat&as=Mv1'); await p.waitForSelector('#nameIn'); await p.fill('#nameIn', 'Mv1'); await p.click('#nameForm button');
  await p.waitForFunction(() => window.__felt && window.__felt.call); await sleep(500);
  const call = (ev, a) => p.evaluate(([ev, a]) => __felt.call(ev, a).then(r => r, e => ({ error: e.message })), [ev, a]);
  await call('comp.signup', { name: 'Mover' + Date.now().toString(36).slice(-4), pin: '1234' });
  // blackjack
  let c = await call('comp.create', { game: 'blackjack', stakes: 0, buyin: 500, solo: true }); ok(c.ok, 'blackjack table ' + (c.code || c.error));
  const get = code => p.evaluate(code => window.FELT_NET.call('get', 'rooms/' + code).then(d => d.data), code);
  let rounds = 0;
  for (let k = 0; k < 40 && rounds < 3; k++) {
    let r = await get(c.code); const i = r.seats.findIndex(s => s && !s.bot);
    if (r.phase === 'lobby' || r.phase === 'settled') await call('comp.move', { code: c.code, mv: 'start' });
    else if (r.phase === 'betting' && !r.seats[i].ready) await call('comp.move', { code: c.code, mv: 'bjbet', a: { amount: 10, ready: true } });
    else if (r.phase === 'playing' && r.turn.seat === i) {
      ok(r.shoe.every(x => x === null) && (!r.dealer.hole || r.dealer.cards[1] === null), 'shoe and dealer hole card are hidden');
      await call('comp.move', { code: c.code, mv: 'bj', a: { tid: r.turnId, type: 'stand' } });
    }
    if (r.phase === 'settled' && r.result) rounds = Math.max(rounds, r.round);
    await sleep(700);
  }
  const me1 = await call('comp.me', {}); ok(rounds >= 2, 'played blackjack rounds by moves: ' + rounds + ', on table ' + me1.onTables);
  const forged = await p.evaluate(async code => { const d = await window.FELT_NET.call('get', 'rooms/' + code); try { await window.FELT_NET.call('cas', { path: 'rooms/' + code, data: d.data, expect: d.data.rev }); return 'accepted'; } catch (e) { return e.message; } }, c.code);
  ok(/only change through moves/.test(forged), 'direct writes refused: ' + forged);
  await call('comp.move', { code: c.code, mv: 'leave' }); await sleep(800);
  // In-Between
  c = await call('comp.create', { game: 'inbetween', stakes: 0, buyin: 200, solo: true }); ok(c.ok, 'In-Between table ' + (c.code || c.error));
  let turns = 0;
  for (let k = 0; k < 40 && turns < 2; k++) {
    const r = await get(c.code); const i = r.seats.findIndex(s => s && !s.bot);
    if (r.phase === 'lobby') await call('comp.move', { code: c.code, mv: 'start' });
    else if (r.ib && r.ib.seat === i && !r.ib.outcome) { ok(r.deck.every(x => x === null), 'In-Between deck is hidden'); const res = await call('comp.move', { code: c.code, mv: 'ib', a: { tid: r.turnId, type: 'pass', amount: 0 } }); if (!res.error) turns++; }
    await sleep(700);
  }
  ok(turns >= 1, 'played In-Between turns by moves: ' + turns);
  ok(!errs.length, 'no page errors');
  await browser.close(); console.log(fails ? fails + ' FAILED' : 'all move checks passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
