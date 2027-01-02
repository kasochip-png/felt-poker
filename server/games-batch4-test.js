// Server test for batch 4 (Mines, Tower Climb, Dice, Dragon Tiger, Mississippi Stud).
// Plays full rounds through server/games.js with an in-memory bank and checks every chip adds up,
// that hidden boards/cards never reach the browser mid-game, and that a run survives a server restart.
// Usage: node server/games-batch4-test.js [rounds]
const G = require('../src/games.js');
const games = require('./games.js');
const ROUNDS = +process.argv[2] || 400;
let fails = 0; const ok = (c, m) => { if (!c) { console.log('FAIL ' + m); fails++; } return c; };
const pass = m => console.log('ok   ' + m);
const pick = a => a[Math.floor(Math.random() * a.length)];
const rint = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

// a bank that stores players the way Postgres does (every read and write goes through JSON)
function memStore() {
  const P = {};
  const cp = x => JSON.parse(JSON.stringify(x));
  return {
    P,
    make(id, bank) { P[id] = { id, name: id, bank, stats: {} }; },
    async get(id) { return P[id] ? cp(P[id]) : null; },
    async add(id, d) { const p = P[id]; if (!p || p.bank + d < 0) return null; p.bank += Math.round(d); return p.bank; },
    async stat(id, patch) { const p = P[id]; if (p) p.stats = Object.assign({}, p.stats, cp(patch)); }
  };
}
const io = { emit() {}, to() { return { emit() {} }; } };
const store = memStore();
let server = games({ io, store });
// a fresh connection each call, so the per-connection "slow down" timers never get in the way
function call(pid, ev, m) {
  const h = {}, sock = { pid, on: (e, f) => { h[e] = h[e] || f; }, join() {}, leave() {} };
  server.attach(sock);
  return new Promise(res => h[ev](m, r => res(r || {})));
}
const bankOf = pid => store.P[pid].bank;
const hidden = (r, keys) => !keys.some(k => JSON.stringify(r).includes('"' + k + '"'));

(async () => {
  /* ---------------- Mines ---------------- */
  {
    const pid = 'mines'; store.make(pid, 1e9); let led = bankOf(pid), runs = 0, cashed = 0, booms = 0, cleared = 0, leak = 0, wrong = 0;
    for (let i = 0; i < ROUNDS; i++) {
      const n = pick([1, 1, 3, 5, 10, 20, 24]), bet = rint(10, 5000);
      const st = await call(pid, 'g.mines', { act: 'start', mines: n, bet });
      if (!ok(!st.error && st.bank === led - bet, 'mines: start takes the bet (' + (st.error || st.bank) + ')')) break;
      led -= bet; runs++; if (!hidden(st, ['lay'])) leak++;
      const want = rint(1, 25 - n), tiles = [...Array(25).keys()].sort(() => Math.random() - 0.5); let done = false, safe = [];
      for (const t of tiles) {
        const r = await call(pid, 'g.mines', { act: 'pick', tile: t });
        if (r.error) { wrong++; done = true; break; }
        if (r.boom) { booms++; done = true; if (!(r.bank === led && r.lay.includes(t) && safe.every(s => !r.lay.includes(s)) && r.lay.length === n)) wrong++; break; }
        safe.push(t);
        if (r.cleared) { cleared++; done = true; const back = Math.floor(bet * G.minesMult(n, safe.length)); if (r.back !== back || r.bank !== led + back || safe.length !== 25 - n) wrong++; led += back; break; }
        if (!hidden(r, ['lay']) || r.bank !== led || r.run.picked.length !== safe.length || r.run.mult !== G.minesMult(n, safe.length)) { leak++; }
        if (safe.length >= want) break;
      }
      if (!done) { const c = await call(pid, 'g.mines', { act: 'cash' }); const back = Math.floor(bet * G.minesMult(n, safe.length)); cashed++; if (c.back !== back || c.bank !== led + back) wrong++; led += back; }
      if (store.P[pid].stats.mines) wrong++;
    }
    ok(!wrong && bankOf(pid) === led, 'mines: bank adds up (' + wrong + ' wrong)'); ok(!leak, 'mines: the board stays hidden until the run ends (' + leak + ' leaks)');
    if (!wrong && !leak) pass('mines: ' + runs + ' runs (' + cashed + ' cashed, ' + cleared + ' cleared the board, ' + booms + ' hit a mine), every chip adds up, board never sent early');
    ok((await call(pid, 'g.mines', { act: 'start', mines: 25, bet: 100 })).error && (await call(pid, 'g.mines', { act: 'start', mines: 3, bet: 5 })).error && (await call(pid, 'g.mines', { act: 'cash' })).error, 'mines: refuses 25 mines, a 5-chip bet and cashing with no run');
    const st = await call(pid, 'g.mines', { act: 'start', mines: 3, bet: 100 }); ok((await call(pid, 'g.mines', { act: 'cash' })).error, 'mines: no cash-out before the first tile');
    const again = await call(pid, 'g.mines', { act: 'start', mines: 3, bet: 100 }); ok(again.resumed && again.bank === st.bank, 'mines: starting again resumes without charging');
    await call(pid, 'g.mines', { act: 'pick', tile: store.P[pid].stats.mines.lay.includes(0) ? (store.P[pid].stats.mines.lay.includes(1) ? 2 : 1) : 0 }).then(r => { if (!r.boom) return call(pid, 'g.mines', { act: 'cash' }); });
  }

  /* ---------------- Tower Climb ---------------- */
  {
    const pid = 'tower'; store.make(pid, 1e9); let led = bankOf(pid), runs = 0, tops = 0, traps = 0, cashed = 0, wrong = 0, leak = 0;
    for (let i = 0; i < ROUNDS; i++) {
      const lv = pick(Object.keys(G.TOWER.LV)), bet = rint(10, 5000), doors = G.TOWER.LV[lv][0];
      const st = await call(pid, 'g.tower', { act: 'start', lv, bet });
      if (!ok(!st.error && st.bank === led - bet, 'tower: start takes the bet (' + (st.error || st.bank) + ')')) break;
      led -= bet; runs++; if (!hidden(st, ['lay', 'traps'])) leak++;
      const want = rint(1, 8); let floor = 0, done = false;
      while (floor < want) {
        const r = await call(pid, 'g.tower', { act: 'pick', door: rint(0, doors - 1) });
        if (r.error) { wrong++; done = true; break; }
        if (r.trap) { traps++; done = true; if (r.bank !== led || !r.traps.includes(r.door)) wrong++; break; }
        floor++;
        if (r.top) { tops++; done = true; const back = Math.floor(bet * G.towerMult(lv, 8)); if (floor !== 8 || r.back !== back || r.bank !== led + back) wrong++; led += back; break; }
        if (r.bank !== led || r.run.floor !== floor || JSON.stringify(r).includes('"lay"') || r.traps.includes(r.door)) leak++;
      }
      if (!done) { const c = await call(pid, 'g.tower', { act: 'cash' }); const back = Math.floor(bet * G.towerMult(lv, floor)); cashed++; if (c.back !== back || c.bank !== led + back) wrong++; led += back; }
      if (store.P[pid].stats.tower) wrong++;
    }
    ok(!wrong && bankOf(pid) === led, 'tower: bank adds up (' + wrong + ' wrong)'); ok(!leak, 'tower: traps stay hidden until you pass them (' + leak + ')');
    if (!wrong && !leak) pass('tower: ' + runs + ' climbs (' + cashed + ' cashed, ' + tops + ' reached the top, ' + traps + ' hit a trap), every chip adds up');
    ok((await call(pid, 'g.tower', { act: 'start', lv: 'insane', bet: 100 })).error && (await call(pid, 'g.tower', { act: 'start', lv: 'constructor', bet: 100 })).error, 'tower: refuses an unknown difficulty');
  }

  /* ---------------- Dice ---------------- */
  {
    const pid = 'dice'; store.make(pid, 1e9); let led = bankOf(pid), wins = 0, wrong = 0;
    for (let i = 0; i < ROUNDS * 5; i++) {
      const over = Math.random() < 0.5, target = rint(200, 9800) / 100, bet = rint(10, 5000);
      if (!G.diceOk(target, over)) continue;
      const r = await call(pid, 'g.dice', { over, target, bet });
      if (r.error) { wrong++; continue; }
      const win = over ? r.roll > target : r.roll < target, back = win ? Math.floor(bet * G.diceMult(target, over)) : 0;
      if (r.win !== win || r.back !== back || r.bank !== led - bet + back || r.roll < 0 || r.roll > 99.99) wrong++;
      led = r.bank; if (win) wins++;
    }
    ok(!wrong && bankOf(pid) === led, 'dice: bank adds up (' + wrong + ' wrong)'); if (!wrong) pass('dice: ' + ROUNDS * 5 + ' rolls (' + wins + ' wins), every chip adds up');
    ok((await call(pid, 'g.dice', { over: true, target: 99, bet: 100 })).error && (await call(pid, 'g.dice', { over: false, target: 'x', bet: 100 })).error, 'dice: refuses a 0.99% target and a bad number');
    ok(bankOf(pid) === led, 'dice: refused rolls cost nothing');
  }

  /* ---------------- Dragon Tiger ---------------- */
  {
    const pid = 'dt'; store.make(pid, 1e9); let led = bankOf(pid), wrong = 0, ties = 0;
    for (let i = 0; i < ROUNDS * 3; i++) {
      const bets = {}; bets[pick(['dragon', 'tiger'])] = rint(10, 5000); if (Math.random() < 0.5) bets.tie = rint(10, 500); if (Math.random() < 0.3) bets.suited = rint(10, 200);
      const stake = Object.values(bets).reduce((a, x) => a + x, 0), r = await call(pid, 'g.dragontiger', { bets });
      if (r.error) { wrong++; continue; }
      const s = G.dtSettle(bets, r.deal); if (s.back !== r.back || r.bank !== led - stake + s.back || r.bet !== stake) wrong++;
      if (s.win === 'tie') ties++; led = r.bank;
    }
    ok(!wrong && bankOf(pid) === led, 'dragon tiger: bank adds up (' + wrong + ' wrong)'); if (!wrong) pass('dragon tiger: ' + ROUNDS * 3 + ' deals (' + ties + ' ties), every chip adds up');
    ok((await call(pid, 'g.dragontiger', { bets: { dragon: 100, tiger: 100 } })).error && (await call(pid, 'g.dragontiger', { bets: { dragon: 5 } })).error && (await call(pid, 'g.dragontiger', { bets: {} })).error, 'dragon tiger: refuses both sides, a 5-chip bet and no bet');
  }

  /* ---------------- Mississippi Stud ---------------- */
  {
    const pid = 'ms'; store.make(pid, 1e9); let led = bankOf(pid), wrong = 0, leak = 0, folds = 0, paid = 0, hands = 0;
    for (let i = 0; i < ROUNDS; i++) {
      const ante = rint(10, 2000), d = await call(pid, 'g.mstud', { act: 'deal', ante });
      if (!ok(!d.error && d.bank === led - ante && d.run.hand.length === 2 && !d.run.shown.length, 'mississippi stud: deal takes the ante (' + (d.error || d.bank) + ')')) break;
      led -= ante; hands++; if (JSON.stringify(d).includes('"cards"')) leak++;
      let wager = ante, seen = d.run.hand.slice(), done = false;
      for (let st = 0; st < 3; st++) {
        if (Math.random() < 0.12) { const f = await call(pid, 'g.mstud', { act: 'fold' }); folds++; done = true; if (f.bank !== led || f.lost !== wager || JSON.stringify(f.cards.slice(0, 2 + st)) !== JSON.stringify(seen)) wrong++; break; }
        const x = rint(1, 3), r = await call(pid, 'g.mstud', { act: 'raise', x }); wager += ante * x; led -= ante * x;
        if (r.error) { wrong++; done = true; break; }
        if (st < 2) { seen.push(r.run.shown[st]); if (r.bank !== led || r.run.shown.length !== st + 1 || r.run.wager !== wager || JSON.stringify(r).includes('"cards"')) leak++; continue; }
        done = true; const s = G.msSettle(ante, [0, 0, 0], r.cards); const back = s.rank < 0 ? 0 : wager * (1 + G.MS.PAY[s.rank][1]);
        if (JSON.stringify(r.cards.slice(0, 4)) !== JSON.stringify(seen) || r.wager !== wager || r.back !== back || r.bank !== led + back) wrong++;
        led += back; if (back) paid++;
      }
      if (!done) wrong++;
      if (store.P[pid].stats.mstud) wrong++;
    }
    ok(!wrong && bankOf(pid) === led, 'mississippi stud: bank adds up (' + wrong + ' wrong)'); ok(!leak, 'mississippi stud: shared cards stay hidden until shown (' + leak + ')');
    if (!wrong && !leak) pass('mississippi stud: ' + hands + ' hands (' + folds + ' folds, ' + paid + ' paid or pushed), every chip adds up');
    // a raise you can't afford is refused and the hand waits for a fold
    store.make('poor', 30); const d = await call('poor', 'g.mstud', { act: 'deal', ante: 20 }), r = await call('poor', 'g.mstud', { act: 'raise', x: 3 });
    ok(d.bank === 10 && r.error && store.P.poor.stats.mstud && bankOf('poor') === 10, 'mississippi stud: refuses a raise you can’t afford and keeps the hand');
    const f = await call('poor', 'g.mstud', { act: 'fold' }); ok(f.folded && f.bank === 10 && !store.P.poor.stats.mstud, 'mississippi stud: folding then loses only the ante');
  }

  /* ---------------- a server restart in the middle of every game ---------------- */
  {
    const pid = 'restart'; store.make(pid, 100000);
    await call(pid, 'g.mines', { act: 'start', mines: 1, bet: 100 });
    const lay = store.P[pid].stats.mines.lay, safe = [...Array(25).keys()].filter(t => !lay.includes(t));
    await call(pid, 'g.mines', { act: 'pick', tile: safe[0] }); await call(pid, 'g.mines', { act: 'pick', tile: safe[1] });
    await call(pid, 'g.tower', { act: 'start', lv: 'easy', bet: 200 });
    const tlay = store.P[pid].stats.tower.lay; await call(pid, 'g.tower', { act: 'pick', door: [0, 1, 2, 3].find(x => !tlay[0].includes(x)) });
    await call(pid, 'g.mstud', { act: 'deal', ante: 50 }); await call(pid, 'g.mstud', { act: 'raise', x: 2 });
    const before = bankOf(pid);
    server = games({ io, store });   // the old server is gone; a new one starts from what was saved
    const pm = await call(pid, 'g.mines', { act: 'peek' }), pt = await call(pid, 'g.tower', { act: 'peek' }), ps = await call(pid, 'g.mstud', { act: 'peek' });
    ok(pm.run && pm.run.picked.length === 2 && pt.run && pt.run.floor === 1 && ps.run && ps.run.raises.length === 1 && ps.run.shown.length === 1, 'restart: every open run comes back as it was');
    const cm = await call(pid, 'g.mines', { act: 'cash' }), ct = await call(pid, 'g.tower', { act: 'cash' });
    const a = await call(pid, 'g.mstud', { act: 'raise', x: 1 }), b = await call(pid, 'g.mstud', { act: 'raise', x: 1 });
    const want = before + Math.floor(100 * G.minesMult(1, 2)) + Math.floor(200 * G.towerMult('easy', 1)) - 100 + b.back;
    ok(cm.back === Math.floor(100 * G.minesMult(1, 2)) && ct.back === Math.floor(200 * G.towerMult('easy', 1)) && a.run && b.wager === 250 && bankOf(pid) === want, 'restart: runs finish after the restart and pay exactly what they owe');
    if (!fails) pass('restart: open Mines, Tower and Mississippi Stud runs survive a server restart with no chips lost');
  }

  console.log(fails ? fails + ' FAILED' : 'all good'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
