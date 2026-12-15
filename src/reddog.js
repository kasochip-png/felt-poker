// FELT Red Dog (idea #86), shared by the server (real bank) and the odds audit.
// Two cards from a fresh 6-deck shoe; aces are high, suits don't matter.
//   Next to each other (like 7 and 8): a push, your bet comes back.
//   A pair: a third card is dealt. Three of a kind pays 11 to 1, anything else is a push.
//   Otherwise the gap ("spread") is shown, you may raise (double your bet), then a third card is dealt.
//   Inside the gap pays by spread: 1 pays 5 to 1, 2 pays 4 to 1, 3 pays 2 to 1, 4 or more pays even money. Outside loses.
(function (root) {
  var BETS = [10, 25, 50, 100, 250, 500, 1000];
  var PAY = function (spread) { return spread === 1 ? 5 : spread === 2 ? 4 : spread === 3 ? 2 : 1; };
  function shoe(rnd) { var s = []; for (var d = 0; d < 6; d++) for (var r = 2; r <= 14; r++) for (var k = 0; k < 4; k++) s.push(r); for (var i = s.length - 1; i > 0; i--) { var j = rnd(i + 1), t = s[i]; s[i] = s[j]; s[j] = t; } return s; }
  // rnd(n) -> integer 0..n-1
  function deal(bet, rnd) {
    var s = shoe(rnd), a = s.pop(), b = s.pop(), lo = Math.min(a, b), hi = Math.max(a, b);
    var h = { bet: bet, c1: a, c2: b, shoe: s, spread: hi - lo - 1, done: false };
    if (hi - lo === 1) { h.done = true; h.outcome = 'push'; h.back = bet; h.stake = bet; }
    else if (hi === lo) { var c = s.pop(); h.c3 = c; h.done = true; h.stake = bet; if (c === a) { h.outcome = 'trips'; h.back = bet * 12; } else { h.outcome = 'push'; h.back = bet; } }
    return h;
  }
  function finish(h, raise) {
    if (h.done) return h;
    var c = h.shoe.pop(), lo = Math.min(h.c1, h.c2), hi = Math.max(h.c1, h.c2);
    h.c3 = c; h.raised = !!raise; h.stake = raise ? h.bet * 2 : h.bet; h.done = true;
    if (c > lo && c < hi) { h.outcome = 'win'; h.pay = PAY(h.spread); h.back = h.stake * (1 + h.pay); }
    else { h.outcome = 'lose'; h.back = 0; }
    return h;
  }
  var api = { BETS: BETS, PAY: PAY, deal: deal, finish: finish };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_REDDOG = api;
})(this);
