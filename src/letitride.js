// FELT Let It Ride (idea #79), shared by the server (real bank), the page and the odds audit.
// Put up three equal bets. You get three cards and there are two face-down community cards.
//   After your three cards you may pull back bet 1 or let it ride. After the first community card shows,
//   you may pull back bet 2 or let it ride. Bet 3 always plays. Then the second community card shows.
// Your five cards pay on every bet still riding (to 1): Royal Flush 1000, Straight Flush 200, Four of a Kind 50,
//   Full House 11, Flush 8, Straight 5, Three of a Kind 3, Two Pair 2, Pair of Tens or better 1. Anything less loses.
(function (root) {
  var BETS = [10, 25, 50, 100, 250, 500];
  var PAY = [['royal', 'Royal Flush', 1000], ['sflush', 'Straight Flush', 200], ['quads', 'Four of a Kind', 50], ['full', 'Full House', 11], ['flush', 'Flush', 8],
    ['straight', 'Straight', 5], ['trips', 'Three of a Kind', 3], ['twopair', 'Two Pair', 2], ['tens', 'Tens or Better', 1]];
  var SUITS = ['s', 'h', 'd', 'c'];
  function classify(h) {
    var cnt = {}, fl = true, rs = [];
    for (var i = 0; i < 5; i++) { cnt[h[i].r] = (cnt[h[i].r] || 0) + 1; rs.push(h[i].r); if (h[i].s !== h[0].s) fl = false; }
    rs.sort(function (a, b) { return a - b; });
    var uniq = Object.keys(cnt).length, st = uniq === 5 && (rs[4] - rs[0] === 4 || (rs[4] === 14 && rs[3] === 5));
    var c = Object.keys(cnt).map(function (k) { return cnt[k]; }).sort(function (a, b) { return b - a; });
    var key = '';
    if (st && fl) key = rs[0] === 10 ? 'royal' : 'sflush';
    else if (c[0] === 4) key = 'quads';
    else if (c[0] === 3 && c[1] === 2) key = 'full';
    else if (fl) key = 'flush';
    else if (st) key = 'straight';
    else if (c[0] === 3) key = 'trips';
    else if (c[0] === 2 && c[1] === 2) key = 'twopair';
    else if (c[0] === 2) { for (var k in cnt) if (cnt[k] === 2 && +k >= 10) key = 'tens'; }
    for (var p = 0; p < PAY.length; p++) if (PAY[p][0] === key) return { key: key, name: PAY[p][1], mult: PAY[p][2] };
    return { key: '', name: 'No win', mult: 0 };
  }
  // rnd(n) -> integer 0..n-1
  function deal(rnd) { var d = []; for (var s = 0; s < 4; s++) for (var r = 2; r <= 14; r++) d.push({ r: r, s: SUITS[s] }); for (var i = 0; i < 5; i++) { var j = i + rnd(d.length - i), t = d[i]; d[i] = d[j]; d[j] = t; } return { you: d.slice(0, 3), board: d.slice(3, 5) }; }
  // riding: how many of the three bets are still up (1..3); returns chips paid back on those bets (stake included)
  function settle(you, board, bet, riding) { var c = classify(you.concat(board)); return { key: c.key, name: c.name, mult: c.mult, back: c.mult ? riding * bet * (c.mult + 1) : 0 }; }
  // a simple, close-to-best strategy, used for the hint line and the odds audit
  function hint(cards) {
    var n = cards.length, cnt = {}, suits = {}, rs = [];
    cards.forEach(function (x) { cnt[x.r] = (cnt[x.r] || 0) + 1; suits[x.s] = (suits[x.s] || 0) + 1; if (rs.indexOf(x.r) < 0) rs.push(x.r); });
    var pairs = 0; for (var k in cnt) { if (cnt[k] >= 3 || (cnt[k] === 2 && +k >= 10)) return true; if (cnt[k] === 2) pairs++; }   // already paid
    if (pairs >= 2) return true;                                    // two pair
    var suited = Object.keys(suits).some(function (s) { return suits[s] === n; });
    rs.sort(function (a, b) { return a - b; }); var span = rs[rs.length - 1] - rs[0], low = rs.slice(); if (low[low.length - 1] === 14) { low.pop(); low.unshift(1); }
    var lspan = low[low.length - 1] - low[0], uniq = rs.length === n;
    if (n === 3) {
      if (!uniq) return false; var tight = Math.min(span, lspan);
      var high = rs.filter(function (r) { return r >= 10; }).length;
      if (suited && rs[0] >= 10) return true;                         // three to a royal
      if (suited && tight === 2 && rs[0] >= 3) return true;           // three suited in a row, 3-4-5 or higher
      if (suited && tight === 3 && high >= 1) return true;            // suited, one gap, one ten or higher
      if (suited && tight === 4 && high >= 2) return true;            // suited, two gaps, two tens or higher
      return false;
    }
    if (n === 4) {
      if (Object.keys(cnt).some(function (r) { return cnt[r] === 2 && +r >= 10; })) return true;
      if (suited) return true;                                        // four to a flush
      if (uniq && span === 3 && rs[3] >= 10 && rs[3] < 14) return true;   // four to an outside straight, ten high or better
      if (uniq && rs[0] >= 10) return true;                          // four high cards toward a straight
      return false;
    }
    return false;
  }
  var api = { BETS: BETS, PAY: PAY, classify: classify, deal: deal, settle: settle, hint: hint };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_LIR = api;
})(this);
