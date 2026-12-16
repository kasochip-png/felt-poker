// FELT Ultimate Texas Hold'em (idea #9), shared by the server (real bank), the page and the odds audit.
// You post an Ante and an equal Blind, and may add a Trips bet. You and the dealer get two cards each; five shared cards.
//   Before the flop: check, or Play 3x or 4x the Ante. On the flop: check, or Play 2x. On the river: Play 1x, or fold.
//   Once you Play you make no more choices and the rest of the board is dealt.
// Best five of seven wins. The dealer needs a pair or better to open; if not, the Ante pushes.
//   Win: Ante (if the dealer opens) and Play pay 1 to 1; the Blind pays only with a straight or better
//   (straight 1, flush 3 to 2, full house 3, quads 10, straight flush 50, royal 500 to 1) and otherwise pushes.
//   Lose: Ante, Blind and Play lose (the Ante pushes when the dealer doesn't open). Tie: all push. Fold: Ante and Blind lose.
//   Trips pays on your own final hand, even if you fold: trips 3, straight 5, flush 6, full house 8, quads 30, straight flush 40, royal 50.
(function (root) {
  var FE = root && root.FE ? root.FE : (typeof require === 'function' ? require('./engine.js') : null);
  var BETS = [10, 25, 50, 100, 250];
  var BLIND = { 4: 1, 5: 1.5, 6: 3, 7: 10, 8: 50, 9: 500 };
  var TRIPS = { 3: 3, 4: 5, 5: 6, 6: 8, 7: 30, 8: 40, 9: 50 };
  var SUITS = ['s', 'h', 'd', 'c'];
  // rnd(n) -> integer 0..n-1
  function deal(rnd) { var d = []; for (var s = 0; s < 4; s++) for (var r = 2; r <= 14; r++) d.push({ r: r, s: SUITS[s] }); for (var i = 0; i < 9; i++) { var j = i + rnd(d.length - i), t = d[i]; d[i] = d[j]; d[j] = t; } return { you: d.slice(0, 2), dealer: d.slice(2, 4), board: d.slice(4, 9) }; }
  // play: chips on Play (0 when folded)
  function settle(h, ante, trips, play) {
    var ys = FE.eval7(h.you.concat(h.board)), ds = FE.eval7(h.dealer.concat(h.board)), yc = FE.handCategory(ys), dc = FE.handCategory(ds);
    var tw = trips && TRIPS[yc] ? trips * (TRIPS[yc] + 1) : 0, opens = dc >= 1, back = 0, out;
    if (!play) out = 'fold';
    else {
      var c = ys > ds ? 1 : ys < ds ? -1 : 0; out = c > 0 ? 'win' : c < 0 ? 'lose' : 'push';
      if (c > 0) back = (opens ? 2 * ante : ante) + 2 * play + (BLIND[yc] ? Math.floor(ante * (BLIND[yc] + 1)) : ante);
      else if (c === 0) back = 2 * ante + play;
      else back = opens ? 0 : ante;
    }
    return { outcome: out, you: h.you, dealer: h.dealer, board: h.board, yourHand: FE.handName(ys), dealerHand: FE.handName(ds), opens: opens, tripsWin: tw, back: back + tw, staked: 2 * ante + trips + play };
  }
  // a simple strategy for the hint line and the odds audit (close to, but a bit worse than, the best play)
  function pairWithHole(you, board) { var rs = {}; board.forEach(function (c) { rs[c.r] = (rs[c.r] || 0) + 1; }); return you[0].r === you[1].r || you.some(function (c) { return rs[c.r]; }); }
  function hint(you, board) {
    var hi = Math.max(you[0].r, you[1].r), lo = Math.min(you[0].r, you[1].r), suited = you[0].s === you[1].s;
    if (!board.length) return (hi === lo && hi >= 3) || hi === 14 || (hi === 13 && (suited || lo >= 10)) || (hi === 13 && suited && lo >= 5) || (hi === 12 && (lo >= 8 || (suited && lo >= 6))) || (hi === 11 && suited && lo >= 10) ? 4 : 0;
    var cat = FE.handCategory(FE.eval7(you.concat(board))), bc = board.length >= 5 ? FE.handCategory(FE.eval7(board)) : -1;
    if (board.length === 3) return cat >= 2 && cat > bc || (cat === 1 && pairWithHole(you, board) && !(hi === lo && hi === 2)) ? 2 : 0;
    // on the river, work it out exactly: play 1x when that loses less than folding (fold costs Ante and Blind)
    var seen = you.concat(board), left = [], ys = FE.eval7(seen), w = 0, t = 0, n = 0;
    for (var s = 0; s < 4; s++) for (var r = 2; r <= 14; r++) if (!seen.some(function (c) { return c.r === r && c.s === SUITS[s]; })) left.push({ r: r, s: SUITS[s] });
    var opensL = 0, winQ = 0, winN = 0;
    for (var a = 0; a < left.length; a++) for (var b = a + 1; b < left.length; b++) { var ds = FE.eval7([left[a], left[b]].concat(board)), op = FE.handCategory(ds) >= 1; n++;
      if (ys > ds) { if (op) winQ++; else winN++; } else if (ys === ds) t++; else if (!op) opensL++; }
    // per unit of Ante, Blind paid as push on a plain win (a small underestimate when you hold a straight or better)
    var ev = (winQ * 2 + winN * 1 - (n - winQ - winN - t - opensL) * 3 - opensL * 2) / n;
    return ev > -2 ? 1 : 0;
  }
  var api = { BETS: BETS, BLIND: BLIND, TRIPS: TRIPS, deal: deal, settle: settle, hint: hint };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_UTH = api;
})(this);
