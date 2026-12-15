// Soak test: many full bot-only games of every type through the real engine. Usage: node src/soak.js [tables] [hands]
const FE = require('./engine.js');
const TABLES = +process.argv[2] || 300, HANDS = +process.argv[3] || 200;
let fails = 0, stats = { pokerHands: 0, maxActsStreet: 0, maxRaisesStreet: 0, bjRounds: 0, ibTurns: 0, errors: {} };
const err = (k, m) => { stats.errors[k] = (stats.errors[k] || 0) + 1; if (stats.errors[k] <= 3) console.log('FAIL', k, m); fails++; };
const total = st => st.seats.reduce((a, s) => a + (s ? s.stack + (s.contributed || 0) * 0 : 0), 0);
function pokerTable(t) {
  let now = 1;
  const st = FE.freshRoom('poker', 'P' + t, 'h', null, { startingStack: 1000, smallBlind: 5, bigBlind: 10, botLevel: 'pros', botRebuy: true, comp: t % 2 === 0, stakes: 0, maxBuy: 1000 }, 0);
  st.seats[0] = null;
  const n = 2 + (t % 7);
  for (let i = 0; i < n; i++) st.seats[i] = (t % 3 === 0 ? FE.makeBot(st, 0, ['beginner', 'regular', 'expert'][i % 3]) : (FE.rotateBot(st, 0) || FE.makeBot(st, 0)));
  for (let h = 0; h < HANDS; h++) {
    const before = st.seats.reduce((a, s) => a + (s ? s.stack : 0), 0);
    const r = FE.pokerStart(st, now++); if (r.error) { err('start', r.error); return; }
    stats.pokerHands++;
    let acts = 0, street = st.bettingRound, streetActs = 0, guard = 0;
    while (st.phase === 'hand') {
      if (++guard > 400) { err('stuck', 'hand never ended ' + st.bettingRound); return; }
      if (st.runout) { FE.runoutStep(st, now++); continue; }
      if (st.bettingRound !== street) { street = st.bettingRound; streetActs = 0; }
      const i = st.turnSeat, d = FE.botDecide(st, i);
      if (!d) { err('nodecide', i); return; }
      let x = FE.pokerAct(st, i, d.type, d.amount, now++);
      if (x.error) { err('illegal', d.type + ' ' + x.error); const L = FE.legal(st, i); x = FE.pokerAct(st, i, L && L.canCheck ? 'check' : 'fold', 0, now++); }
      streetActs++; acts++;
      stats.maxActsStreet = Math.max(stats.maxActsStreet, streetActs);
      stats.maxRaisesStreet = Math.max(stats.maxRaisesStreet, st.raises || 0);
      if ((st.raises || 0) > FE.RAISE_CAP) err('cap', st.raises);
    }
    const after = st.seats.reduce((a, s) => a + (s ? s.stack : 0), 0);
    const rebuys = st.log.slice(-40).filter(l => /re-buys|sits down/.test(l)).length;
    if (after !== before && !rebuys) err('chips', before + ' -> ' + after);
    if (st.seats.some(s => s && s.stack < 0)) err('neg', '');
    if (!st.lastHand) err('recap', 'no lastHand');
  }
}
function bjTable(t) {
  let now = 1;
  const st = FE.freshRoom('blackjack', 'B' + t, 'h', null, { startingStack: 1000, minBet: 10, maxBet: 500, decks: 6, botLevel: 'mixed', botRebuy: true }, 0);
  st.seats[0] = null; for (let i = 0; i < 1 + t % 5; i++) st.seats[i] = FE.makeBot(st, 0);
  for (let h = 0; h < HANDS; h++) {
    FE.bjStartBetting(st, now++); const r = FE.bjDeal(st, now++); if (r.error) { err('bjdeal', r.error); return; }
    let g = 0;
    while (st.phase === 'playing') { if (++g > 100) { err('bjstuck', ''); return; } const i = st.turn.seat; const m = FE.bjBotMove(st, i) || 'stand'; const x = FE.bjAct(st, i, m, now++); if (x.error) { err('bjillegal', m + x.error); FE.bjAct(st, i, 'stand', now++); } }
    while (st.phase === 'dealer') { if (++g > 200) { err('bjdealer', ''); return; } FE.bjDealerStep(st, now++); }
    if (st.phase !== 'settled') err('bjphase', st.phase);
    stats.bjRounds++;
    if (st.seats.some(s => s && s.stack < 0)) err('bjneg', '');
  }
}
function ibTable(t) {
  let now = 1;
  const st = FE.freshRoom('inbetween', 'I' + t, 'h', null, { startingStack: 1000, ante: 10, botLevel: 'mixed', botRebuy: true }, 0);
  st.seats[0] = null; for (let i = 0; i < 2 + t % 5; i++) st.seats[i] = FE.makeBot(st, 0);
  const r = FE.ibStart(st, now++); if (r.error) { err('ibstart', r.error); return; }
  for (let k = 0; k < HANDS * 3; k++) {
    const before = st.seats.reduce((a, s) => a + (s ? s.stack : 0), 0) + st.pot + (st.house || 0);   // the house banks In-Between bets now
    if (st.phase === 'turn') { const i = st.ib.seat, d = FE.ibBotDecide(st, i), x = FE.ibAct(st, i, d.type, d.amount, now++); if (x.error) err('ibillegal', x.error); stats.ibTurns++; }
    else if (st.phase === 'reveal') FE.ibNext(st, now++);
    else { err('ibphase', st.phase); return; }
    const after = st.seats.reduce((a, s) => a + (s ? s.stack : 0), 0) + st.pot + (st.house || 0);
    if (after !== before && !/re-buys/.test(st.log[st.log.length - 1] + st.log[st.log.length - 2] + st.log[st.log.length - 3])) err('ibchips', before + ' ' + after);
    if (st.pot < 0 || st.seats.some(s => s && s.stack < 0)) err('ibneg', '');
  }
}
const t0 = Date.now();
for (let t = 0; t < TABLES; t++) { pokerTable(t); if (t % 3 === 0) bjTable(t); if (t % 3 === 0) ibTable(t); }
console.log(JSON.stringify(stats), 'in', ((Date.now() - t0) / 1000).toFixed(1) + 's');
console.log(fails ? 'FAILED ' + fails : 'ALL OK');
process.exit(fails ? 1 : 0);
