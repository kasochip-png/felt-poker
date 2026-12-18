// Phase 0: checks whether each legacy engine finding still reproduces against the current src/.
// Run: node audit/repro/phase0_engine.js   (pure engine, no server, no network)
'use strict';
const path = require('path');
const FE = require(path.join(__dirname, '../../src/engine.js'));
const CR = require(path.join(__dirname, '../../src/craps.js'));
const out = [];
const rec = (id, still, detail) => out.push({ id, reproduces: still, detail });
const C = (r, s) => ({ r, s: s || 's' });

// 1. pokerStart with a seat that lacks .stats
try {
  const P = FE.freshRoom('poker', 'PK', 'h0', 'P0', { startingStack: 1000, smallBlind: 5, bigBlind: 10 }, 0);
  P.seats[1] = FE.newSeat({ id: 'h1', name: 'P1', stack: 1000 });
  delete P.seats[1].stats;
  const r = FE.pokerStart(P, 0);
  rec('pokerStart-missing-stats', false, r.error ? 'returned error: ' + r.error : 'hand started, stats=' + JSON.stringify(P.seats[1].stats && P.seats[1].stats.hands));
} catch (e) { rec('pokerStart-missing-stats', true, e.constructor.name + ': ' + e.message); }

// 2/3. craps invalid dice and negative wager
const a = CR.roll(CR.blank(), { field: 100 }, [0, 7]);
rec('craps-invalid-dice', !a.error && a.back > 0, JSON.stringify({ error: a.error, back: a.back }));
const b = CR.roll(CR.blank(), { field: -500 }, [1, 2]);
rec('craps-negative-oneroll', b.back !== 0 || b.lines.length > 0, JSON.stringify({ back: b.back, lines: b.lines }));
const b2 = CR.roll({ pass: -500 }, {}, [3, 4]);
rec('craps-negative-line', b2.back !== 0, JSON.stringify({ back: b2.back }));

// 4. eval7 with too few cards
try { const v = FE.eval7([C(14), C(13, 'h')]); rec('eval7-under5', typeof v === 'number', 'returned ' + v); }
catch (e) { rec('eval7-under5', false, 'throws ' + e.message); }
try { const v = FE.eval7([C(14), C(14), C(14), C(14), C(14)]); rec('eval7-duplicate-cards', typeof v === 'number', 'five identical As returned ' + v + ' (' + FE.handName(v) + ')'); }
catch (e) { rec('eval7-duplicate-cards', false, 'throws ' + e.message); }

// 5. blackjack 1-deck duplicates mid-round (same harness as src/test-fixes.js)
let dups = 0;
for (let round = 0; round < 200; round++) {
  let st = FE.freshRoom('blackjack', 'BJ', 'h0', 'P0', { startingStack: 1000, minBet: 10, maxBet: 500, decks: 1 }, 0);
  for (let i = 1; i < 7; i++) st.seats[i] = FE.newSeat({ id: 'h' + i, name: 'P' + i, stack: 1000 });
  st = FE.bjStartBetting(st, 0).state; st.shoe = st.shoe.slice(0, 20);
  for (let i = 0; i < 7; i++) { FE.bjBet(st, i, 10); FE.bjReady(st, i); }
  FE.bjDeal(st, 0);
  let g = 0;
  while (st.phase === 'playing' && g++ < 200) {
    const t = st.turn, h = st.seats[t.seat].hands[t.hand];
    FE.bjAct(st, t.seat, FE.bjValue(h.cards).total < 19 ? 'hit' : 'stand', 0);
  }
  const seen = {}; const all = (st.dealer.cards || []).concat(...st.seats.map(z => z ? [].concat(...(z.hands || []).map(h => h.cards)) : []));
  all.forEach(c => { const k = c.r + c.s; if (seen[k]) dups++; seen[k] = 1; });
}
rec('bj-1deck-mid-round-duplicates', dups > 0, dups + ' duplicate cards in 200 rounds');

// 6. In-Between boundary duplicates: posts drawn, then the middle card; deck reshuffle between
let ibd = 0;
for (let t = 0; t < 500; t++) {
  const I = FE.freshRoom('inbetween', 'IB', 'h0', 'P0', { startingStack: 100000, ante: 10 }, 0);
  I.seats[1] = FE.newSeat({ id: 'h1', name: 'P1', stack: 100000 });
  FE.ibStart(I, 0);
  I.deck = I.deck.slice(0, (t % 4)); // force a boundary
  FE.ibTurn(I, I.ib.seat, 0);
  const lo = I.ib.lo, hi = I.ib.hi;
  if (lo.r !== hi.r) { const r = FE.ibAct(I, I.ib.seat, 'bet', 10, 0); const m = I.ib.mid; if (m && ((m.r === lo.r && m.s === lo.s) || (m.r === hi.r && m.s === hi.s))) ibd++; }
  if (lo.r === hi.r && lo.s === hi.s) ibd++;
}
rec('ib-boundary-duplicates', ibd > 0, ibd + ' duplicates in 500 boundary turns');

// 7. In-Between solo low-stack start
const I = FE.freshRoom('inbetween', 'IB', 'h0', 'P0', { startingStack: 1000, ante: 50 }, 0);
I.seats[1] = FE.newSeat({ id: 'h1', name: 'P1', stack: 49 });
const ir = FE.ibStart(I, 0);
rec('ib-low-stack-solo-start', !ir.error, JSON.stringify({ error: ir.error, phase: I.phase, pot: I.pot, active: FE.ibActive(I).length, seat1SittingOut: I.seats[1].sittingOut }));

// 8. NaN bets
let st = FE.freshRoom('blackjack', 'BJ', 'h0', 'P0', { startingStack: 1000, minBet: 10, maxBet: 500 }, 0);
st = FE.bjStartBetting(st, 0).state;
const nb = FE.bjBet(st, 0, NaN);
const P = FE.freshRoom('poker', 'PK', 'h0', 'P0', { startingStack: 1000, smallBlind: 5, bigBlind: 10 }, 0);
P.seats[1] = FE.newSeat({ id: 'h1', name: 'P1', stack: 1000 }); FE.pokerStart(P, 0);
const pr = FE.pokerAct(P, P.turnSeat, 'raise', NaN, 0);
const ser = JSON.stringify(P).includes('null') && /"(pot|stack|bet)":null/.test(JSON.stringify(P));
rec('nan-bets', !nb.error || !pr.error || ser, JSON.stringify({ bj: nb.error || 'accepted', poker: pr.error || 'accepted', nullInJson: ser }));

// 9. expert bot decision time
if (FE.botDecide || FE.pokerBot || FE.botAct) {
  const fn = FE.botDecide || FE.pokerBot || FE.botAct;
  rec('expert-bot-ms', null, 'bot fn present: ' + fn.name + ' (timing measured in Phase 1)');
}
console.log(JSON.stringify(out, null, 1));
