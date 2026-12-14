// FELT new casino games: shared, pure rules used by the server (real bank) and the browser (fun chips, payout tables).
// Every game takes rnd(n) -> a uniform whole number from 0 to n-1 (crypto on the server).
// Odds are the real casino ones unless a comment says otherwise; src/games-test.js checks every return-to-player number.
(function (root) {
  var SUITS = ['s', 'h', 'd', 'c'];
  function shoe(decks) { var a = []; for (var d = 0; d < decks; d++) for (var s = 0; s < 4; s++) for (var r = 2; r <= 14; r++) a.push({ r: r, s: SUITS[s] }); return a; }
  // draw k cards from a fresh shoe without replacement (partial Fisher-Yates)
  function draw(decks, k, rnd) { var a = shoe(decks), out = []; for (var i = 0; i < k; i++) { var j = i + rnd(a.length - i), t = a[i]; a[i] = a[j]; a[j] = t; out.push(a[i]); } return out; }
  function clampBet(v, min, max) { v = Math.round(+v || 0); return v < 0 ? -1 : v === 0 ? 0 : v < min ? -1 : v > max ? -1 : v; }

  /* ===================== BACCARAT (Punto Banco, 8 decks) =====================
     Player pays 1 to 1. Banker pays 0.95 to 1 (5% commission). Tie pays 8 to 1, and Player/Banker bets push on a tie.
     Player Pair / Banker Pair (first two cards same rank) pay 11 to 1.
     Third cards: a natural 8 or 9 on either side stands both. Player draws on 0-5 and stands on 6-7.
     If the Player stood, the Banker draws on 0-5. If the Player drew a third card, the Banker follows the standard tableau. */
  var BAC = { MIN: 10, MAX: 1000000, KINDS: ['player', 'banker', 'tie', 'ppair', 'bpair'] };
  function bacVal(c) { return c.r >= 10 && c.r <= 13 ? 0 : c.r === 14 ? 1 : c.r; }
  function bacTotal(h) { var t = 0; for (var i = 0; i < h.length; i++) t += bacVal(h[i]); return t % 10; }
  function bankerDraws(b, p3) {   // p3 = value of the Player's third card, or -1 if the Player stood
    if (p3 < 0) return b <= 5;
    if (b <= 2) return true;
    if (b === 3) return p3 !== 8;
    if (b === 4) return p3 >= 2 && p3 <= 7;
    if (b === 5) return p3 >= 4 && p3 <= 7;
    if (b === 6) return p3 === 6 || p3 === 7;
    return false;
  }
  // deal from 6 cards drawn off a fresh 8-deck shoe: P1 B1 P2 B2 then third cards as needed
  function bacDeal(rnd) {
    var c = draw(8, 6, rnd), k = 4, P = [c[0], c[2]], B = [c[1], c[3]], pt = bacTotal(P), bt = bacTotal(B);
    if (pt < 8 && bt < 8) {
      var p3 = -1;
      if (pt <= 5) { P.push(c[k++]); p3 = bacVal(P[2]); }
      if (bankerDraws(bt, p3)) B.push(c[k++]);
    }
    pt = bacTotal(P); bt = bacTotal(B);
    return { P: P, B: B, pt: pt, bt: bt, win: pt > bt ? 'player' : bt > pt ? 'banker' : 'tie', ppair: P[0].r === P[1].r, bpair: B[0].r === B[1].r };
  }
  // bets: {player, banker, tie, ppair, bpair}; returns chips paid back (stake + winnings) per bet and in total
  function bacSettle(bets, d) {
    var back = 0, lines = [];
    function pay(k, amt, back1) { if (!amt) return; back += back1; lines.push({ k: k, amt: amt, back: back1 }); }
    pay('player', bets.player, d.win === 'player' ? bets.player * 2 : d.win === 'tie' ? bets.player : 0);
    pay('banker', bets.banker, d.win === 'banker' ? bets.banker + Math.floor(bets.banker * 0.95) : d.win === 'tie' ? bets.banker : 0);
    pay('tie', bets.tie, d.win === 'tie' ? bets.tie * 9 : 0);
    pay('ppair', bets.ppair, d.ppair ? bets.ppair * 12 : 0);
    pay('bpair', bets.bpair, d.bpair ? bets.bpair * 12 : 0);
    return { back: back, lines: lines };
  }

  /* ===================== SIC BO (three dice) =====================
     Small 4-10 / Big 11-17 pay 1 to 1, lose on any triple. Odd / Even pay 1 to 1, lose on any triple.
     Totals: 4 or 17 pay 60, 5 or 16 pay 30, 6 or 15 pay 17, 7 or 14 pay 12, 8 or 13 pay 8, 9-12 pay 6 (the generous Atlantic City table).
     Single number: 1 to 1 per die showing it (3 to 1 if all three). Specific double 11 to 1. Any triple 30 to 1.
     Specific triple 180 to 1. Two-dice combination (e.g. 1 and 3) 6 to 1. */
  var SICBO = { MIN: 10, MAX: 1000000, TOTAL: { 4: 60, 5: 30, 6: 17, 7: 12, 8: 8, 9: 6, 10: 6, 11: 6, 12: 6, 13: 8, 14: 12, 15: 14, 16: 18, 17: 50 } };
  // a bet key: small, big, odd, even, anytriple, t4..t17 (total), n1..n6 (single), d1..d6 (double), r1..r6 (triple), c12..c56 (combo)
  function sbValid(k) { return /^(small|big|odd|even|anytriple|t(4|5|6|7|8|9|1[0-7])|n[1-6]|d[1-6]|r[1-6]|c[1-6][1-6])$/.test(k) && (k[0] !== 'c' || k.length !== 3 || +k[1] < +k[2]); }
  // multiplier "to 1" won by a key for dice d (0 = lose); a single-number bet returns its count
  function sbWins(k, d) {
    var s = d[0] + d[1] + d[2], tri = d[0] === d[1] && d[1] === d[2], cnt = function (n) { return (d[0] === n) + (d[1] === n) + (d[2] === n); };
    if (k === 'small') return !tri && s >= 4 && s <= 10 ? 1 : 0;
    if (k === 'big') return !tri && s >= 11 && s <= 17 ? 1 : 0;
    if (k === 'odd') return !tri && s % 2 === 1 ? 1 : 0;
    if (k === 'even') return !tri && s % 2 === 0 ? 1 : 0;
    if (k === 'anytriple') return tri ? 30 : 0;
    var t = k[0], n = +k.slice(1);
    if (t === 't') return s === n ? SICBO.TOTAL[n] : 0;
    if (t === 'n') { var c = cnt(n); return c === 3 ? 3 : c; }
    if (t === 'd') return cnt(n) >= 2 ? 11 : 0;
    if (t === 'r') return cnt(n) === 3 ? 180 : 0;
    if (t === 'c') { var a = +k[1], b = +k[2]; return cnt(a) >= 1 && cnt(b) >= 1 ? 6 : 0; }
    return 0;
  }
  function sbRoll(rnd) { return [1 + rnd(6), 1 + rnd(6), 1 + rnd(6)]; }
  function sbSettle(bets, d) { var back = 0, lines = []; for (var k in bets) { var a = bets[k]; if (!a) continue; var x = sbWins(k, d), b = x ? a * (x + 1) : 0; back += b; lines.push({ k: k, amt: a, back: b }); } return { back: back, lines: lines }; }

  /* ===================== VIDEO POKER: Jacks or Better, full-pay 9/6 (99.54% with perfect play) ===================== */
  var VP = { BETS: [5, 10, 25, 50, 100, 250, 500, 1000, 5000, 25000, 100000],
    PAY: [['Royal Flush', 800], ['Straight Flush', 50], ['Four of a Kind', 25], ['Full House', 9], ['Flush', 6], ['Straight', 4], ['Three of a Kind', 3], ['Two Pair', 2], ['Jacks or Better', 1]] };
  // returns index into VP.PAY, or -1 for no win
  function vpRank(h) {
    var rs = h.map(function (c) { return c.r; }).sort(function (a, b) { return a - b; }), cnt = {}, i;
    for (i = 0; i < 5; i++) cnt[rs[i]] = (cnt[rs[i]] || 0) + 1;
    var groups = Object.keys(cnt).map(function (r) { return [cnt[r], +r]; }).sort(function (a, b) { return b[0] - a[0] || b[1] - a[1]; });
    var flush = h.every(function (c) { return c.s === h[0].s; });
    var uniq = groups.length === 5, wheel = uniq && rs[4] === 14 && rs[0] === 2 && rs[3] === 5, straight = uniq && (rs[4] - rs[0] === 4 || wheel);
    if (straight && flush) return rs[0] === 10 ? 0 : 1;
    if (groups[0][0] === 4) return 2;
    if (groups[0][0] === 3 && groups[1][0] === 2) return 3;
    if (flush) return 4;
    if (straight) return 5;
    if (groups[0][0] === 3) return 6;
    if (groups[0][0] === 2 && groups[1][0] === 2) return 7;
    if (groups[0][0] === 2 && groups[0][1] >= 11) return 8;
    return -1;
  }
  // a whole hand from one fresh deck: the 5 dealt cards plus the 5 replacements, in order (replacements are used left to right)
  function vpDeck(rnd) { return draw(1, 10, rnd); }
  function vpDraw(deck, hold) { var h = deck.slice(0, 5), k = 5; for (var i = 0; i < 5; i++) if (!hold[i]) h[i] = deck[k++]; return h; }
  function vpPays(h, bet) { var i = vpRank(h); return { i: i, name: i >= 0 ? VP.PAY[i][0] : '', back: i >= 0 ? bet * VP.PAY[i][1] : 0 }; }

  /* ===================== KENO: pick 1-10 of 80, 20 balls drawn ===================== */
  // paytable "pays for 1": KENO.PAY[spots][hits]; tuned so every spot count returns about 92-95% (checked by games-test.js)
  var KENO = { MIN: 10, MAX: 100000, PAY: {
    1: [0, 3.8],
    2: [0, 1, 9],
    3: [0, 0, 3, 38],
    4: [0, 0, 1.5, 7, 100],
    5: [0, 0, 1, 3, 14, 400],
    6: [0, 0, 0, 2, 8, 80, 1500],
    7: [0, 0, 0, 1, 3, 20, 400, 6500],
    8: [0, 0, 0, 0, 3, 13, 85, 1000, 20000],
    9: [0, 0, 0, 0, 2, 6, 40, 250, 3000, 40000],
    10: [2, 0, 0, 0, 0, 3, 24, 140, 1000, 5000, 100000]
  } };
  function kenoDraw(rnd) { var a = []; for (var i = 1; i <= 80; i++) a.push(i); for (i = 0; i < 20; i++) { var j = i + rnd(80 - i), t = a[i]; a[i] = a[j]; a[j] = t; } return a.slice(0, 20); }
  function kenoPays(picks, balls, bet) { var hit = 0; for (var i = 0; i < picks.length; i++) if (balls.indexOf(picks[i]) >= 0) hit++; var x = (KENO.PAY[picks.length] || [])[hit] || 0; return { hits: hit, mult: x, back: Math.floor(bet * x) }; }
  function kenoValid(p) { if (!Array.isArray(p) || p.length < 1 || p.length > 10) return false; var seen = {}; for (var i = 0; i < p.length; i++) { var n = p[i]; if (!(Number.isInteger(n) && n >= 1 && n <= 80) || seen[n]) return false; seen[n] = 1; } return true; }

  /* ===================== HI-LO card streak =====================
     One card shows. Guess whether the next is Higher-or-same or Lower-or-same (Aces high, 2 low), each card from a fresh deck.
     Every right guess multiplies your stake by 0.97 / chance, so each guess returns 97%. Cash out any time. */
  var HILO = { MIN: 10, MAX: 1000000, EDGE: 0.97, MAXSTEPS: 25 };
  function hiloP(r, dir) { return dir === 'hi' ? (15 - r) / 13 : (r - 1) / 13; }   // r 2..14: chance next rank >= r (hi) or <= r (lo)
  function hiloMult(r, dir) { var p = hiloP(r, dir); return p >= 1 ? 1 : Math.floor(HILO.EDGE / p * 100) / 100; }
  function hiloCard(rnd) { var c = rnd(52); return { r: 2 + (c % 13), s: SUITS[c / 13 | 0] }; }
  function hiloOk(prev, next, dir) { return dir === 'hi' ? next.r >= prev.r : next.r <= prev.r; }

  /* ===================== PLINKO =====================
     The chip bounces left or right at every row (50/50), landing in slot = number of right bounces. Multipliers are the
     well-known 8/12/16-row tables; every one returns 98.9-99.2%. */
  var PLINKO = { MIN: 10, MAX: 100000, ROWS: [8, 12, 16], RISK: ['low', 'medium', 'high'], M: {
    8: { low: [5.6, 2.1, 1.1, 1, 0.5, 1, 1.1, 2.1, 5.6], medium: [13, 3, 1.3, 0.7, 0.4, 0.7, 1.3, 3, 13], high: [29, 4, 1.5, 0.3, 0.2, 0.3, 1.5, 4, 29] },
    12: { low: [10, 3, 1.6, 1.4, 1.1, 1, 0.5, 1, 1.1, 1.4, 1.6, 3, 10], medium: [33, 11, 4, 2, 1.1, 0.6, 0.3, 0.6, 1.1, 2, 4, 11, 33], high: [170, 24, 8.1, 2, 0.7, 0.2, 0.2, 0.2, 0.7, 2, 8.1, 24, 170] },
    16: { low: [16, 9, 2, 1.4, 1.4, 1.2, 1.1, 1, 0.5, 1, 1.1, 1.2, 1.4, 1.4, 2, 9, 16], medium: [110, 41, 10, 5, 3, 1.5, 1, 0.5, 0.3, 0.5, 1, 1.5, 3, 5, 10, 41, 110], high: [1000, 130, 26, 9, 4, 2, 0.2, 0.2, 0.2, 0.2, 0.2, 2, 4, 9, 26, 130, 1000] }
  } };
  function plinkoDrop(rows, rnd) { var path = [], slot = 0; for (var i = 0; i < rows; i++) { var b = rnd(2); path.push(b); slot += b; } return { path: path, slot: slot }; }

  /* ===================== MONEY WHEEL (Big Six) =====================
     Pay to spin: put chips on a symbol, the wheel picks one of 54 stops. A win pays its number to 1.
     Stops: 1 x24, 2 x15, 5 x7, 10 x4, 20 x2, FELT x1 (40 to 1), STAR x1 (40 to 1). Standard Big Six wheel. */
  var SIX = { MIN: 10, MAX: 1000000, SYMS: ['1', '2', '5', '10', '20', 'felt', 'star'], PAY: { 1: 1, 2: 2, 5: 5, 10: 10, 20: 20, felt: 40, star: 40 }, COUNT: { 1: 24, 2: 15, 5: 7, 10: 4, 20: 2, felt: 1, star: 1 } };
  // the wheel order, spread out the way real Big Six wheels are (no two big numbers side by side)
  SIX.STOPS = (function () {
    // big symbols alternate with 2s, and a 1 sits between them everywhere but six spots (always next to a 2)
    var big = ['star', '5', '10', '5', '20', '5', '10', '5', 'felt', '5', '10', '5', '20', '5', '10'], other = [], out = [];
    for (var i = 0; i < 15; i++) other.push(big[i], '2');
    var skip = { 4: 1, 9: 1, 14: 1, 19: 1, 24: 1, 29: 1 };
    for (i = 0; i < 30; i++) { out.push(other[i]); if (!skip[i]) out.push('1'); }
    return out;
  })();
  function sixSpin(rnd) { return rnd(54); }

  /* ===================== SCRATCH-OFFS =====================
     Buy a ticket, scratch 9 squares; three matching prize amounts win that amount. The prize is picked first from the
     ticket's odds table, then the card is filled in to show it (with near-misses, never a second winning line). */
  // odds: [prize, weight]; the "no win" weight is added so the ticket returns RTP of its price
  var SCRATCH = { RTP: 0.92, TICKETS: [
    { id: 'lucky', name: 'Lucky Sevens', price: 100, odds: [[100, 1500], [200, 700], [500, 200], [1000, 80], [5000, 12], [25000, 2]] },
    { id: 'gold', name: 'Gold Rush', price: 1000, odds: [[1000, 1500], [2000, 700], [5000, 220], [10000, 80], [50000, 10], [250000, 1.5]] },
    { id: 'diamond', name: 'Diamond Deluxe', price: 10000, odds: [[10000, 1500], [20000, 700], [50000, 220], [100000, 80], [500000, 10], [5000000, 1]] }
  ] };
  SCRATCH.TICKETS.forEach(function (t) { var w = 0, ev = 0; t.odds.forEach(function (o) { w += o[1]; ev += o[0] * o[1]; }); t.odds.unshift([0, Math.round(ev / (SCRATCH.RTP * t.price) - w)]); t.odds.forEach(function (o) { o[1] = Math.round(o[1] * 2); }); });
  SCRATCH.BY = {}; SCRATCH.TICKETS.forEach(function (t) { SCRATCH.BY[t.id] = t; });
  function scratchBuy(t, rnd) {
    var tot = 0, i; for (i = 0; i < t.odds.length; i++) tot += t.odds[i][1];
    var x = rnd(tot), prize = 0; for (i = 0; i < t.odds.length; i++) { if (x < t.odds[i][1]) { prize = t.odds[i][0]; break; } x -= t.odds[i][1]; }
    var vals = t.odds.map(function (o) { return o[0]; }).filter(function (v) { return v > 0; }), cells = [], n = {};
    if (prize) { for (i = 0; i < 3; i++) cells.push(prize); n[prize] = 3; }
    // fill the rest with at most two of any other amount
    while (cells.length < 9) { var v = vals[rnd(vals.length)]; if (v === prize || (n[v] || 0) >= 2) continue; n[v] = (n[v] || 0) + 1; cells.push(v); }
    for (i = 8; i > 0; i--) { var j = rnd(i + 1), tt = cells[i]; cells[i] = cells[j]; cells[j] = tt; }
    return { prize: prize, cells: cells };
  }

  /* ===================== CRASH =====================
     A multiplier climbs from 1.00x; cash out before it crashes. Crash point = 0.99 / (1 - u), floored to 2 decimals, so
     cashing out at any target x pays x with chance 0.99 / x (99% return). The point is fixed before bets close. */
  var CRASH = { MIN: 10, MAX: 1000000, BET_MS: 8000, GROW: 0.00006, MAXX: 10000 };
  function crashPoint(rnd) { var u = rnd(1e9) / 1e9; var x = Math.floor(0.99 / (1 - u) * 100) / 100; return Math.max(1, Math.min(CRASH.MAXX, x)); }
  function crashAt(ms) { return Math.floor(Math.exp(CRASH.GROW * Math.max(0, ms)) * 100) / 100; }   // multiplier after ms
  function crashMs(x) { return Math.log(x) / CRASH.GROW; }   // ms until the multiplier reaches x

  var api = { SUITS: SUITS, draw: draw, clampBet: clampBet,
    BAC: BAC, bacVal: bacVal, bacTotal: bacTotal, bankerDraws: bankerDraws, bacDeal: bacDeal, bacSettle: bacSettle,
    SICBO: SICBO, sbValid: sbValid, sbWins: sbWins, sbRoll: sbRoll, sbSettle: sbSettle,
    VP: VP, vpRank: vpRank, vpDeck: vpDeck, vpDraw: vpDraw, vpPays: vpPays,
    KENO: KENO, kenoDraw: kenoDraw, kenoPays: kenoPays, kenoValid: kenoValid,
    HILO: HILO, hiloP: hiloP, hiloMult: hiloMult, hiloCard: hiloCard, hiloOk: hiloOk,
    PLINKO: PLINKO, plinkoDrop: plinkoDrop,
    SIX: SIX, sixSpin: sixSpin,
    SCRATCH: SCRATCH, scratchBuy: scratchBuy,
    CRASH: CRASH, crashPoint: crashPoint, crashAt: crashAt, crashMs: crashMs };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_GAMES = api;
})(this);
