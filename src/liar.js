/* Liar's Dice: the rules and the two players you sit with, with nothing on screen. The 3D table (src/liar6.js) plays it, src/liar-test.js checks it.
   Three players, three dice each. A bid is "at least N dice on the whole table show F". Every bid must be higher: more dice, or as many of a higher number.
   Call LIAR and every cup comes up: if the dice are there the caller loses a die, if not the bidder does. Last one with dice wins. No wild dice. */
(function (root) {
  const START = 3, WORD = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
  const roll = (n, rnd) => Array.from({ length: n }, () => 1 + Math.floor(rnd() * 6));
  const newGame = rnd => { const g = { rnd: rnd || Math.random, left: [START, START, START], dice: [], bid: null, by: -1, turn: 0, over: null, round: 0, log: [] }; deal(g, 0); return g; };
  const total = g => g.left[0] + g.left[1] + g.left[2];
  const next = (g, w) => { do w = (w + 1) % 3; while (!g.left[w]); return w; };
  function deal(g, first) { g.round++; g.dice = g.left.map(n => roll(n, g.rnd)); g.bid = null; g.by = -1; g.log = []; g.turn = g.left[first] ? first : next(g, first); }
  const higher = (a, b) => !b || a.n > b.n || (a.n === b.n && a.f > b.f);
  const legal = (g, b) => !!b && Number.isInteger(b.n) && Number.isInteger(b.f) && b.f >= 1 && b.f <= 6 && b.n >= 1 && b.n <= total(g) && higher(b, g.bid);
  const count = (g, f) => g.dice.reduce((a, d) => a + d.filter(x => x === f).length, 0);
  function bid(g, b) { if (g.over || !legal(g, b)) return false; g.bid = { n: b.n, f: b.f }; g.by = g.turn; g.log.push({ w: g.turn, n: b.n, f: b.f }); g.turn = next(g, g.turn); return true; }
  // everyone shows: who was right, who pays with a die
  function call(g) { if (g.over || !g.bid) return null; const have = count(g, g.bid.f), ok = have >= g.bid.n, who = g.turn, loser = ok ? who : g.by, r = { have, ok, who, by: g.by, loser, bid: g.bid, dice: g.dice.map(d => d.slice()) }; g.left[loser]--; const up = [0, 1, 2].filter(w => g.left[w]); if (!g.left[0] || up.length < 2) g.over = { win: !!g.left[0] && up.length < 2 }; g.loser = loser; return r; }
  const again = g => { if (!g.over) deal(g, g.loser); };
  // the chance that at least k of n unseen dice show a number, each with chance p
  function atLeast(k, n, p) { if (k <= 0) return 1; if (k > n) return 0; let s = 0, c = 1; for (let i = 0; i <= n; i++) { if (i >= k) s += c * Math.pow(p, i) * Math.pow(1 - p, n - i); c = c * (n - i) / (i + 1); } return s; }
  // how likely player w thinks a bid is: their own dice they know; people mostly bid what they hold, so a number somebody bid counts a little more
  function odds(g, w, b) { const own = g.dice[w].filter(x => x === b.f).length, un = total(g) - g.left[w]; let p = 1 / 6; if (g.log.some(q => q.w !== w && q.f === b.f)) p = 0.27; return atLeast(b.n - own, un, p); }
  // what a player at the table does: nerve (0 to 1) is how often they bluff. Returns a bid, or null for LIAR
  function think(g, w, nerve) {
    const R = g.rnd, cand = [], top = total(g), cur = g.bid; for (let n = cur ? cur.n : 1; n <= Math.min(top, cur ? cur.n + 1 : 2); n++) for (let f = 1; f <= 6; f++) { const b = { n, f }; if (higher(b, cur)) cand.push([odds(g, w, b) + (R() - 0.5) * 0.3 * nerve + (cur ? 0 : n * 0.16), b]); }
    cand.sort((a, b) => b[0] - a[0]); const best = cand[0]; if (!cur) return best[1]; if (!best) return null;
    const lie = 1 - odds(g, w, cur) + (R() - 0.5) * 0.12; return lie > best[0] + 0.04 ? null : best[1];
  }
  const say = b => WORD[b.n] + ' ' + b.f + (b.n > 1 ? 's' : '');
  const score = g => g.over && g.over.win ? 100 + g.left[0] * 20 : (2 * START - g.left[1] - g.left[2]) * 10;
  const api = { START, newGame, total, next, legal, higher, bid, call, again, count, odds, think, say, score, atLeast };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; root.FELT_LIAR = api;
})(typeof window !== 'undefined' ? window : globalThis);
