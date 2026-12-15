// FELT Keno (idea #88), shared by the server (real bank) and the odds audit.
// Pick 1 to 10 numbers from 1 to 80. Twenty numbers are drawn. The pay table for how many you picked says what each
// number of hits pays, per chip bet, stake included. Each table pays back about 90 to 93% (checked in src/odds-audit.js).
(function (root) {
  var BETS = [10, 25, 50, 100];
  var PAY = {"1": {"1": 3.7}, "2": {"2": 15.5}, "3": {"2": 2, "3": 45}, "4": {"2": 1.5, "3": 6, "4": 110}, "5": {"3": 3.5, "4": 18.5, "5": 610}, "6": {"3": 2, "4": 5.5, "5": 90, "6": 1600}, "7": {"3": 1, "4": 3.5, "5": 25, "6": 285, "7": 5700}, "8": {"4": 2, "5": 13.5, "6": 100, "7": 1300, "8": 10000}, "9": {"4": 1, "5": 5.5, "6": 45, "7": 340, "8": 4500, "9": 10000}, "10": {"0": 2, "5": 3.5, "6": 20, "7": 135, "8": 1100, "9": 5500, "10": 10000}};
  function clean(picks) {
    if (!Array.isArray(picks)) return null; var seen = {}, out = [];
    for (var i = 0; i < picks.length; i++) { var n = Math.floor(+picks[i]); if (!(n >= 1 && n <= 80) || seen[n]) return null; seen[n] = 1; out.push(n); }
    return out.length >= 1 && out.length <= 10 ? out.sort(function (a, b) { return a - b; }) : null;
  }
  // rnd(n) -> integer 0..n-1
  function draw(rnd) { var a = []; for (var i = 1; i <= 80; i++) a.push(i); for (var j = 0; j < 20; j++) { var k = j + rnd(80 - j), t = a[j]; a[j] = a[k]; a[k] = t; } return a.slice(0, 20); }
  function play(bet, picks, rnd) {
    var d = draw(rnd), hits = picks.filter(function (n) { return d.indexOf(n) >= 0; }), m = (PAY[picks.length] || {})[hits.length] || 0;
    return { bet: bet, picks: picks, drawn: d, hits: hits, mult: m, win: Math.floor(bet * m) };
  }
  var api = { BETS: BETS, PAY: PAY, clean: clean, draw: draw, play: play };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_KENO = api;
})(this);
