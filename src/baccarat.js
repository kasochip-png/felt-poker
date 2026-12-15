// FELT Baccarat, Punto Banco (idea #77), shared by the server (real bank) and the odds audit.
// Cards from a fresh 8-deck shoe each hand. Tens and faces count 0, aces 1; a hand's total is the last digit of its sum.
// Player and Banker get two cards each. A natural (8 or 9) on either side stops the deal. Otherwise Player draws on 0 to 5,
// then Banker follows the standard tableau. Bets: Player pays 1 to 1, Banker pays 0.95 to 1 (5% commission),
// Tie pays 8 to 1; on a tie, Player and Banker bets push. House edge about 1.24% Player, 1.06% Banker, 14.4% Tie.
(function (root) {
  var MIN = 10, MAX = 10000, KINDS = ['player', 'banker', 'tie'];
  var SUITS = ['s', 'h', 'd', 'c'];
  function shoe(rnd) { var s = []; for (var d = 0; d < 8; d++) for (var k = 0; k < 4; k++) for (var r = 2; r <= 14; r++) s.push({ r: r, s: SUITS[k] }); for (var i = s.length - 1; i > 0; i--) { var j = rnd(i + 1), t = s[i]; s[i] = s[j]; s[j] = t; } return s; }
  function val(c) { return c.r === 14 ? 1 : c.r >= 10 ? 0 : c.r; }
  function total(h) { var t = 0; for (var i = 0; i < h.length; i++) t += val(h[i]); return t % 10; }
  function bankerDraws(b, p3) {   // p3: value of Player's third card, or -1 if Player stood
    if (p3 < 0) return b <= 5;
    if (b <= 2) return true;
    if (b === 3) return p3 !== 8;
    if (b === 4) return p3 >= 2 && p3 <= 7;
    if (b === 5) return p3 >= 4 && p3 <= 7;
    if (b === 6) return p3 === 6 || p3 === 7;
    return false;
  }
  // rnd(n) -> integer 0..n-1
  function coup(rnd) {
    var s = shoe(rnd), P = [s.pop(), s.pop()], B = [s.pop(), s.pop()];
    var pt = total(P), bt = total(B);
    if (pt < 8 && bt < 8) {
      var p3 = -1;
      if (pt <= 5) { var c = s.pop(); P.push(c); p3 = val(c); }
      if (bankerDraws(bt, p3)) B.push(s.pop());
    }
    pt = total(P); bt = total(B);
    return { player: P, banker: B, pt: pt, bt: bt, win: pt > bt ? 'player' : bt > pt ? 'banker' : 'tie' };
  }
  // bets: {player, banker, tie}; returns chips back (stake + winnings), commission rounded down
  function settle(bets, r) {
    var back = 0;
    if (r.win === 'tie') back += (bets.player || 0) + (bets.banker || 0) + (bets.tie || 0) * 9;
    else if (r.win === 'player') back += (bets.player || 0) * 2;
    else back += (bets.banker || 0) + Math.floor((bets.banker || 0) * 0.95);
    return back;
  }
  var api = { MIN: MIN, MAX: MAX, KINDS: KINDS, coup: coup, settle: settle, total: total, bankerDraws: bankerDraws };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_BACCARAT = api;
})(this);
