// FELT Crash (idea #116, solo version), shared by the server (real bank), the page and the odds audit.
// A multiplier climbs from 1.00x. Cash out before it crashes to win your bet times the multiplier; if it crashes first, the bet is lost.
// The crash point is fixed when the round starts: the chance it reaches x or more is 0.97 / x, so any cash-out plan pays back about 97%.
// About 3 rounds in 100 crash at 1.00x straight away. You can set an auto cash-out so the server cashes you out at that multiplier.
(function (root) {
  var BETS = [10, 25, 50, 100, 250, 500, 1000];
  var AUTOS = [0, 1.5, 2, 3, 5, 10, 25];
  var K = 0.00006;           // growth per millisecond: 2x at about 11.6 s, 10x at about 38 s
  var MAX = 1000;
  // u in [0, 1)
  function point(u) { var x = Math.floor(97 / (1 - u)) / 100; return Math.min(MAX, Math.max(1, x)); }
  function multAt(ms) { return Math.max(1, Math.floor(100 * Math.exp(K * Math.max(0, ms))) / 100); }
  function timeOf(m) { return Math.log(m) / K; }
  // h: {bet, x, auto, t0}; now: ms; cash: true when the player asks to cash out now
  function resolve(h, now, cash) {
    var el = now - h.t0, tx = h.x > 1 ? timeOf(h.x) : 0;
    if (h.auto && h.auto < h.x && el >= timeOf(h.auto)) return { state: 'cashed', m: h.auto, win: Math.floor(h.bet * h.auto), x: h.x };
    if (el >= tx) return { state: 'crashed', m: h.x, win: 0, x: h.x };
    var m = multAt(el); if (m >= h.x) return { state: 'crashed', m: h.x, win: 0, x: h.x };
    if (cash) return { state: 'cashed', m: m, win: Math.floor(h.bet * m), x: h.x };
    return { state: 'flight', m: m };
  }
  var api = { BETS: BETS, AUTOS: AUTOS, K: K, MAX: MAX, point: point, multAt: multAt, timeOf: timeOf, resolve: resolve };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_CRASH = api;
})(this);
