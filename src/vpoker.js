// FELT video poker (Jacks or Better, 8/5 pay table), shared by the server (real bank) and the browser (fun chips).
// Deal 5, hold any, draw once. Pays (times your bet): Royal 250 (800 on a 5x max bet is not used: one bet size),
// straight flush 50, four of a kind 25, full house 8, flush 5, straight 4, three of a kind 3, two pair 2,
// a pair of jacks or better 1 (your bet back). With good play this returns about 97% (a 3% house edge).
(function (root) {
  var R = '23456789TJQKA', S = 'shdc';
  var PAY = [
    ['royal', 'Royal flush', 250], ['sf', 'Straight flush', 50], ['quads', 'Four of a kind', 25], ['full', 'Full house', 8],
    ['flush', 'Flush', 5], ['straight', 'Straight', 4], ['trips', 'Three of a kind', 3], ['two', 'Two pair', 2], ['jacks', 'Jacks or better', 1]
  ];
  var BETS = [10, 25, 50, 100, 250, 500, 1000];
  function deck() { var d = []; for (var i = 0; i < 13; i++) for (var j = 0; j < 4; j++) d.push(R[i] + S[j]); return d; }
  function rank(c) { return R.indexOf(c[0]); }
  // returns [multiplier, name, key]
  function pay(h) {
    var rs = h.map(rank).sort(function (a, b) { return a - b; }), cnt = {}, k;
    for (k = 0; k < 5; k++) cnt[rs[k]] = (cnt[rs[k]] || 0) + 1;
    var groups = Object.keys(cnt).map(function (x) { return [cnt[x], +x]; }).sort(function (a, b) { return b[0] - a[0] || b[1] - a[1]; });
    var flush = h.every(function (c) { return c[1] === h[0][1]; });
    var uniq = groups.length === 5, wheel = uniq && rs[4] === 12 && rs[3] === 3;
    var straight = uniq && (rs[4] - rs[0] === 4 || wheel);
    var key = null;
    if (straight && flush) key = rs[0] === 8 ? 'royal' : 'sf';
    else if (groups[0][0] === 4) key = 'quads';
    else if (groups[0][0] === 3 && groups[1][0] === 2) key = 'full';
    else if (flush) key = 'flush';
    else if (straight) key = 'straight';
    else if (groups[0][0] === 3) key = 'trips';
    else if (groups[0][0] === 2 && groups[1][0] === 2) key = 'two';
    else if (groups[0][0] === 2 && groups[0][1] >= 9) key = 'jacks';
    for (k = 0; k < PAY.length; k++) if (PAY[k][0] === key) return [PAY[k][2], PAY[k][1], key];
    return [0, 'No win', null];
  }
  function valid(h) {
    if (!Array.isArray(h) || h.length !== 5) return false;
    var seen = {};
    for (var i = 0; i < 5; i++) { var c = h[i]; if (typeof c !== 'string' || c.length !== 2 || R.indexOf(c[0]) < 0 || S.indexOf(c[1]) < 0 || seen[c]) return false; seen[c] = 1; }
    return true;
  }
  // draw: replace every card not held with cards from the 47 not dealt. rnd(n) returns an integer 0..n-1.
  function draw(h, hold, rnd) {
    var rest = deck().filter(function (c) { return h.indexOf(c) < 0; }), out = h.slice();
    for (var i = 0; i < 5; i++) if (!(hold && hold[i])) { var j = rnd(rest.length); out[i] = rest[j]; rest.splice(j, 1); }
    return out;
  }
  function deal(rnd) { var d = deck(), out = []; for (var i = 0; i < 5; i++) { var j = rnd(d.length); out.push(d[j]); d.splice(j, 1); } return out; }
  // simple "hint" strategy (good, not perfect): what most players should hold
  function hint(h) {
    var p = pay(h), rs = h.map(rank), suits = h.map(function (c) { return c[1]; }), i, s;
    var all = [1, 1, 1, 1, 1], none = [0, 0, 0, 0, 0];
    if (p[0] >= 4 && p[2] !== 'trips' && p[2] !== 'two') return all;     // straight or better: keep it
    function heldBy(f) { return h.map(function (c, i) { return f(c, i) ? 1 : 0; }); }
    var cnt = {}; rs.forEach(function (r) { cnt[r] = (cnt[r] || 0) + 1; });
    // four to a royal
    for (s = 0; s < 4; s++) { var roy = heldBy(function (c) { return c[1] === S[s] && rank(c) >= 8; }); if (roy.reduce(function (a, b) { return a + b; }) >= 4) return roy; }
    if (p[2] === 'trips' || p[2] === 'two' || p[2] === 'quads' || p[2] === 'full') return heldBy(function (c) { return cnt[rank(c)] >= 2; });
    // four to a straight flush / four to a flush
    for (s = 0; s < 4; s++) { var fl = heldBy(function (c) { return c[1] === S[s]; }); if (fl.reduce(function (a, b) { return a + b; }) === 4) return fl; }
    if (p[2] === 'jacks') return heldBy(function (c) { return cnt[rank(c)] === 2; });
    for (s = 0; s < 4; s++) { var r3 = heldBy(function (c) { return c[1] === S[s] && rank(c) >= 8; }); if (r3.reduce(function (a, b) { return a + b; }) === 3) return r3; }
    // low pair
    for (i = 0; i < 5; i++) if (cnt[rs[i]] === 2) return heldBy(function (c) { return cnt[rank(c)] === 2; });
    // four to an open straight
    var u = Object.keys(cnt).map(Number).sort(function (a, b) { return a - b; });
    for (var a = 0; a + 3 < u.length; a++) if (u[a + 3] - u[a] === 3 && u[a + 3] < 12) { var lo = u[a], used = {}; return heldBy(function (c) { var r = rank(c); if (r >= lo && r <= lo + 3 && !used[r]) { used[r] = 1; return true; } return false; }); }
    // high cards (jack or better), at most two, prefer suited
    var hi = []; for (i = 0; i < 5; i++) if (rs[i] >= 9) hi.push(i);
    if (hi.length > 2) { hi.sort(function (x, y) { return rs[x] - rs[y]; }); hi = hi.slice(0, 2); }
    if (hi.length) return h.map(function (c, i) { return hi.indexOf(i) >= 0 ? 1 : 0; });
    return none;
  }
  var api = { PAY: PAY, BETS: BETS, deck: deck, pay: pay, valid: valid, draw: draw, deal: deal, hint: hint };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_VP = api;
})(this);
