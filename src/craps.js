// FELT craps rules, shared by the server (real bank) and the browser (fun chips).
// One shooter (you). Line bets stay up until they win or lose; Field, Any 7 and Any Craps are one-roll bets.
//   Pass line: 7 or 11 on the come-out wins 1 to 1, 2/3/12 loses; any other number becomes the point,
//              then the point wins and a 7 loses.
//   Don't pass: the opposite, with 12 on the come-out a push (bar 12).
//   Place 6 / Place 8: win 7 to 6 when that number rolls, lose on a 7, stay up otherwise (not working on the come-out).
//   Field: 3, 4, 9, 10, 11 pay 1 to 1; 2 pays 2 to 1, 12 pays 3 to 1; 5, 6, 7, 8 lose.
//   Any 7 pays 4 to 1. Any Craps (2, 3, 12) pays 7 to 1. Yo (11) pays 15 to 1.
//   Horn (one roll, split four ways on 2, 3, 11, 12): 2 or 12 pays 27 to 4 on the whole bet, 3 or 11 pays 3 to 1.
//   C&E (one roll, half on Any Craps, half on 11): craps pays 3 to 1, 11 pays 7 to 1.
//   Hardways stay up until they win or lose: Hard 4 / Hard 10 pay 7 to 1, Hard 6 / Hard 8 pay 9 to 1 when rolled as a pair;
//   they lose on a 7 or when the number rolls the easy way. They're always working.
//   Buy 4 / Buy 10: true odds 2 to 1 when that number rolls, less a 5% commission on the bet (pays 1.95 to 1), lose on a 7.
//   Lay 4 / Lay 10: the opposite, win 1 to 2 on a 7 less 5% of the win (pays 0.475 to 1), lose on that number.
//   Like place bets they stay up and are off on the come-out.
//   Place 5 / Place 9: win 7 to 5. Come (once there is a point): plays like a new Pass line of its own. 7 or 11 wins, 2/3/12 loses,
//   any other number is that chip's own number (come4 ... come10) and wins 1 to 1 before a 7. Always working.
//   Odds behind the Pass line (podds) or Don't Pass (dodds), up to 10 times the line bet once there is a point: paid at the true
//   odds, 2 to 1 on 4/10, 3 to 2 on 5/9, 6 to 5 on 6/8 (the other way round for Don't), so the house keeps nothing on them.
(function (root) {
  var KINDS = ['pass', 'dont', 'place6', 'place8', 'field', 'any7', 'craps', 'yo', 'horn', 'ce', 'hard4', 'hard6', 'hard8', 'hard10', 'buy4', 'buy10', 'lay4', 'lay10', 'place5', 'place9', 'podds', 'dodds', 'come'];
  var LINE = ['pass', 'dont', 'place6', 'place8', 'hard4', 'hard6', 'hard8', 'hard10', 'buy4', 'buy10', 'lay4', 'lay10', 'place5', 'place9', 'podds', 'dodds', 'come4', 'come5', 'come6', 'come8', 'come9', 'come10'];   // bets that stay on the table between rolls
  var ONE = ['field', 'any7', 'craps', 'yo', 'horn', 'ce', 'come'];   // decided by the next roll (a come bet may move on to its own number)
  var AGAIN = ['field', 'any7', 'craps', 'yo', 'horn', 'ce'];   // the ones that go back down by themselves for the next roll
  var HOLD = ['pass', 'dont', 'place5', 'place6', 'place8', 'place9', 'buy4', 'buy10', 'lay4', 'lay10'];   // bets that keep the puck on
  var TRUE_ODDS = { 4: [2, 1], 10: [2, 1], 5: [3, 2], 9: [3, 2], 6: [6, 5], 8: [6, 5] }, ODDS_X = 10;
  var HARD = { hard4: [7, 4], hard10: [7, 10], hard6: [9, 6], hard8: [9, 8] };   // [pays to 1, number]
  var MIN = 10, MAX = 1e9;   // no table maximum (Kason: no max bets); your bank is the limit
  function blank() { var o = { p: 0 }; for (var i = 0; i < LINE.length; i++) o[LINE[i]] = 0; return o; }
  function holds(n) { return HOLD.some(function (k) { return n[k] > 0; }); }
  // why these new bets can't go down on this table, or ''
  function refuse(st, b) {
    if ((b.pass || b.dont) && st.p) return 'Pass and Don\u2019t Pass go down before the point is set.';
    if (b.come && !st.p) return 'Come opens once there is a point. Use the Pass Line first.';
    if ((b.podds || b.dodds) && !st.p) return 'Odds go down once there is a point.';
    if (b.podds && st.podds + b.podds > st.pass * ODDS_X) return st.pass ? 'Odds go up to ' + ODDS_X + ' times your Pass Line bet.' : 'Pass odds go behind a Pass Line bet.';
    if (b.dodds && st.dodds + b.dodds > st.dont * ODDS_X) return st.dont ? 'Odds go up to ' + ODDS_X + ' times your Don\u2019t Pass bet.' : 'These odds go behind a Don\u2019t Pass bet.';
    return '';
  }
  function clean(s) { var o = blank(); if (s) { o.p = [4, 5, 6, 8, 9, 10].indexOf(+s.p) >= 0 ? +s.p : 0; for (var i = 0; i < LINE.length; i++) o[LINE[i]] = Math.max(0, Math.round(+s[LINE[i]] || 0)); } return o; }
  // st: table state {p, pass, dont, place6, place8} (already includes any new line chips); one: {field, any7, craps}; d: [d1, d2]
  // returns {back: chips paid back (stake + winnings), st: new state, lines: [{k, won, amt}]}
  function roll(st, one, d) {
    // dice must be two whole numbers 1..6 (a bad pair like [0, 7] used to resolve as a 7), and one-roll stakes are
    // cleaned like line bets so NaN or negative amounts can never pay out
    if (!d || d.length !== 2 || d.some(function (x) { return x !== Math.floor(x) || x < 1 || x > 6; })) return { error: 'Bad dice.', back: 0, st: clean(st), lines: [], sum: 0 };
    var o1 = {}; for (var q in (one || {})) { var v = Math.round(+one[q]); o1[q] = isFinite(v) && v > 0 ? v : 0; } one = o1;
    var s = d[0] + d[1], back = 0, lines = [], n = clean(st);
    function res(k, amt, mult) { if (!amt) return; var won = mult > 0 ? Math.floor(amt * mult) : mult === 0 ? 0 : -amt; back += mult >= 0 ? amt + (mult > 0 ? Math.floor(amt * mult) : 0) : 0; lines.push({ k: k, amt: amt, won: won }); }
    if (one.field) res('field', one.field, s === 2 ? 2 : s === 12 ? 3 : [3, 4, 9, 10, 11].indexOf(s) >= 0 ? 1 : -1);
    if (one.any7) res('any7', one.any7, s === 7 ? 4 : -1);
    if (one.craps) res('craps', one.craps, s === 2 || s === 3 || s === 12 ? 7 : -1);
    if (one.yo) res('yo', one.yo, s === 11 ? 15 : -1);
    if (one.horn) res('horn', one.horn, s === 2 || s === 12 ? 27 / 4 : s === 3 || s === 11 ? 3 : -1);
    if (one.ce) res('ce', one.ce, s === 2 || s === 3 || s === 12 ? 3 : s === 11 ? 7 : -1);
    // hardways: win on the pair, lose on 7 or the easy way, otherwise stay up
    Object.keys(HARD).forEach(function (k) { if (!n[k]) return; var pay = HARD[k][0], num = HARD[k][1];
      if (s === num && d[0] === d[1]) { var w = n[k] * pay; back += w; lines.push({ k: k, amt: n[k], won: w, stay: true }); }
      else if (s === 7 || s === num) { res(k, n[k], -1); n[k] = 0; } });
    // come bets: the ones already on a number first, then the new one finds its number
    [4, 5, 6, 8, 9, 10].forEach(function (x) { var k = 'come' + x; if (n[k] && (s === x || s === 7)) { res(k, n[k], s === x ? 1 : -1); n[k] = 0; } });
    if (one.come) { if (s === 7 || s === 11) res('come', one.come, 1); else if (s === 2 || s === 3 || s === 12) res('come', one.come, -1); else { n['come' + s] += one.come; lines.push({ k: 'come', amt: one.come, won: 0, stay: true, to: s }); } }
    if (n.p && (s === n.p || s === 7)) { var t = TRUE_ODDS[n.p], hit = s === n.p, w1;
      if (n.podds) { w1 = hit ? Math.floor(n.podds * t[0] / t[1]) : -n.podds; if (hit) back += n.podds + w1; lines.push({ k: 'podds', amt: n.podds, won: w1 }); n.podds = 0; }
      if (n.dodds) { w1 = hit ? -n.dodds : Math.floor(n.dodds * t[1] / t[0]); if (!hit) back += n.dodds + w1; lines.push({ k: 'dodds', amt: n.dodds, won: w1 }); n.dodds = 0; } }
    if (n.p) {
      [5, 6, 8, 9].forEach(function (x) { var k = 'place' + x; if (!n[k]) return; if (s === x) { var w = Math.floor(n[k] * 7 / (x === 6 || x === 8 ? 6 : 5)); back += w; lines.push({ k: k, amt: n[k], won: w, stay: true }); } else if (s === 7) { res(k, n[k], -1); n[k] = 0; } });
      [4, 10].forEach(function (x) { var k = 'buy' + x, l = 'lay' + x, w;
        if (n[k]) { if (s === x) { w = Math.floor(n[k] * 1.95); back += w; lines.push({ k: k, amt: n[k], won: w, stay: true }); } else if (s === 7) { res(k, n[k], -1); n[k] = 0; } }
        if (n[l]) { if (s === 7) { w = Math.floor(n[l] * 0.475); back += w; lines.push({ k: l, amt: n[l], won: w, stay: true }); } else if (s === x) { res(l, n[l], -1); n[l] = 0; } } });
      if (s === n.p) { res('pass', n.pass, 1); res('dont', n.dont, -1); n.pass = n.dont = 0; n.p = 0; }
      else if (s === 7) { res('pass', n.pass, -1); res('dont', n.dont, 1); n.pass = n.dont = 0; n.p = 0; }
    } else {
      if (s === 7 || s === 11) { res('pass', n.pass, 1); res('dont', n.dont, -1); n.pass = n.dont = 0; }
      else if (s === 2 || s === 3) { res('pass', n.pass, -1); res('dont', n.dont, 1); n.pass = n.dont = 0; }
      else if (s === 12) { res('pass', n.pass, -1); res('dont', n.dont, 0); n.pass = n.dont = 0; }
      else if (holds(n)) n.p = s;
    }
    // with no point, place bets just wait (they are off on the come-out); with no line or place bets left, the puck goes off
    if (!holds(n)) n.p = 0;   // hardways don't hold the puck
    return { back: back, st: n, lines: lines, sum: s };
  }
  function onTable(st) { var t = 0; for (var i = 0; i < LINE.length; i++) t += (st && st[LINE[i]]) || 0; return t; }
  var api = { KINDS: KINDS, LINE: LINE, ONE: ONE, AGAIN: AGAIN, refuse: refuse, ODDS_X: ODDS_X, HARD: HARD, MIN: MIN, MAX: MAX, blank: blank, clean: clean, roll: roll, onTable: onTable };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_CRAPS = api;
})(this);
