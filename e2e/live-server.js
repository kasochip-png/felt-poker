// Server checks for Lucky 10, Report a bug and the /bugs page, with no browser (Node 22's built-in WebSocket speaks socket.io).
// Usage: node e2e/live-server.js   (starts its own server on PORT, default 3331)
const { spawn } = require('child_process'), path = require('path'), fs = require('fs'), os = require('os');
const PORT = +process.env.PORT || 3331, KEY = 'testkey-' + Date.now(), BANK = path.join(os.tmpdir(), 'felt-live-' + Date.now() + '.json');
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
function sio() {
  const ws = new WebSocket('ws://localhost:' + PORT + '/socket.io/?EIO=4&transport=websocket'), evs = [], acks = new Map(); let id = 1, open;
  const ready = new Promise(r => open = r);
  ws.onmessage = e => { const s = String(e.data);
    if (s === '2') return ws.send('3');
    if (s.startsWith('0')) return ws.send('40');
    if (s.startsWith('40')) return open();
    if (s.startsWith('42')) { const a = JSON.parse(s.slice(2)); evs.push(a); return; }
    if (s.startsWith('43')) { const m = s.slice(2).match(/^(\d+)(.*)$/); const f = acks.get(+m[1]); if (f) { acks.delete(+m[1]); f(JSON.parse(m[2])[0]); } } };
  return { ready, evs, close: () => ws.close(), call: (ev, arg) => new Promise(r => { const n = id++; acks.set(n, r); ws.send('42' + n + JSON.stringify([ev, arg])); }), got: name => evs.filter(e => e[0] === name).map(e => e[1]) };
}
(async () => {
  // Lucky 10 always on for this run (window = whole hour), so a spin reports it
  const srv = spawn(process.execPath, [path.join(__dirname, '..', 'server', 'index.js')], { env: Object.assign({}, process.env, { PORT, BANK_FILE: BANK, ADMIN_KEY: KEY, LUCKY_MIN: '60', NOTICE: 'off', XP_WEEKEND: 'on' }), stdio: ['ignore', 'pipe', 'inherit'] });
  let log = ''; srv.stdout.on('data', d => { log += d; });
  for (let i = 0; i < 50 && !/listening/.test(log); i++) await sleep(100);
  try {
    const a = sio(); await a.ready; await sleep(300);
    const lk = a.got('felt.lucky')[0];
    ok(lk && lk.on === true && lk.ends > lk.now && lk.now > 0, 'Lucky 10 state arrives on connect: ' + JSON.stringify(lk));
    let r = await a.call('comp.bug', { text: 'hi' });
    ok(r && r.error, 'too-short bug report is refused');
    r = await a.call('comp.bug', { text: 'Cards did not show at blackjack table 3', where: '?v5=1 1366x768', name: 'Guest' });
    ok(r && r.ok, 'guest bug report is accepted');
    ok(/BUG REPORT/.test(log), 'bug report is written to the server log');
    for (let i = 0; i < 4; i++) await a.call('comp.bug', { text: 'more report text ' + i });
    r = await a.call('comp.bug', { text: 'sixth report this hour' });
    ok(r && r.error, 'sixth report in an hour is refused: ' + (r && r.error));
    let res = await fetch('http://localhost:' + PORT + '/bugs?key=' + KEY); const bugs = res.ok ? await res.json() : null;
    ok(Array.isArray(bugs) && bugs.length === 5 && bugs[bugs.length - 1].text.startsWith('Cards did not show'), '/bugs lists the reports, newest first');
    res = await fetch('http://localhost:' + PORT + '/bugs?key=wrong'); ok(res.status === 404, '/bugs with a wrong key is a 404');
    const name = 'Lk' + String(Date.now()).slice(-6);
    r = await a.call('comp.signup', { name, pin: '1234' }); ok(r && r.token, 'signed up ' + name);
    const s1 = await a.call('comp.slot', { bet: 1000 }); await sleep(700);
    r = await a.call('comp.slot', { bet: 1000 }); ok(s1 && r && r.bank === s1.bank - 1000 + r.win, '1,000-chip slot bet is taken at full size: ' + JSON.stringify(r && { before: s1 && s1.bank, bank: r.bank, win: r.win }));
    await sleep(700);
    r = await a.call('comp.slot', { bet: 10 }); ok(r && Array.isArray(r.reels) && r.lucky && r.lucky.on === true, 'slot spin during Lucky 10 reports it: ' + JSON.stringify(r && r.reels));
    // Online now list: a second player shows up in the first player's list, with a friend request flagged
    const b = sio(); await b.ready; const nb = 'On' + String(Date.now()).slice(-6);
    r = await b.call('comp.signup', { name: nb, pin: '1234' }); ok(r && r.token, 'signed up ' + nb);
    r = await a.call('comp.online', {}); const seen = r && r.players && r.players.find(p => p.name === nb);
    ok(seen && !seen.friend && !seen.wants && r.total >= 2, 'Online now lists the other player: ' + JSON.stringify(r && r.players));
    r = await b.call('comp.friend', { act: 'add', name }); ok(r && !r.error, 'second player sends a friend request');
    r = await a.call('comp.online', {}); ok(r.players.find(p => p.name === nb).wants === true, 'Online now marks who asked to be friends');
    r = await b.call('comp.online', {}); ok(r.players.find(p => p.name === name).asked === true, 'Online now marks a request you already sent');
    const g = sio(); await g.ready; r = await g.call('comp.online', {}); ok(r && r.error, 'signed-out guest gets no list');
    r = await a.call('comp.leaders', {}); ok(r && r.leaders.length >= 2 && r.leaders.every(x => x.total >= 5000), 'leaderboard lists only players with 5,000+ chips');
    r = await b.call('comp.craps', { bets: { hard8: 20, horn: 40 } });
    ok(r && r.bet === 60 && Array.isArray(r.d) && (r.state.hard8 === 20 || r.state.hard8 === 0), 'craps takes Hard 8 and Horn bets: ' + JSON.stringify(r && { d: r.d, back: r.back, st: r.state }));
    let wr = null; for (let i = 0; i < 40; i++) { await sleep(720); wr = await b.call('comp.war', { act: 'deal', bet: 25 }); if (wr && wr.outcome === 'tie') break; }
    ok(wr && ['win', 'lose', 'tie'].includes(wr.outcome) && wr.you >= 2 && wr.dealer <= 14, 'Casino War deals: ' + JSON.stringify(wr));
    if (wr && wr.outcome === 'tie') {
      r = await b.call('comp.war', { act: 'deal', bet: 25 }); ok(r && r.error, 'no new deal while a tie is waiting');
      const before = wr.bank; r = await b.call('comp.war', { act: 'surrender' }); ok(r && r.bank === before + 12, 'surrender gives half back: ' + JSON.stringify(r));
    }
    r = await b.call('comp.war', { act: 'war' }); ok(r && r.error, 'war with no tie is refused');
    await sleep(400); r = await b.call('comp.hilo', { act: 'start', bet: 50 }); ok(r && r.card >= 2 && r.card <= 14 && r.value === 50 && !r.done, 'Hi-Lo starts: ' + JSON.stringify(r));
    const hb = r.bank, hcard = r.card; await sleep(400); r = await b.call('comp.hilo', { act: 'cash' }); ok(r && r.error, 'no cash out before a right guess');
    await sleep(400); r = await b.call('comp.hilo', { act: hcard >= 8 ? 'lo' : 'hi' });
    ok(r && typeof r.right === 'boolean', 'Hi-Lo guess resolves: ' + JSON.stringify(r));
    if (r && r.right && !r.done) { const v = r.value; await sleep(400); r = await b.call('comp.hilo', { act: 'cash' }); ok(r && r.cashed === v && r.bank === hb + v, 'cash out pays what you hold'); }
    await sleep(700); let sc1 = await b.call('comp.scratch', { price: 100 }); ok(sc1 && sc1.cells && sc1.cells.length === 9 && sc1.price === 100, 'scratch-off ticket bought: ' + JSON.stringify(sc1));
    await sleep(700); let sc2 = await b.call('comp.scratch', { price: 100 }); ok(sc1 && sc2 && sc2.bank === sc1.bank - 100 + sc2.win, 'scratch-off charges the ticket and pays the win at once');
    r = await b.call('comp.scratch', { price: 100 }); ok(r && r.error, 'scratch-offs are rate limited');
    await sleep(700); r = await b.call('comp.scratch', { price: 7 }); ok(r && r.error, 'odd ticket price refused');
    r = await g.call('comp.scratch', { price: 100 }); ok(r && r.error, 'guests cannot buy scratch-offs');
    let rdh = null; for (let i = 0; i < 30; i++) { await sleep(450); rdh = await b.call('comp.reddog', { act: 'deal', bet: 10 }); if (rdh && !rdh.done) break; }
    ok(rdh && !rdh.done && rdh.spread >= 1, 'Red Dog deals a hand that waits for raise or stand: ' + JSON.stringify(rdh));
    if (rdh && !rdh.done) { await sleep(450); r = await b.call('comp.reddog', { act: 'deal', bet: 10 }); ok(r && r.error, 'no new Red Dog deal mid-hand');
      await sleep(450); r = await b.call('comp.reddog', { act: 'raise' }); ok(r && r.done && r.stake === 20 && r.bank === rdh.bank - 10 + r.back, 'Red Dog raise doubles the bet and settles: ' + JSON.stringify(r)); }
    await sleep(450); r = await b.call('comp.reddog', { act: 'stand' }); ok(r && r.error, 'stand with no hand is refused');
    await sleep(350); let pl1 = await b.call('comp.plinko', { bet: 10, rows: 12, risk: 'high' }); ok(pl1 && pl1.path && pl1.path.length === 12 && pl1.slot === pl1.path.reduce((x, y) => x + y, 0), 'Plinko drop follows its path: ' + JSON.stringify(pl1));
    await sleep(350); let pl2 = await b.call('comp.plinko', { bet: 10, rows: 8, risk: 'low' }); ok(pl1 && pl2 && pl2.bank === pl1.bank - 10 + pl2.win, 'Plinko charges the bet and pays the slot at once');
    await sleep(350); r = await b.call('comp.plinko', { bet: 10, rows: 9, risk: 'low' }); ok(r && r.error, 'odd Plinko row count refused');
    await sleep(400); let vp1 = await b.call('comp.vpoker', { act: 'deal', bet: 25 }); ok(vp1 && vp1.hand && vp1.hand.length === 5 && !vp1.done, 'video poker deals five: ' + JSON.stringify(vp1));
    await sleep(400); r = await b.call('comp.vpoker', { act: 'deal', bet: 25 }); ok(r && r.error, 'no new video poker deal before the draw');
    await sleep(400); r = await b.call('comp.vpoker', { act: 'draw', holds: [true, true, true, true, true] });
    ok(r && r.done && JSON.stringify(r.hand) === JSON.stringify(vp1.hand) && r.back === 25 * r.result.mult && r.bank === vp1.bank + r.back, 'holding all five keeps the hand and pays the table: ' + JSON.stringify(r));
    await sleep(750); let ba1 = await b.call('comp.baccarat', { bets: { banker: 100, tie: 10 } });
    ok(ba1 && ba1.player && ba1.banker && ba1.bet === 110 && ba1.back === (ba1.win === 'tie' ? 190 : ba1.win === 'banker' ? 195 : 0), 'baccarat deals and settles: ' + JSON.stringify(ba1 && { win: ba1.win, back: ba1.back }));
    await sleep(750); let ba2 = await b.call('comp.baccarat', { bets: { player: 25 } }); ok(ba1 && ba2 && ba2.bank === ba1.bank - 25 + ba2.back, 'baccarat charges and pays at once');
    await sleep(750); r = await b.call('comp.baccarat', { bets: { player: 5 } }); ok(r && r.error, 'baccarat minimum enforced');
    await sleep(750); let sb1 = await b.call('comp.sicbo', { bets: { big: 50, n6: 10 } });
    ok(sb1 && sb1.d && sb1.d.length === 3 && sb1.bet === 60 && sb1.back === require('../src/sicbo.js').settle({ big: 50, n6: 10 }, sb1.d), 'Sic Bo rolls and settles: ' + JSON.stringify(sb1 && { d: sb1.d, back: sb1.back }));
    await sleep(750); r = await b.call('comp.sicbo', { bets: { nope: 50 } }); ok(r && r.error, 'unknown Sic Bo bet refused');
    await sleep(650); let kn1 = await b.call('comp.keno', { bet: 10, picks: [1, 2, 3, 4, 5] });
    ok(kn1 && kn1.drawn && kn1.drawn.length === 20 && new Set(kn1.drawn).size === 20 && kn1.hits.every(n => kn1.drawn.includes(n)) && kn1.win === Math.floor(10 * kn1.mult), 'Keno draws 20 and pays the table: ' + JSON.stringify(kn1 && { hits: kn1.hits, win: kn1.win }));
    await sleep(650); r = await b.call('comp.keno', { bet: 10, picks: [1, 1] }); ok(r && r.error, 'Keno refuses repeated numbers');
    await sleep(450); let tc1 = await b.call('comp.tcp', { act: 'deal', ante: 10, pp: 10 });
    ok(tc1 && tc1.you && tc1.you.length === 3 && !tc1.dealer, 'Three Card Poker deals your three and hides the dealer: ' + JSON.stringify(tc1 && tc1.yourHand));
    await sleep(450); r = await b.call('comp.tcp', { act: 'deal', ante: 10 }); ok(r && r.error, 'Three Card Poker refuses a second deal mid-hand');
    await sleep(450); r = await b.call('comp.tcp', { act: 'fold' }); ok(r && r.outcome === 'fold' && r.dealer.length === 3 && r.bank === tc1.bank + r.ppWin, 'fold loses the ante and still pays Pair Plus: ' + JSON.stringify(r && { pp: r.ppWin, bank: r.bank }));
    await sleep(450); tc1 = await b.call('comp.tcp', { act: 'deal', ante: 10 }); await sleep(450); r = await b.call('comp.tcp', { act: 'play' });
    ok(r && ['win', 'lose', 'push', 'noqual'].includes(r.outcome) && r.bank === tc1.bank - 10 + r.back, 'play settles Ante and Play: ' + JSON.stringify(r && { o: r.outcome, back: r.back }));
    await sleep(450); let pg1 = await b.call('comp.paigow', { act: 'deal', bet: 20 }); ok(pg1 && pg1.you && pg1.you.length === 7 && pg1.house.length === 2, 'Pai Gow deals seven cards with a house-way split: ' + JSON.stringify(pg1 && { n: pg1.you && pg1.you.length, h: pg1.house }));
    await sleep(450); r = await b.call('comp.paigow', { act: 'deal', bet: 20 }); ok(r && r.error, 'Pai Gow refuses a second deal mid-hand');
    await sleep(450); r = await b.call('comp.paigow', { act: 'set', low: pg1.house }); ok(r && ['win', 'lose', 'push'].includes(r.outcome) && r.bank === pg1.bank + r.back && r.dealer.hi.length === 5 && r.you.lo.length === 2, 'Pai Gow settles the house-way split: ' + JSON.stringify(r && { o: r.outcome, back: r.back }));
    await sleep(450); r = await b.call('comp.paigow', { act: 'set', low: [0, 1] }); ok(r && r.error, 'Pai Gow refuses a set with no hand dealt');
    await sleep(450); r = await b.call('comp.paigow', { act: 'deal', bet: 25 }); ok(r && r.error, 'Pai Gow refuses a bet that isn’t on the list');
    await sleep(650); r = await b.call('comp.pulltab', { price: 10 }); ok(r && r.rows && r.rows.length === 5 && r.price === 10 && typeof r.win === 'number', 'pull tab sells a five-window ticket: ' + JSON.stringify(r && { w: r.win, l: r.line }));
    r = await b.call('comp.me', {}); ok(r && r.pass && r.pass.pity === 5, 'lucky box pity counter starts at 5: ' + JSON.stringify(r && r.pass && r.pass.pity));
    r = await b.call('comp.looks', { act: 'save', name: 'Fancy <b>', look: { body: 'b_sky' } }); ok(r && r.looks && r.looks.length === 1 && r.looks[0].name === 'Fancy b' && r.looks[0].look.body === 'b_sky', 'saves an outfit: ' + JSON.stringify(r && r.looks));
    r = await b.call('comp.looks', { act: 'save', look: { body: 'b_neon' } }); ok(r && r.looks.length === 2 && r.looks[1].look.body !== 'b_neon', 'a saved outfit can’t include items you don’t own');
    r = await b.call('comp.looks', { act: 'del', i: 0 }); ok(r && r.looks.length === 1, 'deletes an outfit');
    r = await b.call('comp.me', {}); ok(r && r.pass && r.pass.xp2 === true && r.pass.bonusXp === 1000, '2x XP weekend shows on the pass');
    { const x0 = r.pass.xp; b.evs.length = 0; await b.call('comp.darts', { game: 'darts', score: 60 }); await sleep(300); const xe = b.evs.filter(e => e[0] === 'comp.xp').pop(); ok(xe && xe[1].mult === 2 && xe[1].gain === 30 && xe[1].xp === x0 + 30, 'darts XP doubles on a 2x weekend: ' + JSON.stringify(xe && xe[1])); }
    await sleep(650); r = await b.call('comp.pulltab', { price: 7 }); ok(r && r.error, 'pull tabs refuse a price that isn’t on the list');
    await sleep(1600); r = await b.call('comp.roulette', { bets: [{ k: 'n', n: 37, amt: 10 }, { k: 'red', amt: 10 }], wheel: 'us' }); ok(r && r.wheel === 'us' && r.n >= 0 && r.n <= 37, 'American roulette takes a bet on 00: ' + JSON.stringify(r && { n: r.n, w: r.win }));
    await sleep(1600); r = await b.call('comp.roulette', { bets: [{ k: 'n', n: 37, amt: 10 }], wheel: 'eu' }); ok(r && r.error, 'European roulette refuses 00');
    await sleep(1600); r = await b.call('comp.roulette', { bets: [{ k: 'n', n: 7, amt: 10 }], wheel: 'lightning' }); ok(r && Array.isArray(r.lit) && r.lit.length >= 1 && r.lit.length <= 5, 'Lightning roulette strikes 1 to 5 numbers: ' + JSON.stringify(r && r.lit));
    await sleep(1600); r = await b.call('comp.roulette', { bets: [{ k: 'n', n: 7, amt: 2000 }], wheel: 'lightning' }); ok(r && r.error, 'Lightning caps each number at 1,000');
    await sleep(1200); r = await b.call('comp.craps', { bets: { buy4: 10, lay10: 20 } }); ok(r && r.state && r.bet === 30 && 'buy4' in r.state && 'lay10' in r.state, 'craps takes Buy and Lay bets: ' + JSON.stringify(r && { s: r.sum, st: r.state && { p: r.state.p, b4: r.state.buy4, l10: r.state.lay10 } }));
    await sleep(450); let lr1 = await b.call('comp.lir', { act: 'deal', bet: 10 }); ok(lr1 && lr1.you.length === 3 && lr1.board.length === 0 && lr1.up.join() === 'true,true,true', 'Let It Ride deals three and hides the shared cards');
    await sleep(450); r = await b.call('comp.lir', { act: 'pull' }); ok(r && r.step === 2 && r.board.length === 1 && r.up[0] === false && r.bank === lr1.bank + 10, 'pulling bet 1 gives it back and shows a shared card');
    await sleep(450); r = await b.call('comp.lir', { act: 'ride' }); ok(r && r.done && r.board.length === 2 && r.riding === 2 && r.bank === lr1.bank + 10 + r.back && r.back === (r.mult ? 2 * 10 * (r.mult + 1) : 0), 'riding bets 2 and 3 settle by the pay table: ' + JSON.stringify(r && { n: r.name, back: r.back }));
    await sleep(450); let ut1 = await b.call('comp.uth', { act: 'deal', ante: 10 }); ok(ut1 && ut1.you.length === 2 && ut1.board.length === 0 && !ut1.dealer, 'Ultimate Hold\'em deals two and hides the dealer');
    await sleep(450); r = await b.call('comp.uth', { act: 'fold' }); ok(r && r.error, 'no folding before the river');
    await sleep(450); r = await b.call('comp.uth', { act: 'check' }); ok(r && r.step === 1 && r.board.length === 3, 'check shows the flop');
    await sleep(450); r = await b.call('comp.uth', { act: 'play4' }); ok(r && r.error, '4x is only before the flop');
    await sleep(450); r = await b.call('comp.uth', { act: 'play2' }); ok(r && r.done && r.board.length === 5 && r.dealer.length === 2 && r.bank === ut1.bank - 20 + r.back, 'Play 2x settles the hand: ' + JSON.stringify(r && { o: r.outcome, back: r.back }));
    { const me0 = await b.call('comp.me', {}); r = await b.call('comp.spin', {});
      if (r && !r.error) ok(r.prize === r.base * r.super && r.super >= 1 && r.super <= 5 && r.superIn === (me0.superIn === 1 ? 5 : me0.superIn - 1), 'wheel spin counts toward the Super Spin: ' + JSON.stringify({ was: me0.superIn, now: r.superIn, x: r.super }));
      else ok(r && /recharging/.test(r.error), 'wheel refuses while recharging'); }
    await sleep(250); let ch1 = await b.call('comp.crash', { act: 'start', bet: 10, auto: 0 }); ok(ch1 && ch1.state === 'flight' && ch1.bet === 10, 'Crash launches');
    await sleep(250); r = await b.call('comp.crash', { act: 'start', bet: 10 }); ok(r && (r.error || r.state), 'Crash refuses a second launch mid-flight or the first already crashed');
    await sleep(250); r = await b.call('comp.crash', { act: 'cash' }); ok(r && (r.state === 'cashed' && r.win === Math.floor(10 * r.m) && r.bank === ch1.bank + r.win || r.state === 'crashed' || r.error), 'Crash cash-out pays bet times the multiplier: ' + JSON.stringify(r && { s: r.state, m: r.m }));
    // idea #208: daily loss limit (set, raise waits a day, lower is instant, then roulette stops once you're down that much)
    r = await b.call('comp.limit', { set: 1000 }); ok(r && r.n === 1000 && !r.pend, 'loss limit set at once: ' + JSON.stringify(r));
    r = await b.call('comp.limit', { set: 5000 }); ok(r && r.n === 1000 && r.pend && r.pend.n === 5000, 'raising the loss limit waits 24 hours');
    r = await b.call('comp.limit', { set: 100 }); ok(r && r.n === 100 && !r.pend, 'lowering the loss limit works at once and cancels the raise');
    { let stopped = null, down = 0;
      for (let k = 0; k < 12 && !stopped; k++) { await sleep(1600); const x = await b.call('comp.roulette', { bets: [{ k: 'n', n: 17, amt: 100 }] }); if (x && x.limit) stopped = x; }
      ok(stopped && /daily loss limit/.test(stopped.error), 'roulette stops at the daily loss limit: ' + JSON.stringify(stopped && stopped.error));
      r = await b.call('comp.limit', {}); ok(r && r.left === 0 && r.down >= 100, 'limit shows nothing left today: ' + JSON.stringify(r));
      await sleep(450); const w = await b.call('comp.war', { act: 'deal', bet: 10 }); ok(w && w.limit, 'other games stop too');
      r = await b.call('comp.limit', { set: 0 }); ok(r && r.n === 100 && r.pend && r.pend.n === 0, 'turning the limit off waits 24 hours'); }
    b.close(); g.close();
    a.close();
  } catch (e) { ok(false, 'threw ' + e.message); }
  srv.kill(); try { fs.unlinkSync(BANK); } catch (e) {}
  console.log(fails ? fails + ' FAILED' : 'ALL LIVE-SERVER CHECKS PASSED'); process.exit(fails ? 1 : 0);
})();
