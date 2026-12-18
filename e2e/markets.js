// Chip Bank, FELT Exchange and Sportsbook over the real socket API, with the bank math checked.
// Server: FAIRPLAY_TEST=1 MARKETS_FAST=1 (a "day" is 4 s, sports slates take ~10 s). Usage: node e2e/markets.js http://localhost:3311
const { io } = require('socket.io-client');
const M = require('../src/markets.js');
const URL0 = process.argv[2] || 'http://localhost:3311';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
function client() { const s = io(URL0, { transports: ['websocket'] }); s.call = (ev, a) => new Promise(res => s.emit(ev, a, r => res(r || {}))); return new Promise(r => s.on('connect', () => r(s))); }
(async () => {
  const s = await client();
  const name = 'Mkt' + Math.floor(Math.random() * 99999);
  const me = await s.call('comp.signup', { name, pin: '1234' }); ok(!me.error, 'signed up ' + name + (me.error ? ' ' + me.error : ''));
  await s.call('test.grant', { chips: 100000 });
  let bank = (await s.call('comp.me')).player.bank; const B0 = bank; ok(bank >= 100000, 'granted 100,000 (bank ' + bank + ')');
  const lead0 = async () => ((await s.call('comp.leaders')).leaders || []).find(x => x.name === name);

  // ---- bank ----
  let v = await s.call('bank.move', { dir: 'in', amt: 20000 }); ok(v.ok && v.bal === 20000 && v.bank === B0 - 20000, 'deposit 20,000: vault ' + v.bal + ' bank ' + v.bank);
  ok(v.nextPay === M.interestOn(20000), 'next payout shows ' + v.nextPay);
  ok((await s.call('bank.move', { dir: 'out', amt: 999999 })).error, 'cannot withdraw more than the vault holds');
  ok((await s.call('bank.move', { dir: 'in', amt: 999999 })).error, 'cannot deposit more than the bank holds');
  const L = await lead0(); ok(!L || L.total === B0, 'leaderboard still counts vault chips (' + (L ? L.total : 'under the min') + ')');
  const me1 = await s.call('comp.me'); ok(me1.broke === false, 'not "broke" with chips in the vault');
  // two tabs racing a withdrawal can't both get it
  const s2 = await client(); const tk = me.token; if (tk) await s2.call('comp.auth', { token: tk });
  await sleep(4300);
  v = await s.call('bank.peek'); ok(v.paid === M.interestOn(20000) && v.bal === 20000 + v.paid, 'a day later: interest ' + v.paid + ', vault ' + v.bal);
  const before = v.bal;
  const both = await Promise.all([s.call('bank.move', { dir: 'out', amt: before }), s.call('bank.move', { dir: 'out', amt: before })]);
  ok(both.filter(x => x.ok).length === 1, 'double withdraw: only one succeeds');
  bank = (await s.call('comp.me')).player.bank; ok(bank === B0 - 20000 + before, 'bank after withdraw ' + bank);

  // ---- stocks ----
  const w = await s.call('st.watch', { on: true }); ok(w.P && Object.keys(w.P).length === M.STOCKS.length, 'exchange: ' + Object.keys(w.P || {}).join(' '));
  let b = await s.call('st.trade', { sym: 'FELT', act: 'buy', n: 10 }); ok(b.ok && b.bank === bank - b.chips && b.chips === M.buyCost(b.price, 10), 'bought 10 FELT at ' + b.price + ' for ' + b.chips);
  bank = b.bank; ok(b.me.hold.FELT && b.me.hold.FELT.n === 10, 'portfolio shows 10 FELT');
  ok((await s.call('st.trade', { sym: 'FELT', act: 'sell', n: 11 })).error, 'cannot sell shares you do not own');
  ok((await s.call('st.trade', { sym: 'NOPE', act: 'buy', n: 1 })).error, 'unknown stock refused');
  const sl = await s.call('st.trade', { sym: 'FELT', act: 'sell', n: 10 }); ok(sl.ok && sl.bank === bank + sl.chips && sl.chips === M.sellBack(sl.price, 10), 'sold 10 FELT at ' + sl.price + ' for ' + sl.chips);
  bank = sl.bank; ok(!sl.me.hold.FELT, 'FELT gone from the portfolio');

  // ---- sportsbook ----
  let st = await s.call('sb.watch', { on: true }); ok(st.games && st.games.length === 3, 'sportsbook: ' + (st.games || []).map(g => g.home + ' v ' + g.away).join(' | '));
  while (st.phase !== 'bet' || Date.now() - st.now + (st.now - st.t0) > M.SB.BET_MS - 2500) { await sleep(500); st = await s.call('sb.watch', { on: true }); if (st.phase === 'bet' && st.now - st.t0 < 2000) break; }
  const g0 = st.games[0], g2 = st.games[2];
  let r1 = await s.call('sb.bet', { g: 0, pick: 'home', amt: 500 }); ok(r1.ok && r1.bank === bank - 500, 'bet 500 on ' + g0.home + ' at ' + g0.odds.home);
  let r2 = await s.call('sb.bet', { g: 2, pick: 'draw', amt: 300 }); ok(r2.ok, 'bet 300 on a soccer draw at ' + g2.odds.draw);
  ok((await s.call('sb.bet', { g: 0, pick: 'draw', amt: 100 })).error, 'no draw bets in football');
  ok((await s.call('sb.bet', { g: 1, pick: 'over', amt: 5 })).error, 'refuses a 5-chip bet');
  bank = r2.bank;
  const paid = await new Promise(res => { s.once('sb.paid', res); setTimeout(() => res(null), 30000); });
  ok(paid && paid.stake === 800, 'settled: stake ' + (paid && paid.stake) + ' back ' + (paid && paid.back));
  if (paid) {
    const fin = await s.call('sb.watch', { on: true }), G = fin.games;
    const want = (G[0].res.h > G[0].res.a ? Math.floor(500 * g0.odds.home) : 0) + (G[2].res.h === G[2].res.a ? Math.floor(300 * g2.odds.draw) : 0);
    ok(paid.back === want, 'payout matches the final scores ' + G[0].res.h + '-' + G[0].res.a + ', ' + G[2].res.h + '-' + G[2].res.a + ' (' + want + ')');
    await sleep(300); const b2 = (await s.call('comp.me')).player.bank; ok(b2 === bank + paid.back, 'bank ' + b2);
  }
  s.close(); s2.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
