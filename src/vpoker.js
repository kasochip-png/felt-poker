// FELT Video Poker, Jacks or Better 8/5 (idea #87), shared by the server (real bank) and the odds audit.
// Five cards from a fresh 52-card deck. Hold any of them, draw once, and the final hand pays by the table
// (per chip bet, stake included): Royal Flush 800, Straight Flush 50, Four of a Kind 25, Full House 8, Flush 5,
// Straight 4, Three of a Kind 3, Two Pair 2, Jacks or Better 1. With perfect play this table pays back about 97.3%.
(function (root) {
  var BETS = [10, 25, 50, 100, 250, 500, 1000];
  var PAY = [['royal', 'Royal Flush', 800], ['sflush', 'Straight Flush', 50], ['quads', 'Four of a Kind', 25], ['full', 'Full House', 8], ['flush', 'Flush', 5],
    ['straight', 'Straight', 4], ['trips', 'Three of a Kind', 3], ['twopair', 'Two Pair', 2], ['jacks', 'Jacks or Better', 1]];
  var SUITS = ['s', 'h', 'd', 'c'];
  function deck(rnd) { var d = []; for (var s = 0; s < 4; s++) for (var r = 2; r <= 14; r++) d.push({ r: r, s: SUITS[s] }); for (var i = d.length - 1; i > 0; i--) { var j = rnd(i + 1), t = d[i]; d[i] = d[j]; d[j] = t; } return d; }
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
    else if (c[0] === 2) { for (var k in cnt) if (cnt[k] === 2 && +k >= 11) key = 'jacks'; }
    for (var p = 0; p < PAY.length; p++) if (PAY[p][0] === key) return { key: key, name: PAY[p][1], mult: PAY[p][2] };
    return { key: '', name: 'No win', mult: 0 };
  }
  // rnd(n) -> integer 0..n-1
  function deal(bet, rnd) { var d = deck(rnd); return { bet: bet, hand: d.splice(0, 5), deck: d, done: false }; }
  function draw(h, holds) { for (var i = 0; i < 5; i++) if (!holds[i]) h.hand[i] = h.deck.pop(); h.done = true; var c = classify(h.hand); h.result = c; h.back = h.bet * c.mult; return h; }
  var api = { BETS: BETS, PAY: PAY, classify: classify, deal: deal, draw: draw };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_VPOKER = api;
})(this);
