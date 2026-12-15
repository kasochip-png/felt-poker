// FELT Hi-Lo (idea #114), shared by the server (real bank) and the odds audit.
// A card is shown (2 to Ace, from an endless deck). Guess whether the next is higher or lower.
// Each right guess multiplies what you hold by 0.97 / (chance of that guess), so every guess has the same 3% house edge.
// The same rank, or a wrong guess, loses what you hold. Cash out any time after the first right guess. Ten right guesses or 100x cashes out for you.
(function (root) {
  var BETS = [10, 25, 50, 100, 250, 500, 1000], EDGE = 0.97, MAX_STEPS = 10, MAX_X = 100;
  function p(r, dir) { return dir === 'hi' ? (14 - r) / 13 : (r - 2) / 13; }
  function mult(r, dir) { var q = p(r, dir); return q > 0 ? EDGE / q : 0; }
  function start(bet, rnd) { return { bet: bet, card: 2 + rnd(13), x: 1, steps: 0, done: false }; }
  function guess(h, dir, rnd) {
    var m = mult(h.card, dir); if (!m) return { error: dir === 'hi' ? 'Nothing is higher than an Ace.' : 'Nothing is lower than a 2.' };
    var next = 2 + rnd(13), right = dir === 'hi' ? next > h.card : next < h.card;
    h.prev = h.card; h.card = next;
    if (!right) { h.done = true; h.x = 0; return { right: false }; }
    h.x = Math.min(MAX_X, h.x * m); h.steps++;
    if (h.steps >= MAX_STEPS || h.x >= MAX_X) h.done = true;
    return { right: true };
  }
  function value(h) { return Math.floor(h.bet * h.x); }
  var api = { BETS: BETS, mult: mult, start: start, guess: guess, value: value, MAX_STEPS: MAX_STEPS, MAX_X: MAX_X };
  if (typeof module === 'object' && module.exports) module.exports = api; else root.FELT_HILO = api;
})(this);
