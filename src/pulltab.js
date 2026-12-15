// FELT pull tabs (Kason's "hyper-realistic pull tabs"), shared by the server (real bank), the page and the odds audit.
// A ticket has five windows behind perforated tabs, three symbols each. Three of a kind across one window wins
// that symbol's prize. A ticket wins at most once. About 91% comes back over time; about 1 ticket in 3 wins something.
(function (root) {
  var PRICES = [10, 25, 100, 500];
  var SYMS = ['clover', 'lemon', 'cherry', 'bell', 'star', 'gem', 'seven'];
  var MULTS = [1, 2, 5, 10, 25, 100, 500];
  var ODDS = [1800, 1100, 360, 140, 36, 5, 1];   // per 10,000 tickets
  // rnd(n) -> integer 0..n-1
  function ticket(price, rnd) {
    var roll = rnd(10000), win = -1, acc = 0;
    for (var i = 0; i < ODDS.length; i++) { acc += ODDS[i]; if (roll < acc) { win = i; break; } }
    var rows = [], at = win >= 0 ? rnd(5) : -1;
    for (var w = 0; w < 5; w++) {
      if (w === at) { rows.push([win, win, win]); continue; }
      var r;
      do { r = [rnd(SYMS.length), rnd(SYMS.length), rnd(SYMS.length)]; } while (r[0] === r[1] && r[1] === r[2]);
      rows.push(r);
    }
    return { price: price, rows: rows, line: at, win: win >= 0 ? MULTS[win] * price : 0, sym: win };
  }
  function rtp() { var s = 0; for (var i = 0; i < ODDS.length; i++) s += ODDS[i] * MULTS[i]; return s / 10000; }
  var api = { PRICES: PRICES, SYMS: SYMS, MULTS: MULTS, ODDS: ODDS, ticket: ticket, rtp: rtp };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_PULLTAB = api;
})(this);
