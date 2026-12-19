// Exchange v2 (candles, limit/stop orders, escrow in held) and the real-games sportsbook (injected games, bet, settle, push).
// Server: FAIRPLAY_TEST=1 MARKETS_FAST=1 SPORTS_REAL=0. Usage: node e2e/markets2.js http://localhost:3311
const { io } = require('socket.io-client');
const URL0 = process.argv[2] || 'http://localhost:3311';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
function client() { const s = io(URL0, { transports: ['websocket'] }); s.call = (ev, a) => new Promise(res => s.emit(ev, a, r => res(r || {}))); return new Promise(r => s.on('connect', () => r(s))); }
const ev = (id, t, state, h, a, odds, done) => ({ id, date: new Date(t).toISOString(), shortName: 'DAL @ PHI', status: { type: { state, completed: !!done, name: done ? 'STATUS_FINAL' : 'STATUS_SCHEDULED' } },
  competitions: [{ competitors: [{ homeAway: 'home', score: String(h), team: { displayName: 'Philadelphia Eagles', shortDisplayName: 'Eagles', abbreviation: 'PHI', color: '004c54' } }, { homeAway: 'away', score: String(a), team: { displayName: 'Dallas Cowboys', shortDisplayName: 'Cowboys', abbreviation: 'DAL', color: '002a5c' } }], odds: [odds] }] });
(async () => {
  const s = await client(); const name = 'Mk2' + Math.floor(Math.random() * 99999);
  ok(!(await s.call('comp.signup', { name, pin: '1234' })).error, 'signed up');
  await s.call('test.grant', { chips: 100000 });
  const me = async () => (await s.call('comp.me')).player;
  let bank = (await me()).bank;
  // ---- candles ----
  await s.call('st.watch', { on: true }); await sleep(2500);
  const ch = await s.call('st.chart', { sym: 'MOON', tf: '1m' }); ok(Array.isArray(ch.c) && ch.c.length >= 1 && ch.c[0].length === 6, 'MOON 1m candles: ' + (ch.c || []).length + ' ' + JSON.stringify((ch.c || [])[0]));
  // ---- limit buy: escrow, then fill when the price drops ----
  await s.call('test.px', { sym: 'TACO', px: 60 });
  let o = await s.call('st.order', { sym: 'TACO', type: 'buy', n: 100, px: 50 }); ok(o.ok && o.bank < bank && o.orders.length === 1, 'limit buy 100 TACO @ 50 placed, escrow ' + (bank - o.bank));
  const esc = bank - o.bank; bank = o.bank;
  ok((await s.call('st.order', { sym: 'TACO', type: 'buy', n: 1, px: 999 })).error, 'limit buy above the price refused');
  let p = await me(); ok(p.stats ? (p.stats.ordEsc === esc) : true, 'escrow counted in held');
  const filled = new Promise(r => s.once('st.filled', r));
  await s.call('test.px', { sym: 'TACO', px: 49 });
  const f = await Promise.race([filled, sleep(5000).then(() => null)]);
  ok(f && f.me.hold.TACO && f.me.hold.TACO.n === 100, 'order filled: own ' + (f && f.me.hold.TACO ? f.me.hold.TACO.n : 0) + ' TACO · ' + (f ? f.msgs.join('; ') : 'no fill'));
  ok(f && f.bank > bank, 'leftover escrow refunded (' + (f ? f.bank - bank : 0) + ')'); if (f) bank = f.bank;
  // ---- stop-loss + cancel ----
  o = await s.call('st.order', { sym: 'TACO', type: 'stop', n: 100, px: 40 }); ok(o.ok, 'stop-loss at 40 placed');
  ok((await s.call('st.order', { sym: 'TACO', type: 'sell', n: 1, px: 60 })).error, 'cannot sell more than you own across orders');
  const c = await s.call('st.cancel', { id: o.orders[0].id }); ok(c.ok && c.orders.length === 0, 'stop cancelled');
  o = await s.call('st.order', { sym: 'TACO', type: 'buy', n: 10, px: 30 }); const b0 = o.bank;
  const c2 = await s.call('st.cancel', { id: o.orders[0].id }); ok(c2.ok && c2.bank > b0, 'cancelling a buy gives the escrow back');
  await s.call('st.trade', { sym: 'TACO', act: 'sell', n: 100 });
  // ---- real sportsbook ----
  const T = Date.now() + 3 * 3600e3, od = { provider: { name: 'test' }, details: 'PHI -3', overUnder: 44, homeTeamOdds: { moneyLine: -150 }, awayTeamOdds: { moneyLine: 130 } };
  let B = await s.call('test.sbr', { lg: 'nfl', raw: [ev('t1', T, 'pre', 0, 0, od), ev('t2', T, 'pre', 0, 0, od)] });
  const E = B.events.find(e => e.id === 't1'); ok(E && E.open && E.odds.home > 1, 'real game on the board, odds ' + (E && E.odds.home));
  bank = (await me()).bank;
  let r = await s.call('sbr.bet', { ev: 't1', pick: 'home', amt: 1000, odds: E.odds.home }); ok(r.ok && r.bank === bank - 1000, 'bet 1,000 on the Eagles @ ' + E.odds.home);
  r = await s.call('sbr.bet', { ev: 't1', pick: 'sh', amt: 500, odds: 1.88, line: -3 }); ok(r.ok, 'bet 500 Eagles -3');
  r = await s.call('sbr.bet', { ev: 't2', pick: 'over', amt: 400, odds: 1.88, line: 44 }); ok(r.ok, 'bet 400 over 44 in game 2');
  ok((await s.call('sbr.bet', { ev: 't1', pick: 'home', amt: 100, odds: 9.99 })).error, 'stale odds refused');
  p = await me(); ok(!p.stats || p.stats.sbOpen === 1900, 'open stakes held: ' + (p.stats && p.stats.sbOpen));
  bank = p.bank;
  const paid = new Promise(res => s.once('sbr.paid', res));
  B = await s.call('test.sbr', { lg: 'nfl', raw: [ev('t1', T, 'post', 24, 21, od, true), ev('t2', T, 'post', 24, 20, od, true)] });
  const P = await Promise.race([paid, sleep(4000).then(() => null)]);
  const want = Math.floor(1000 * E.odds.home) + 500 + 400;   // win ML, push on -3 (won by 3), push on 44
  ok(P && P.back === want, 'settled: back ' + (P && P.back) + ' (want ' + want + ') · ' + (P ? P.list.map(x => x.title + ' ' + x.res).join(' | ') : ''));
  p = await me(); ok(p.bank === bank + want, 'bank paid ' + (p.bank - bank)); ok(!p.stats || !p.stats.sbOpen, 'nothing held after settling');
  ok((await s.call('sbr.bet', { ev: 't1', pick: 'home', amt: 100, odds: E.odds.home })).error, 'finished game closed for bets');
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
