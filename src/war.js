// FELT Casino War (idea #85), shared by the server (real bank) and the odds audit.
// You and the dealer each get one card from a fresh 6-deck shoe; aces are high, suits don't matter.
//   Higher card wins even money. Lower card loses.
//   A tie: surrender (get half your bet back) or go to war (add a bet equal to the first, three cards are burned,
//   then one card each). Win or tie the war: your first bet wins even money and the war bet comes back. Lose: both bets lose.
(function (root) {
  var BETS = [10, 25, 50, 100, 250, 500, 1000];
  function shoe(rnd) { var s = []; for (var d = 0; d < 6; d++) for (var r = 2; r <= 14; r++) for (var k = 0; k < 4; k++) s.push(r); for (var i = s.length - 1; i > 0; i--) { var j = rnd(i + 1), t = s[i]; s[i] = s[j]; s[j] = t; } return s; }
  // rnd(n) -> integer 0..n-1
  function deal(bet, rnd) { var s = shoe(rnd), you = s.pop(), dealer = s.pop(); return { bet: bet, you: you, dealer: dealer, shoe: s, outcome: you > dealer ? 'win' : you < dealer ? 'lose' : 'tie', back: you > dealer ? bet * 2 : 0 }; }
  function war(h) { h.shoe.pop(); h.shoe.pop(); h.shoe.pop(); var y = h.shoe.pop(), d = h.shoe.pop(); var won = y >= d; return { you2: y, dealer2: d, outcome: won ? 'warwin' : 'warlose', back: won ? h.bet * 3 : 0, stake: h.bet * 2 }; }
  function surrender(h) { return { outcome: 'surrender', back: Math.floor(h.bet / 2) }; }
  var api = { BETS: BETS, deal: deal, war: war, surrender: surrender };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_WAR = api;
})(this);
