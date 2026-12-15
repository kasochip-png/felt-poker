// FELT Sic Bo (idea #84), shared by the server (real bank) and the odds audit. Three dice per roll.
//   Small (total 4 to 10) and Big (11 to 17) pay 1 to 1 and lose on any triple.
//   Any Triple pays 30 to 1. Totals pay: 4 or 17 60 to 1, 5 or 16 30 to 1, 6 or 15 17 to 1, 7 or 14 12 to 1,
//   8 or 13 8 to 1, 9 or 12 7 to 1, 10 or 11 6 to 1. A single number pays 1 to 1 for each die that shows it (1, 2 or 3 to 1).
(function (root) {
  var MIN = 10, MAX = 10000;
  var TOT = { 4: 60, 5: 30, 6: 17, 7: 12, 8: 8, 9: 7, 10: 6, 11: 6, 12: 7, 13: 8, 14: 12, 15: 17, 16: 30, 17: 60 };
  var KEYS = ['small', 'big', 'triple'];
  for (var t = 4; t <= 17; t++) KEYS.push('t' + t);
  for (var n = 1; n <= 6; n++) KEYS.push('n' + n);
  // winnings multiple for one bet key on dice d (0 or more), or -1 if it loses
  function mult(k, d) {
    var s = d[0] + d[1] + d[2], tri = d[0] === d[1] && d[1] === d[2];
    if (k === 'small') return !tri && s <= 10 ? 1 : -1;
    if (k === 'big') return !tri && s >= 11 ? 1 : -1;
    if (k === 'triple') return tri ? 30 : -1;
    if (k.charAt(0) === 't') return s === +k.slice(1) ? TOT[s] : -1;
    if (k.charAt(0) === 'n') { var c = 0, v = +k.slice(1); for (var i = 0; i < 3; i++) if (d[i] === v) c++; return c ? c : -1; }
    return -1;
  }
  // bets: {key: chips}; returns chips back (stake + winnings)
  function settle(bets, d) { var back = 0; for (var k in bets) { var m = mult(k, d); if (m >= 0) back += bets[k] * (1 + m); } return back; }
  function roll(rnd) { return [1 + rnd(6), 1 + rnd(6), 1 + rnd(6)]; }
  var api = { MIN: MIN, MAX: MAX, KEYS: KEYS, TOT: TOT, mult: mult, settle: settle, roll: roll };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_SICBO = api;
})(this);
