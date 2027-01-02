/* Roulette's bets, shared by the server, the page and the 3D table. Single zero.
   A bet is a key: 'n:17' one number, 'm:17-20' several numbers together (a line, corner, row or two rows, only real spots on
   the cloth), and red black odd even low high d1-d3 c1-c3. Every bet pays 36 / numbers covered - 1, so the edge is always 1/37. */
(function (root) {
  var RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36], OUT = ['red', 'black', 'odd', 'even', 'low', 'high', 'd1', 'd2', 'd3', 'c1', 'c2', 'c3'];
  // the cloth in 1024 x 512 pixels: number boxes, then the outside boxes
  var X0 = 78, CW = 70, Y0 = 14, RH = 98, W = CW - 4, H = RH - 4, CELLS = [], INSIDE = {};
  function cell(k, x, y, w, h) { CELLS.push({ k: k, x: x, y: y, w: w, h: h }); }
  function multi(ns, x, y, s) { ns = ns.slice().sort(function (a, b) { return a - b; }); INSIDE[ns.join('-')] = ns; s = s || 13; cell('m:' + ns.join('-'), x - s, y - s, 2 * s, 2 * s); }
  var num = function (c, r) { return c * 3 + 3 - r; };   // r 0 is the far row (3, 6, 9 ...)
  var edge = Y0 + 3 * RH - 2, midX = function (c) { return X0 + c * CW + W / 2; }, midY = function (r) { return Y0 + r * RH + H / 2; }, lineX = function (c) { return X0 + c * CW - 2; }, lineY = function (r) { return Y0 + r * RH - 2; };
  for (var c = 0; c < 12; c++) {
    for (var r = 0; r < 3; r++) {
      if (c) multi([num(c - 1, r), num(c, r)], lineX(c), midY(r)); else multi([0, num(0, r)], lineX(0), midY(r));
      if (r) { multi([num(c, r - 1), num(c, r)], midX(c), lineY(r)); if (c) multi([num(c - 1, r - 1), num(c, r - 1), num(c - 1, r), num(c, r)], lineX(c), lineY(r)); else multi([0, num(0, r - 1), num(0, r)], lineX(0), lineY(r)); }
    }
    multi([num(c, 0), num(c, 1), num(c, 2)], midX(c), edge);
    if (c) multi([num(c - 1, 0), num(c - 1, 1), num(c - 1, 2), num(c, 0), num(c, 1), num(c, 2)], lineX(c), edge); else multi([0, 1, 2, 3], lineX(0), edge);
  }
  cell('n:0', 8, Y0, X0 - 12, 3 * RH - 4);
  for (c = 0; c < 12; c++) for (r = 0; r < 3; r++) cell('n:' + num(c, r), X0 + c * CW, Y0 + r * RH, W, H);
  for (r = 0; r < 3; r++) cell('c' + (3 - r), X0 + 12 * CW, Y0 + r * RH, 98, H);
  for (c = 0; c < 3; c++) cell('d' + (c + 1), X0 + c * 4 * CW, 322, 4 * CW - 4, 60);
  ['low', 'even', 'red', 'black', 'odd', 'high'].forEach(function (k, i) { cell(k, X0 + i * 2 * CW, 388, 2 * CW - 4, 60); });
  // the called bets: one chip on each of these spots, covering a whole arc of the wheel
  var CALLS = {
    voisins: { name: 'Voisins', what: '17 numbers next to 0', b: { 'm:0-2-3': 2, 'm:4-7': 1, 'm:12-15': 1, 'm:18-21': 1, 'm:19-22': 1, 'm:25-26-28-29': 2, 'm:32-35': 1 } },
    tiers: { name: 'Tiers', what: '12 numbers across the wheel', b: { 'm:5-8': 1, 'm:10-11': 1, 'm:13-16': 1, 'm:23-24': 1, 'm:27-30': 1, 'm:33-36': 1 } },
    orphelins: { name: 'Orphelins', what: 'the 8 numbers in between', b: { 'n:1': 1, 'm:6-9': 1, 'm:14-17': 1, 'm:17-20': 1, 'm:31-34': 1 } }
  };
  Object.keys(CALLS).forEach(function (k, i) { var n = 0, b = CALLS[k].b; for (var q in b) n += b[q]; CALLS[k].chips = n; cell('call:' + k, X0 + i * 4 * CW, 454, 4 * CW - 4, 50); });
  function covers(k) {   // the numbers a bet wins on, or null if there is no such bet
    if (/^n:\d+$/.test(k)) { var n = +k.slice(2); return n <= 36 && k === 'n:' + n ? [n] : null; }
    if (k.slice(0, 2) === 'm:') return Object.prototype.hasOwnProperty.call(INSIDE, k.slice(2)) ? INSIDE[k.slice(2)] : null;
    if (OUT.indexOf(k) < 0) return null;
    var out = []; for (var x = 1; x <= 36; x++) { var red = RED.indexOf(x) >= 0;
      if (k === 'red' ? red : k === 'black' ? !red : k === 'odd' ? x % 2 : k === 'even' ? x % 2 === 0 : k === 'low' ? x <= 18 : k === 'high' ? x >= 19 : k[0] === 'd' ? Math.ceil(x / 12) === +k[1] : (x - 1) % 3 + 1 === +k[1]) out.push(x); }
    return out;
  }
  function pays(k) { var s = covers(k); return s ? 36 / s.length - 1 : -1; }
  function wins(k, n) { var s = covers(k); return s && s.indexOf(n) >= 0 ? 36 / s.length - 1 : -1; }   // to 1, or -1
  var NAMES = { 2: 'two numbers', 3: 'a row of three', 4: 'a corner of four', 6: 'two rows' };
  root.FELT_RL = { RED: RED, OUT: OUT, CELLS: CELLS, INSIDE: INSIDE, CALLS: CALLS, NAMES: NAMES, covers: covers, pays: pays, wins: wins };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.FELT_RL;
})(typeof window !== 'undefined' ? window : typeof globalThis !== 'undefined' ? globalThis : this);
