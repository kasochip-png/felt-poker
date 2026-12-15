// FELT scratch-off tickets (idea #113), shared by the server (real bank) and the odds audit.
// Nine panels. Three matching amounts win that amount; a ticket wins at most once. About 93% comes back over time.
(function (root) {
  var PRICES = [100, 500, 1000];
  var MULTS = [1, 2, 5, 10, 50, 500];
  var ODDS = [2400, 1100, 360, 140, 20, 1];   // per 10,000 tickets
  // rnd(n) -> integer 0..n-1
  function ticket(price, rnd) {
    var roll = rnd(10000), win = 0, acc = 0;
    for (var i = 0; i < ODDS.length; i++) { acc += ODDS[i]; if (roll < acc) { win = MULTS[i]; break; } }
    var cells = [], count = {};
    if (win) { cells.push(win, win, win); count[win] = 3; }
    while (cells.length < 9) { var m = MULTS[rnd(MULTS.length)]; if ((count[m] || 0) >= 2 || m === win) continue; count[m] = (count[m] || 0) + 1; cells.push(m); }
    for (var j = cells.length - 1; j > 0; j--) { var k = rnd(j + 1), t = cells[j]; cells[j] = cells[k]; cells[k] = t; }
    return { price: price, cells: cells.map(function (m) { return m * price; }), win: win * price };
  }
  var api = { PRICES: PRICES, MULTS: MULTS, ODDS: ODDS, ticket: ticket };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_SCRATCH = api;
})(this);
