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
  /* ===================== BINGO =====================
     75 balls, 5x5 cards with a free middle. Forty balls are called; a card pays once, at its first line, and an early line pays more.
     About 45% of cards get there. Returns 92.2% (counted over 400,000 cards). */
  var BINGO = { MIN: 10, MAX: 100000, CALLS: 40, BUY_MS: 15000, BALL_MS: 1150, END_MS: 7000, PAY: [[12, 50], [20, 9], [27, 3], [34, 1.5], [40, 1]] };
  /* The Big Spin (src/show6.js): three contestants, one or two spins each, closest to 100 without going over. The house pair play the book. */
  var SHOW = { MIN: 10, MAX: 1e12, WIN: 2.6, HUNDRED: 1, WHEEL: [100, 45, 75, 10, 60, 30, 85, 50, 5, 70, 35, 95, 20, 65, 40, 80, 15, 55, 90, 25], NAMES: ['Echo', 'Belle', 'Ozzy', 'Nova', 'Jett', 'Ivy'], SECOND: { 11: 11, 12: 12, 13: 13, 14: 13, 15: 14, 16: 15, 17: 16, 18: 17, 19: 18, 20: 19 } };
  /* The Slot Tournament (src/tour6.js): six seats, SPINS free spins each, points only. Everyone draws from the same reels, and spins left over when time runs out are played for you, so each seat has the same one in six chance. */
  var TOUR = { MIN: 10, MAX: 1e12, SEATS: 6, SPINS: 15, JOIN_MS: 12000, PLAY_MS: 45000, END_MS: 9000, GAP: 900, PAY: [3, 1.7, 1], W: [5, 4, 3, 2, 1], THREE: [100, 150, 300, 800, 3000], TWO: [20, 30, 50, 90, 200], NAMES: ['Echo', 'Belle', 'Ozzy', 'Nova', 'Jett', 'Ivy', 'Hex', 'Flo', 'Kit', 'Pip'] };
  /* Darts Duel (src/duel6.js): five darts each, turn by turn, highest total wins. You choose where to aim; the server adds the scatter (SD, in
     board widths from the middle to the outside wire), so no aim is better than a perfect one. A perfect aim returns about 95% against each rival. */
  var DUEL = { MIN: 10, MAX: 1e12, DARTS: 5, SD: 0.09, RIVALS: [{ n: 'Pip', t: 'Rookie', sd: 0.2, pay: 1.15 }, { n: 'Ozzy', t: 'Regular', sd: 0.12, pay: 1.4 }, { n: 'Nova', t: 'Champion', sd: 0.075, pay: 2.6 }], ORD: [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5], BULL: 0.05, RING: 0.12, T0: 0.57, T1: 0.65, D0: 0.92 };
  function duelPts(x, y) { var r = Math.sqrt(x * x + y * y), n; if (r <= DUEL.BULL) return 50; if (r <= DUEL.RING) return 25; if (r > 1) return 0; n = DUEL.ORD[Math.round(Math.atan2(x, -y) / (Math.PI * 2) * 20 + 20) % 20]; return n * (r >= DUEL.T0 && r <= DUEL.T1 ? 3 : r >= DUEL.D0 ? 2 : 1); }
  function duelDart(x, y, sd, rnd) { var u = (rnd(1000000) + 1) / 1000001, a = rnd(1000000) / 1000000 * Math.PI * 2, m = Math.sqrt(-2 * Math.log(u)) * sd; x = Math.round((x + Math.cos(a) * m) * 1e4) / 1e4; y = Math.round((y + Math.sin(a) * m) * 1e4) / 1e4; return { x: x, y: y, s: duelPts(x, y) }; }
  function duelSum(l) { return l.reduce(function (a, d) { return a + d.s; }, 0); }
  function tourSpin(rnd) { return [0, 1, 2].map(function () { var x = rnd(15), i = 0; while (x >= TOUR.W[i]) x -= TOUR.W[i++]; return i; }); }
  function tourPts(r) { if (r[0] === r[1] && r[1] === r[2]) return TOUR.THREE[r[0]]; var p = r[0] === r[1] || r[0] === r[2] ? r[0] : r[1] === r[2] ? r[1] : -1; return p < 0 ? 5 : TOUR.TWO[p]; }
  function showSpin(rnd) { return SHOW.WHEEL[rnd(20)]; }
  function showTotal(v) { var t = v.reduce(function (a, b) { return a + b; }, 0); return t > 100 ? 0 : t; }
  // should contestant k spin again on s? done = the totals before theirs (a bust counts 0)
  function showAgain(k, s, done) {
    if (s >= 100) return false; if (k === 0) return s < 70; var best = Math.max.apply(null, done), t = done.filter(function (x) { return x === best; }).length;
    if (k === 1) return s / 5 <= (SHOW.SECOND[best / 5] || 10);
    return s < best || (s === best && best > 0 && (100 - s) / 100 > 1 / (t + 1));
  }
  function showHouse(k, rows, rnd) { var v = [showSpin(rnd)]; if (showAgain(k, v[0], rows.slice(0, k).map(function (r) { return showTotal(r.v); }))) v.push(showSpin(rnd)); return v; }
  // ties go to a spin-off: one spin each, highest stays in
  function showOff(rows, rnd) { var tot = rows.map(function (r) { return showTotal(r.v); }), best = Math.max.apply(null, tot), left = [0, 1, 2].filter(function (i) { return tot[i] === best; }), off = []; while (left.length > 1) { var o = left.map(function (i) { return [i, showSpin(rnd)]; }), hi = Math.max.apply(null, o.map(function (q) { return q[1]; })); off.push(o); left = o.filter(function (q) { return q[1] === hi; }).map(function (q) { return q[0]; }); } return { off: off, win: left[0] }; }
  function showPay(bet, won, total) { return Math.floor(bet * ((won ? SHOW.WIN : 0) + (total === 100 ? SHOW.HUNDRED : 0)) + 1e-6); }
  function bingoCard(rnd) { var c = []; for (var k = 0; k < 5; k++) { var p = []; for (var i = 1; i <= 15; i++) p.push(k * 15 + i); for (var r = 0; r < 5; r++) { var j = r + rnd(15 - r), x = p[r]; p[r] = p[j]; p[j] = x; c[r * 5 + k] = p[r]; } } c[12] = 0; return c; }
  function bingoBalls(rnd) { var b = []; for (var i = 1; i <= 75; i++) b.push(i); for (i = 74; i > 0; i--) { var j = rnd(i + 1), x = b[i]; b[i] = b[j]; b[j] = x; } return b.slice(0, BINGO.CALLS); }
  var BINGO_LINES = (function () { var L = [], r, k; for (r = 0; r < 5; r++) { var a = [], b = []; for (k = 0; k < 5; k++) { a.push(r * 5 + k); b.push(k * 5 + r); } L.push(a, b); } L.push([0, 6, 12, 18, 24], [4, 8, 12, 16, 20]); return L; })();
  function bingoLine(card, called) { var on = {}; called.forEach(function (n) { on[n] = 1; }); for (var i = 0; i < BINGO_LINES.length; i++) if (BINGO_LINES[i].every(function (q) { return q === 12 || on[card[q]]; })) return BINGO_LINES[i]; return null; }
  function bingoPays(at) { for (var i = 0; i < BINGO.PAY.length; i++) if (at <= BINGO.PAY[i][0]) return BINGO.PAY[i][1]; return 0; }
  /* ===================== THE CLAW =====================
     Pick a toy; the grip holds or slips. Every toy returns 93%, the better ones just slip more often. */
  var CLAW = { MIN: 10, MAX: 100000, TOYS: [['Duck', 2], ['Bear', 4], ['Robot', 10], ['Diamond', 50]], RTP: 0.93 };
  function clawGrab(k, rnd) { var x = CLAW.TOYS[k][1], win = rnd(100000) < Math.round(CLAW.RTP * 100000 / x); return { win: win, mult: win ? x : 0 }; }
  /* ===================== COIN FALLS (coin pusher) =====================
     One coin in, n coins out (each worth your bet), and now and then the gold bar worth 20. Returns 93.2%:
     25% x1 + 11% x2 + 5% x3 + 2.5% x4 + 1.2% x6 + 0.4% x10 + 0.5% bar x20. */
  var PUSHER = { MIN: 10, MAX: 100000, BAR: 20, OUT: [[1, 250], [2, 110], [3, 50], [4, 25], [6, 12], [10, 4], ['bar', 5]] };   // out of 1,000
  function pusherDrop(rnd) { var r = rnd(1000); for (var i = 0; i < PUSHER.OUT.length; i++) { r -= PUSHER.OUT[i][1]; if (r < 0) return PUSHER.OUT[i][0] === 'bar' ? { n: 0, bar: true, mult: PUSHER.BAR } : { n: PUSHER.OUT[i][0], bar: false, mult: PUSHER.OUT[i][0] }; } return { n: 0, bar: false, mult: 0 }; }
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
  var CRASH = { MIN: 10, MAX: 1000000, BET_MS: 8000, GROW: 0.00009, MAXX: 10000 };
  function crashPoint(rnd) { var u = rnd(1e9) / 1e9; var x = Math.floor(0.99 / (1 - u) * 100) / 100; return Math.max(1, Math.min(CRASH.MAXX, x)); }
  function crashAt(ms) { return Math.floor(Math.exp(CRASH.GROW * Math.max(0, ms)) * 100) / 100; }   // multiplier after ms
  function crashMs(x) { return Math.log(x) / CRASH.GROW; }   // ms until the multiplier reaches x


  /* ===================== 5-REEL VIDEO SLOTS (20 lines) + MEGAPOT =====================
     Five reels, three rows, 20 fixed lines paid left to right. W (wild) stands in for any symbol except B (bonus) and 7.
     Three or more B anywhere pay the total bet x2 / x10 / x50 and start 8 / 12 / 20 free spins (same bet, can retrigger, max 50).
     Five 7s on a line win the MEGAPOT (the full pot at a total bet of 1,000 or more, a share of it below that).
     Every spin adds 1% of the bet to the pot. The machines share the math; themes only change the art. */
  var VS = { BETS: [20, 50, 100, 200, 500, 1000, 2500, 10000, 50000], SEED: 250000, CUT: 0.01, FULL: 1000, MAXFREE: 50,
    SYMS: ['10', 'J', 'Q', 'K', 'A', 'H4', 'H3', 'H2', 'H1', 'W', 'B', '7'],
    // pays per line, as a multiple of the line bet (bet / 20), for 3, 4, 5 in a row
    PAY: { '10': [20, 62, 200], J: [20, 62, 200], Q: [22, 78, 280], K: [34, 100, 400], A: [34, 100, 400], H4: [40, 156, 600], H3: [62, 200, 800], H2: [80, 325, 1250], H1: [100, 400, 2000], W: [100, 400, 2000], '7': [200, 800, 0] },
    SCAT: { 3: [2, 8], 4: [10, 12], 5: [50, 20] },   // [x total bet, free spins]
    LINES: [[1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],[0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[0,1,1,1,0],[2,1,1,1,2],[1,0,1,2,1],[1,2,1,0,1],[0,1,0,1,0],[2,1,2,1,2],[1,1,0,1,1],[1,1,2,1,1],[0,2,0,2,0],[2,0,2,0,2],[0,2,2,2,0]] };
  // reel strips: how many of each symbol sit on each reel (wilds only on the middle three reels)
  VS.REELS = [0, 1, 2, 3, 4].map(function (i) {
    var n = { '10': 9, J: 9, Q: 8, K: 7, A: 7, H4: 5, H3: 4, H2: 4, H1: 3, W: (i >= 1 && i <= 3) ? 2 : 0, B: 2, '7': 3 }, strip = [], k;
    // spread the symbols round the reel in a fixed order (a simple deterministic shuffle) so it looks like a real strip
    for (k in n) for (var j = 0; j < n[k]; j++) strip.push(k);
    var seed = 7 + i * 13; for (var a = strip.length - 1; a > 0; a--) { seed = (seed * 9301 + 49297) % 233280; var b = Math.floor(seed / 233280 * (a + 1)), t = strip[a]; strip[a] = strip[b]; strip[b] = t; }
    return strip;
  });
  function vsSpin(rnd) { var stops = [], grid = []; for (var i = 0; i < 5; i++) { var R = VS.REELS[i], s = rnd(R.length); stops.push(s); grid.push([R[s], R[(s + 1) % R.length], R[(s + 2) % R.length]]); } return { stops: stops, grid: grid }; }
  // grid[reel][row]; returns {lines:[{i, sym, n, pay}], line: total line pay in units of the line bet, scat, free, scatPay (x total bet), mega}
  function vsEval(grid) {
    var out = [], tot = 0, mega = false;
    for (var li = 0; li < VS.LINES.length; li++) {
      var L = VS.LINES[li], seq = L.map(function (r, i) { return grid[i][r]; }), best = null;
      // try every symbol the line could be (wilds stand in) and keep the best pay
      var cands = {}; for (var i = 0; i < 5; i++) if (seq[i] !== 'W') { cands[seq[i]] = 1; break; } cands.W = 1;
      for (var sym in cands) {
        if (sym === 'B') continue;
        var n = 0; for (i = 0; i < 5; i++) { var c = seq[i]; if (c === sym || (c === 'W' && sym !== '7')) n++; else break; }
        if (n < 3) continue;
        if (sym === '7' && n === 5) { mega = true; best = { i: li, sym: '7', n: 5, pay: 0, mega: true }; break; }
        var p = VS.PAY[sym][n - 3]; if (!best || p > best.pay) best = { i: li, sym: sym, n: n, pay: p };
      }
      if (best) { out.push(best); tot += best.pay; }
    }
    var sc = 0; for (var r = 0; r < 5; r++) for (var w = 0; w < 3; w++) if (grid[r][w] === 'B') sc++;
    var S = VS.SCAT[Math.min(5, sc)] || null;
    return { lines: out, line: tot, scat: sc, scatPay: S ? S[0] : 0, free: S ? S[1] : 0, mega: mega };
  }
  function vsMegaShare(bet) { return Math.min(1, bet / VS.FULL); }
  // a whole paid spin plus any free spins it earns. Chips paid (not counting the megapot) = back.
  function vsPlay(bet, rnd) {
    var lineBet = bet / 20, spins = [], back = 0, freeLeft = 0, megaHit = false, total = 0;
    function one(free) { var s = vsSpin(rnd), e = vsEval(s.grid), win = Math.floor(e.line * lineBet + e.scatPay * bet); back += win; if (e.mega) megaHit = true;
      spins.push({ grid: s.grid, stops: s.stops, lines: e.lines, scat: e.scat, win: win, free: free, add: e.free }); if (e.free) freeLeft = Math.min(VS.MAXFREE - total, freeLeft + e.free); }
    one(false);
    while (freeLeft > 0 && total < VS.MAXFREE) { freeLeft--; total++; one(true); }
    return { spins: spins, back: back, mega: megaHit };
  }

  /* ---------- the Trophy Case: 24 feats, each with one fixed reward ----------
     v(stats, player) is how far you are; at `need` the trophy is yours. Everything is read from numbers the server already keeps. */
  var gN = function (k) { return function (s) { return ((s.games || {})[k] || {}).n || 0; }; }, gB = function (k) { return function (s) { return ((s.games || {})[k] || {}).best || 0; }; };
  var gWon = function (k) { return function (s) { return gB(k)(s) > 0 ? 1 : 0; }; }, kt = function (k) { return function (s) { return (s.kart || {})[k] || 0; }; }, st1 = function (k) { return function (s) { return s[k] || 0; }; };
  var TROPHIES = [
    { id: 'liftoff', name: 'Liftoff', how: 'Ride Blast Off once', need: 1, pay: 500, v: gN('crash') },
    { id: 'shark', name: 'Card Shark', how: 'Play 25 table hands', need: 25, pay: 500, v: st1('hands') },
    { id: 'sharp', name: 'Sharp Eye', how: 'Score 60 in one round of darts', need: 60, pay: 500, v: st1('dartsBest') },
    { id: 'chest', name: 'Treasure Hunter', how: 'Open 3 daily chests', need: 3, pay: 1000, v: st1('chestN') },
    { id: 'wheels', name: 'Green Flag', how: 'Finish a go-kart race', need: 1, pay: 500, v: kt('races') },
    { id: 'duck', name: 'Got One!', how: 'Win a toy from The Claw', need: 1, pay: 500, v: gWon('claw') },
    { id: 'coins', name: 'Coin Dropper', how: 'Drop 50 coins at Coin Falls', need: 50, pay: 500, v: gN('pusher') },
    { id: 'tourist', name: 'Tourist', how: 'Play 10 different games', need: 10, pay: 2000, v: function (s) { return Object.keys(s.games || {}).length; } },
    { id: 'seven', name: 'Hot Reels', how: 'Win 1,000 or more on one themed slot spin', need: 1000, pay: 1500, v: gB('vslot') },
    { id: 'gem', name: 'Gem Miner', how: 'Win 1,000 or more in one run of Mines', need: 1000, pay: 1500, v: gB('mines') },
    { id: 'castle', name: 'Top Floor', how: 'Win 1,000 or more in one Tower Climb', need: 1000, pay: 1500, v: gB('tower') },
    { id: 'horse', name: 'Photo Finish', how: 'Come out ahead on a horse race', need: 1, pay: 1000, v: gWon('race') },
    { id: 'bingo', name: 'Bingo!', how: 'Win a game of bingo', need: 1, pay: 1000, v: gWon('bingo') },
    { id: 'podium', name: 'On the Podium', how: 'Finish in the top 3 of a kart race', need: 1, pay: 1500, v: kt('pods') },
    { id: 'axe', name: 'Lumberjack', how: 'Score 24 in one round of axe throwing', need: 24, pay: 1000, v: st1('axeBest') },
    { id: 'arrow', name: 'Straight Shooter', how: 'Score 24 in one round of archery', need: 24, pay: 1000, v: st1('archBest') },
    { id: 'moon', name: 'Moonshot', how: 'Win 10,000 or more on one Blast Off ride', need: 10000, pay: 3000, v: gB('crash') },
    { id: 'crown', name: 'High Roller', how: 'Play 500 table hands', need: 500, pay: 3000, v: st1('hands') },
    { id: 'key', name: 'Key Holder', how: 'Open 14 daily chests', need: 14, pay: 3000, v: st1('chestN') },
    { id: 'cup', name: 'Speedway Champion', how: 'Win 5 kart races', need: 5, pay: 3000, v: kt('wins') },
    { id: 'paw', name: 'Best Friend', how: 'Adopt a pet', need: 1, pay: 2000, v: function (s) { return (s.pets || []).length; } },
    { id: 'drum', name: 'Showstopper', how: 'Win The Big Spin', need: 1, pay: 1500, v: gWon('show') },
    { id: 'globe', name: 'Seen It All', how: 'Play 20 different games', need: 20, pay: 5000, v: function (s) { return Object.keys(s.games || {}).length; } },
    { id: 'million', name: 'The Million', how: 'Have 1,000,000 chips in your bank', need: 1000000, pay: 10000, v: function (s, p) { return (p && p.bank) || 0; } }
  ];
  function trophiesOf(p) { var s = (p && p.stats) || {}; return { v: TROPHIES.map(function (t) { return Math.max(0, Math.min(t.need, Math.floor(t.v(s, p) || 0))); }), got: s.trophies || [] }; }

  /* ---------- the Road: nine bosses stand at nine games; beat them in order and your own gold statue goes up ---------- */
  // need: points to score in one go, or (match) rounds to win before the boss does; a round you come out even on doesn't count
  var ROAD = [
    { name: 'Penny', game: 'darts', at: 'Darts', need: 40, pay: 1000, body: 'b_coral', hat: 'h_visor', hi: 'I never miss. Beat 40 with three darts?', bye: 'Lucky arm! Off you go, then.' },
    { name: 'Big Bo', game: 'hoops', at: 'Hoops', need: 10, pay: 1500, body: 'b_sunset', hat: 'h_cap', hi: 'My court. Put up 10 points.', bye: 'Nothing but net. Respect.' },
    { name: 'Rosa', game: 'hilo', at: 'Hi-Lo', match: 3, pay: 2000, body: 'b_rose', hat: 'h_party', hi: 'Higher or lower? I always know.', bye: 'Okay, you can read cards.' },
    { name: 'Ringo', game: 'roller', at: 'Ring Roll', need: 150, pay: 3000, body: 'b_reef', hat: 'h_beanie', hi: 'Nine balls. I roll 150 asleep.', bye: 'Who taught you to roll like that?' },
    { name: 'Duke', game: 'sicbo', at: 'Sic Bo', match: 3, pay: 4000, body: 'b_grape', hat: 'h_cowboy', hi: 'Three dice, and they all like me.', bye: 'Even my dice switched sides.' },
    { name: 'Tilly', game: 'stacker', at: 'Chip Tower', need: 10, pay: 5000, body: 'b_mint', hat: 'h_prop', hi: 'Ten chips high, or go home.', bye: 'That is one tall tower.' },
    { name: 'Frost', game: 'air', at: 'Air Hockey', need: 6, pay: 7500, body: 'b_frost', hat: 'h_viking', hi: 'Cold hands, fast puck. Score 6.', bye: 'Ice cold. You win.' },
    { name: 'Madam Jade', game: 'dragontiger', at: 'Dragon Tiger', match: 4, pay: 10000, body: 'b_jade', hat: 'h_laurel', hi: 'The dragon is mine. Pick your tiger.', bye: 'The tiger has teeth.' },
    { name: 'Mr. House', game: 'baccarat', at: 'Baccarat', match: 5, pay: 25000, body: 'b_onyx', hat: 'h_top', hi: 'The House always wins. First to five.', bye: 'Impossible. Put up the statue.' }
  ];
  // rounds you need: every match lost to this boss spots you one, down to two
  function roadNeed(B, r) { return Math.max(2, B.match - ((r && r.f) | 0)); }
  /* ---------- horse racing: one shared race for the whole casino ---------- */
  // Each race gets six runners with fresh chances; odds = 93% / chance (rounded down to 0.1), so a win bet returns ~92% on average.
  // The winner is drawn with exactly those chances, the rest of the order the same way (Plackett-Luce), and the run is a
  // pre-computed plan so every screen shows the same race. Nothing about the result leaves the server until betting closes.
  var RACE = { N: 6, RTP: 0.93, FLOOR: 0.04, MIN: 10, MAX: 1e9, BET_MS: 30000, END_MS: 9000, PTS: 24,
    NAMES: ['Velvet Thunder', 'Lucky Lantern', 'Midnight Ledger', 'Copper Comet', 'Silk Road Sally', 'River Card', 'Blue Chip Bandit', 'Neon Mustang',
      "Dealer's Choice", 'Golden Gamble', 'High Card Harry', 'Snake Eyes', 'Felt Express', 'Royal Rush', 'All-In Annie', 'Big Blind Betty',
      'Wild Card Willow', 'Jackpot Jim', 'Double Down Dan', 'Stardust Sprint', 'Paper Moon', 'Ruby Rail', 'Quicksilver Queen', 'Last Call Lou'],
    SILKS: ['#d8343f', '#2f6fe0', '#f2c230', '#27a35a', '#9b4fd8', '#f07a22'] };
  function raceU(rnd) { return (rnd(1000000) + 0.5) / 1000000; }
  function raceField(rnd) {
    var pool = RACE.NAMES.slice(), out = [], s = [], tot = 0;
    for (var i = 0; i < RACE.N; i++) { var j = rnd(pool.length); out.push({ name: pool.splice(j, 1)[0], silk: RACE.SILKS[i] });
      var g = Math.sqrt(-2 * Math.log(raceU(rnd))) * Math.cos(2 * Math.PI * raceU(rnd)); s.push(Math.exp(g * 0.6)); tot += s[i]; }
    var free = 1 - RACE.FLOOR * RACE.N;
    for (i = 0; i < RACE.N; i++) { var p = RACE.FLOOR + free * s[i] / tot; out[i].p = p; out[i].odds = Math.max(1.1, Math.floor(RACE.RTP / p * 10) / 10); }
    return out;
  }
  function racePick(ws, rnd) { var t = 0, i; for (i = 0; i < ws.length; i++) t += ws[i]; var u = raceU(rnd) * t; for (i = 0; i < ws.length; i++) { u -= ws[i]; if (u <= 0) return i; } return ws.length - 1; }
  // finishing order and a progress plan for each runner: pts[k] = share of the track done at k/PTS of its own finish time
  function raceRun(field, rnd) {
    var left = field.map(function (h, i) { return i; }), order = [];
    while (left.length) { var k = racePick(left.map(function (i) { return field[i].p; }), rnd); order.push(left.splice(k, 1)[0]); }
    var fin = [], t = 16000 + rnd(2000);
    order.forEach(function (h, r) { if (r) t += 120 + rnd(r === 1 ? 500 : 900); fin[h] = t; });
    var plan = field.map(function (h, i) {
      var inc = [], tot = 0, style = rnd(3);   // 0 = front runner, 1 = even, 2 = closer
      for (var k = 0; k < RACE.PTS; k++) { var f = k / RACE.PTS, base = style === 0 ? 1.25 - f * 0.5 : style === 2 ? 0.75 + f * 0.5 : 1; var v = base * (0.7 + raceU(rnd) * 0.6); inc.push(v); tot += v; }
      var pts = [0], c = 0; for (k = 0; k < RACE.PTS; k++) { c += inc[k] / tot; pts.push(k === RACE.PTS - 1 ? 1 : c); }
      return { fin: fin[i], pts: pts.map(function (x) { return Math.round(x * 10000) / 10000; }) };
    });
    return { order: order, plan: plan, ms: Math.max.apply(null, fin) };
  }
  // where a runner is (0..1 of the track, a little past 1 after the line) ms after the start
  function raceAt(plan, ms) {
    if (ms <= 0) return 0; if (ms >= plan.fin) return 1 + (ms - plan.fin) / plan.fin * 0.15;
    var x = ms / plan.fin * RACE.PTS, k = Math.floor(x), f = x - k; return plan.pts[k] + (plan.pts[k + 1] - plan.pts[k]) * f;
  }
  function raceSettle(bets, field, order) { var back = 0; for (var h in bets) if (+h === order[0]) back += Math.floor(bets[h] * field[h].odds); return back; }

  /* ---------- batch 4 (Dec 20): Mines, Tower, Dice, Dragon Tiger, Mississippi Stud ---------- */
  // Mines: 25 tiles, you choose how many mines. Every safe tile raises the cash-out to 97% / (chance of getting this far).
  var MINES = { N: 25, EDGE: 0.97, MIN: 10, MAX: 1e9, CAP: 10000 };
  function nCk(n, k) { if (k < 0 || k > n) return 0; var r = 1; for (var i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; }
  function minesMult(m, k) { if (!k) return 1; return Math.min(MINES.CAP, Math.floor(MINES.EDGE * nCk(MINES.N, k) / nCk(MINES.N - m, k) * 100) / 100); }
  function minesLay(m, rnd) { var a = []; for (var i = 0; i < MINES.N; i++) a.push(i); for (i = 0; i < m; i++) { var j = i + rnd(MINES.N - i), t = a[i]; a[i] = a[j]; a[j] = t; } return a.slice(0, m).sort(function (x, y) { return x - y; }); }
  // Tower: climb 8 floors, pick a door on each. Difficulty sets doors and traps per floor.
  var TOWER = { FLOORS: 8, EDGE: 0.97, MIN: 10, MAX: 1e9, LV: { easy: [4, 1], medium: [3, 1], hard: [2, 1], expert: [3, 2] } };
  function towerP(lv) { var L = TOWER.LV[lv]; return (L[0] - L[1]) / L[0]; }
  function towerMult(lv, k) { return k ? Math.floor(TOWER.EDGE / Math.pow(towerP(lv), k) * 100) / 100 : 1; }
  function towerLay(lv, rnd) { var L = TOWER.LV[lv], out = []; for (var f = 0; f < TOWER.FLOORS; f++) { var d = []; for (var i = 0; i < L[0]; i++) d.push(i); for (i = 0; i < L[1]; i++) { var j = i + rnd(L[0] - i), t = d[i]; d[i] = d[j]; d[j] = t; } out.push(d.slice(0, L[1]).sort()); } return out; }
  // Dice: a roll from 0.00 to 99.99. Bet over or under a target; pays 99% / chance.
  var DICE = { MIN: 10, MAX: 1e9, EDGE: 0.99 };
  function diceChance(t, over) { t = Math.round(t * 100); var n = over ? 9999 - t : t; return n / 10000; }   // over: roll > t, under: roll < t
  function diceOk(t, over) { var p = diceChance(t, over); return p >= 0.0198 && p <= 0.98; }
  function diceMult(t, over) { return Math.floor(DICE.EDGE / diceChance(t, over) * 10000) / 10000; }
  function diceRoll(rnd) { return rnd(10000) / 100; }
  // Dragon Tiger: one card each from 8 decks, high card wins (ace low). Tie: Dragon/Tiger bets lose half, Tie pays 11 to 1.
  var DT = { MIN: 10, MAX: 1e9, TIE: 11, SUITED: 50 };
  function dtVal(c) { return c.r === 14 ? 1 : c.r; }
  function dtDeal(rnd) { var c = draw(8, 2, rnd); return { dragon: c[0], tiger: c[1] }; }
  function dtSettle(bets, d) {
    var a = dtVal(d.dragon), b = dtVal(d.tiger), tie = a === b, back = 0, win = tie ? 'tie' : a > b ? 'dragon' : 'tiger';
    for (var k in bets) { var v = bets[k] || 0; if (!v) continue;
      if (k === 'tie') back += tie ? v * (DT.TIE + 1) : 0;
      else if (k === 'suited') back += tie && d.dragon.s === d.tiger.s ? v * (DT.SUITED + 1) : 0;
      else if (tie) back += Math.floor(v / 2);
      else if (k === win) back += v * 2; }
    return { win: win, back: back };
  }
  // Mississippi Stud: ante, two cards of yours and three shared. Before each shared card: bet 1x-3x the ante, or fold.
  var MS = { MIN: 10, MAX: 1e9, PAY: [['Royal Flush', 500], ['Straight Flush', 100], ['Four of a Kind', 40], ['Full House', 10], ['Flush', 6], ['Straight', 4], ['Three of a Kind', 3], ['Two Pair', 2], ['Jacks or Better', 1], ['Pair of 6s to 10s', 0]] };
  function msRank(h) { var v = vpRank(h); if (v >= 0) return v; var cnt = {}; for (var i = 0; i < 5; i++) cnt[h[i].r] = (cnt[h[i].r] || 0) + 1; for (var r in cnt) if (cnt[r] === 2 && +r >= 6) return 9; return -1; }
  function msDeal(rnd) { return draw(1, 5, rnd); }   // [0,1] yours, [2,3,4] shared, turned one by one
  function msSettle(ante, raises, cards) { var w = ante + raises.reduce(function (a, x) { return a + x; }, 0), k = msRank(cards);
    return { rank: k, name: k >= 0 ? MS.PAY[k][0] : 'No pair', back: k < 0 ? 0 : w * (1 + MS.PAY[k][1]), wager: w }; }

  var api = { SUITS: SUITS, draw: draw, clampBet: clampBet,
    BAC: BAC, bacVal: bacVal, bacTotal: bacTotal, bankerDraws: bankerDraws, bacDeal: bacDeal, bacSettle: bacSettle,
    SICBO: SICBO, sbValid: sbValid, sbWins: sbWins, sbRoll: sbRoll, sbSettle: sbSettle,
    VP: VP, vpRank: vpRank, vpDeck: vpDeck, vpDraw: vpDraw, vpPays: vpPays,
    KENO: KENO, kenoDraw: kenoDraw, kenoPays: kenoPays, kenoValid: kenoValid,
    HILO: HILO, hiloP: hiloP, hiloMult: hiloMult, hiloCard: hiloCard, hiloOk: hiloOk,
    DUEL: DUEL, duelPts: duelPts, duelDart: duelDart, duelSum: duelSum, TOUR: TOUR, tourSpin: tourSpin, tourPts: tourPts, SHOW: SHOW, showSpin: showSpin, showTotal: showTotal, showAgain: showAgain, showHouse: showHouse, showOff: showOff, showPay: showPay,
    BINGO: BINGO, bingoCard: bingoCard, bingoBalls: bingoBalls, bingoLine: bingoLine, bingoPays: bingoPays, CLAW: CLAW, clawGrab: clawGrab, PUSHER: PUSHER, pusherDrop: pusherDrop, PLINKO: PLINKO, plinkoDrop: plinkoDrop,
    SIX: SIX, sixSpin: sixSpin,
    SCRATCH: SCRATCH, scratchBuy: scratchBuy,
    CRASH: CRASH, crashPoint: crashPoint, crashAt: crashAt, crashMs: crashMs,
    VS: VS, vsSpin: vsSpin, vsEval: vsEval, vsPlay: vsPlay, vsMegaShare: vsMegaShare,
    RACE: RACE, raceField: raceField, raceRun: raceRun, raceAt: raceAt, raceSettle: raceSettle };
  // The golden table: every hour another game on the floor turns gold; five rounds there earn a Lucky Box (at most `day` a day)
  var GOLD = { games: ['blackjack', 'plinko', 'roulette', 'crash', 'craps', 'baccarat', 'race', 'sicbo', 'slots', 'six', 'poker', 'pusher'], need: 5, day: 6,
    at: function (t) { var h = Math.floor(t / 36e5); return { h: h, game: GOLD.games[(h * 5) % 12], ends: (h + 1) * 36e5 }; } };
  // Game of the Week (Kason's idea 315): from Monday, midnight Central, one game gives double XP, and 25 rounds there pay chips once
  var WEEKGAME = { games: ['crash', 'blackjack', 'plinko', 'poker', 'roulette', 'inbetween', 'craps', 'slots', 'baccarat', 'six', 'sicbo', 'pusher'], need: 25, pay: 10000,
    name: { crash: 'Blast Off', blackjack: 'Blackjack', plinko: 'Plinko', poker: 'Hold\u2019em', roulette: 'Roulette', inbetween: 'In-Between', craps: 'Craps', slots: 'Slots', baccarat: 'Baccarat', six: 'Money Wheel', sicbo: 'Sic Bo', pusher: 'Coin Falls' },
    at: function (t) { var W = 6048e5, z = Date.UTC(2026, 11, 28, 6), w = Math.floor((t - z) / W); return { w: w, game: WEEKGAME.games[((w % 12) + 12) % 12], ends: z + (w + 1) * W }; } };
  // the score to beat: every day each free skill game has a name and a score on it. Beat it and it is your name up there, with chips once a day for each game
  var DAYTOP = { pay: 1000, names: ['Pip', 'Ozzy', 'Nova', 'Echo', 'Bella', 'Queenie', 'Arthur', 'Lucky Lou', 'Neon Nia', 'Tux'],
    g: { darts: [55, 100], axe: [10, 18], archery: [12, 20], stacker: [9, 20], toss: [90, 220], hoops: [12, 28], moles: [16, 32], air: [6, 15], pool: [50, 120], light: [14, 26], roller: [150, 260], shoot: [90, 200], liar: [60, 130] },
    at: function (day, game) { var q = DAYTOP.g[game]; if (!q) return null; var h = 2166136261, s = day + '|' + game; for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); h = (h ^ h >>> 15) >>> 0; return { name: DAYTOP.names[h % 10], score: Math.round(q[0] + (q[1] - q[0]) * ((h >>> 8) % 1000) / 1000) }; } };
  // the chip shower: twice an hour, 40 seconds, each chip you walk into is worth `pay`
  var SHOWER = { every: 18e5, off: 12e5, ms: 4e4, pay: 100, max: 40, at: function (t) { var id = Math.floor((t - SHOWER.off) / SHOWER.every), s = id * SHOWER.every + SHOWER.off, k = t - s; return { id: id, start: s, on: k < SHOWER.ms, left: Math.max(0, SHOWER.ms - k), next: s + SHOWER.every }; } };
  Object.assign(api, { DAYTOP: DAYTOP, ROAD: ROAD, roadNeed: roadNeed, SHOWER: SHOWER, GOLD: GOLD, WEEKGAME: WEEKGAME, TROPHIES: TROPHIES, trophiesOf: trophiesOf, nCkTest: nCk, MINES: MINES, minesMult: minesMult, minesLay: minesLay, TOWER: TOWER, towerP: towerP, towerMult: towerMult, towerLay: towerLay, DICE: DICE, diceChance: diceChance, diceOk: diceOk, diceMult: diceMult, diceRoll: diceRoll, DT: DT, dtVal: dtVal, dtDeal: dtDeal, dtSettle: dtSettle, MS: MS, msRank: msRank, msDeal: msDeal, msSettle: msSettle });
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_GAMES = api;
})(this);
