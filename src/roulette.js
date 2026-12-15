// FELT roulette wheels (idea #97 and #99), shared by the server (real bank), the page and the odds audit.
// eu: single zero. fr: single zero, La Partage (even-money bets get half back on 0).
// us: 0 and 00 (00 is number 37 here). lightning: single zero; 1 to 5 numbers are struck each spin with 50x to 500x,
// a straight bet on a struck number pays that instead, and an unstruck straight bet pays 29 to 1.
(function (root) {
  var MODES = ['eu', 'fr', 'us', 'lightning'];
  var NAMES = { eu: 'European', fr: 'French', us: 'American', lightning: 'Lightning' };
  var ORDER_EU = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
  var ORDER_US = [0,28,9,26,30,11,7,20,32,17,5,22,34,15,3,24,36,13,1,37,27,10,25,29,12,8,19,31,18,6,21,33,16,4,23,35,14,2];
  var RED = [1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36];
  var LMULT = [50, 100, 150, 200, 300, 400, 500], LWT = [470, 300, 120, 60, 35, 10, 5];   // per 1,000 strikes
  var EVEN = { red: 1, black: 1, odd: 1, even: 1, low: 1, high: 1 };
  function mode(m) { return MODES.indexOf(m) >= 0 ? m : 'eu'; }
  function pockets(m) { return mode(m) === 'us' ? 38 : 37; }
  function order(m) { return mode(m) === 'us' ? ORDER_US : ORDER_EU; }
  function label(n) { return n === 37 ? '00' : String(n); }
  function color(n) { return n === 0 || n === 37 ? 'g' : RED.indexOf(n) >= 0 ? 'r' : 'k'; }
  // chips back per chip bet (stake included): 0 = lost. lit = [{n, m}] for lightning.
  function back(k, num, n, m, lit) {
    m = mode(m);
    if (k === 'n') {
      if (num !== n) return 0;
      if (m === 'lightning') { for (var i = 0; i < (lit || []).length; i++) if (lit[i].n === n) return lit[i].m + 1; return 30; }
      return 36;
    }
    if (n === 0 || n === 37) return (m === 'fr' && EVEN[k]) ? 0.5 : 0;
    var red = RED.indexOf(n) >= 0;
    switch (k) {
      case 'red': return red ? 2 : 0; case 'black': return red ? 0 : 2;
      case 'odd': return n % 2 ? 2 : 0; case 'even': return n % 2 ? 0 : 2;
      case 'low': return n <= 18 ? 2 : 0; case 'high': return n >= 19 ? 2 : 0;
      case 'd1': case 'd2': case 'd3': return Math.ceil(n / 12) === +k[1] ? 3 : 0;
      case 'c1': case 'c2': case 'c3': return ((n - 1) % 3) + 1 === +k[1] ? 3 : 0;
    }
    return 0;
  }
  // rnd(n) -> integer 0..n-1
  function strike(rnd) {
    var k = 1 + rnd(5), out = [], used = {};
    while (out.length < k) {
      var n = rnd(37); if (used[n]) continue; used[n] = 1;
      var r = rnd(1000), acc = 0, mm = LMULT[0];
      for (var j = 0; j < LWT.length; j++) { acc += LWT[j]; if (r < acc) { mm = LMULT[j]; break; } }
      out.push({ n: n, m: mm });
    }
    return out;
  }
  // payout for a whole bet list: bets [{k, n, amt}] -> chips back (whole chips, rounded down)
  function settle(bets, n, m, lit) { var t = 0; bets.forEach(function (b) { t += b.amt * back(b.k, b.n, n, m, lit); }); return Math.floor(t); }
  var api = { MODES: MODES, NAMES: NAMES, ORDER_EU: ORDER_EU, ORDER_US: ORDER_US, RED: RED, LMULT: LMULT, LWT: LWT,
    mode: mode, pockets: pockets, order: order, label: label, color: color, back: back, strike: strike, settle: settle };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_RL = api;
})(this);
