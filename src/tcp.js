// FELT Three Card Poker (idea #8), shared by the server (real bank), the page and the odds audit.
// One 52-card deck. You put up an Ante and, if you like, a Pair Plus bet, and get three cards.
//   Play (add a bet equal to the Ante) or fold (lose the Ante; Pair Plus is still paid).
//   The dealer needs Queen-high or better to qualify. No qualify: Ante pays 1 to 1, Play pushes.
//   Qualify: better hand wins Ante and Play 1 to 1, worse loses both, equal pushes.
//   Ante bonus, win or lose: straight 1, three of a kind 4, straight flush 5 (to 1).
//   Pair Plus on your hand alone: pair 1, flush 4, straight 6, three of a kind 30, straight flush 40 (to 1).
// Three-card order: straight flush, trips, straight, flush, pair, high card. A-2-3 is the lowest straight.
(function (root) {
  var BETS = [10, 25, 50, 100, 250, 500];
  var NAMES = ['High card', 'Pair', 'Flush', 'Straight', 'Three of a kind', 'Straight flush'];
  var PP = { 1: 1, 2: 4, 3: 6, 4: 30, 5: 40 };
  var BONUS = { 3: 1, 4: 4, 5: 5 };
  // cards are {r: 2..14, s: 's'|'h'|'d'|'c'}; returns [category, tiebreak...] to compare left to right
  function rank(c) {
    var r = c.map(function (x) { return x.r; }).sort(function (a, b) { return b - a; });
    var fl = c[0].s === c[1].s && c[1].s === c[2].s;
    var top = 0;
    if (r[0] - r[1] === 1 && r[1] - r[2] === 1) top = r[0];
    else if (r[0] === 14 && r[1] === 3 && r[2] === 2) top = 3;
    if (r[0] === r[1] && r[1] === r[2]) return [4, r[0]];
    if (top) return [fl ? 5 : 3, top];
    if (fl) return [2, r[0], r[1], r[2]];
    if (r[0] === r[1]) return [1, r[0], r[2]];
    if (r[1] === r[2]) return [1, r[1], r[0]];
    return [0, r[0], r[1], r[2]];
  }
  function cmp(a, b) { for (var i = 0; i < Math.max(a.length, b.length); i++) { var d = (a[i] || 0) - (b[i] || 0); if (d) return d > 0 ? 1 : -1; } return 0; }
  function qualifies(k) { return k[0] > 0 || k[1] >= 12; }
  // rnd(n) -> integer 0..n-1
  function deal(rnd) {
    var d = []; 'shdc'.split('').forEach(function (s) { for (var r = 2; r <= 14; r++) d.push({ r: r, s: s }); });
    for (var i = 0; i < 6; i++) { var j = i + rnd(d.length - i), t = d[i]; d[i] = d[j]; d[j] = t; }
    return { you: d.slice(0, 3), dealer: d.slice(3, 6) };
  }
  // what comes back to you (stakes included) for ante a, pair plus p, and whether you played
  function settle(h, ante, pp, play) {
    var yk = rank(h.you), dk = rank(h.dealer), back = 0, out;
    var ppWin = pp && PP[yk[0]] ? pp * (PP[yk[0]] + 1) : 0;
    var bonus = play && BONUS[yk[0]] ? ante * BONUS[yk[0]] : 0;
    if (!play) out = 'fold';
    else if (!qualifies(dk)) { out = 'noqual'; back = ante * 2 + ante; }
    else { var c = cmp(yk, dk); out = c > 0 ? 'win' : c < 0 ? 'lose' : 'push'; back = c > 0 ? ante * 4 : c === 0 ? ante * 2 : 0; }
    return { outcome: out, you: h.you, dealer: h.dealer, yourHand: NAMES[yk[0]], dealerHand: NAMES[dk[0]], qualified: qualifies(dk), ppWin: ppWin, bonus: bonus, back: back + bonus + ppWin, staked: ante + pp + (play ? ante : 0) };
  }
  // the usual simple strategy: play Queen-6-4 or better
  function shouldPlay(cards) { return cmp(rank(cards), [0, 12, 6, 4]) >= 0; }
  var api = { BETS: BETS, NAMES: NAMES, PP: PP, BONUS: BONUS, rank: rank, cmp: cmp, qualifies: qualifies, deal: deal, settle: settle, shouldPlay: shouldPlay };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_TCP = api;
})(this);
