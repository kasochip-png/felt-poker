// FELT Plinko (idea #115), shared by the server (real bank) and the odds audit.
// The chip bounces left or right at every row of pegs (50/50), so it lands in slot k with chance C(rows,k)/2^rows.
// Each table of multipliers pays back about 97 to 98 chips of every 100 over time (checked in src/odds-audit.js).
(function (root) {
  var BETS = [10, 25, 50, 100, 250, 500, 1000];
  var ROWS = [8, 12, 16], RISKS = ['low', 'medium', 'high'];
  var TABLE = {"8": {"low": [2.9, 2.0, 1.4, 0.9, 0.45, 0.9, 1.4, 2.0, 2.9], "medium": [6.5, 3.4, 1.7, 0.65, 0.2, 0.65, 1.7, 3.4, 6.5], "high": [18, 6.3, 1.7, 0.15, 0, 0.15, 1.7, 6.3, 18]}, "12": {"low": [5, 3.7, 2.6, 1.8, 1.2, 0.8, 0.35, 0.8, 1.2, 1.8, 2.6, 3.7, 5], "medium": [16, 9, 5, 2.5, 1.2, 0.4, 0.2, 0.4, 1.2, 2.5, 5, 9, 16], "high": [70, 26, 9.5, 3.1, 0.6, 0, 0, 0, 0.6, 3.1, 9.5, 26, 70]}, "16": {"low": [9, 6.5, 4.6, 3.3, 2.3, 1.6, 1.05, 0.65, 0.4, 0.65, 1.05, 1.6, 2.3, 3.3, 4.6, 6.5, 9], "medium": [43, 24, 13.5, 7.4, 3.9, 2, 0.7, 0.25, 0.2, 0.25, 0.7, 2, 3.9, 7.4, 13.5, 24, 43], "high": [290, 111, 42, 15.6, 5.4, 1.4, 0, 0, 0, 0, 0, 1.4, 5.4, 15.6, 42, 111, 290]}};
  // rnd(n) -> integer 0..n-1
  function drop(bet, rows, risk, rnd) {
    var path = [], slot = 0;
    for (var i = 0; i < rows; i++) { var r = rnd(2); path.push(r); slot += r; }
    var mult = TABLE[rows][risk][slot];
    return { bet: bet, rows: rows, risk: risk, path: path, slot: slot, mult: mult, win: Math.floor(bet * mult) };
  }
  var api = { BETS: BETS, ROWS: ROWS, RISKS: RISKS, TABLE: TABLE, drop: drop };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_PLINKO = api;
})(this);
