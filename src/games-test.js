// Fairness checks for src/games.js: exact return-to-player where the math is small, big simulations otherwise.
// Usage: node src/games-test.js [hands]
const G = require('./games.js'), crypto = require('crypto');
const rnd = n => crypto.randomInt(n);
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const pct = x => (x * 100).toFixed(2) + '%';
const N = +process.argv[2] || 400000;
// ---- baccarat: third-card rules on fixed hands, then a big simulation
{
  const c = (r) => ({ r, s: 's' });
  ok(G.bacTotal([c(14), c(13), c(9)]) === 0, 'baccarat: A+K+9 = 0');
  ok(G.bacTotal([c(7), c(8)]) === 5, 'baccarat: 7+8 = 5');
  ok(G.bankerDraws(3, 8) === false && G.bankerDraws(3, 9) === true, 'baccarat: banker 3 stands only on player 8');
  ok(G.bankerDraws(6, 6) && G.bankerDraws(6, 7) && !G.bankerDraws(6, 5) && !G.bankerDraws(6, -1), 'baccarat: banker 6 draws only on player 6/7');
  ok(G.bankerDraws(5, -1) && !G.bankerDraws(6, -1), 'baccarat: player stood, banker draws 0-5');
  let w = { player: 0, banker: 0, tie: 0 }, pp = 0, ret = { player: 0, banker: 0, tie: 0, ppair: 0 };
  for (let i = 0; i < N; i++) { const d = G.bacDeal(rnd); w[d.win]++; if (d.ppair) pp++; const s = G.bacSettle({ player: 100, banker: 100, tie: 100, ppair: 100 }, d); for (const l of s.lines) ret[l.k] += l.back; }
  ok(Math.abs(w.banker / N - 0.4586) < 0.004 && Math.abs(w.player / N - 0.4462) < 0.004 && Math.abs(w.tie / N - 0.0952) < 0.003, `baccarat: banker ${pct(w.banker / N)} player ${pct(w.player / N)} tie ${pct(w.tie / N)} (real: 45.86 / 44.62 / 9.52)`);
  ok(Math.abs(ret.banker / N / 100 - 0.9894) < 0.006, 'baccarat: banker bet returns ' + pct(ret.banker / N / 100) + ' (real 98.94%)');
  ok(Math.abs(ret.player / N / 100 - 0.9876) < 0.006, 'baccarat: player bet returns ' + pct(ret.player / N / 100) + ' (real 98.76%)');
  console.log('     tie returns ' + pct(ret.tie / N / 100) + ' (real 85.6%), player pair ' + pct(ret.ppair / N / 100) + ' (real 89.6%)');
}
// ---- sic bo: exact over all 216 rolls
{
  const keys = ['small', 'big', 'odd', 'even', 'anytriple', 't4', 't5', 't6', 't7', 't8', 't9', 't10', 'n1', 'd1', 'r1', 'c12'];
  for (const k of keys) { ok(G.sbValid(k), 'sic bo: ' + k + ' is a valid bet'); let r = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) { const x = G.sbWins(k, [a, b, c]); r += x ? x + 1 : 0; } const rtp = r / 216; ok(rtp > 0.8 && rtp < 1, 'sic bo: ' + k + ' returns ' + pct(rtp)); }
  ok(!G.sbValid('c21') && !G.sbValid('t3') && !G.sbValid('n7'), 'sic bo: rejects bad bets');
}
// ---- video poker: hand ranks and the deal frequencies
{
  const H = s => s.split(' ').map(x => ({ r: '23456789TJQKA'.indexOf(x[0]) + 2, s: x[1] }));
  const cases = [['Ts Js Qs Ks As', 0], ['9h Th Jh Qh Kh', 1], ['Ah 2h 3h 4h 5h', 1], ['9s 9h 9d 9c 2s', 2], ['3s 3h 3d 7c 7s', 3], ['2d 7d 9d Jd Kd', 4], ['As 2d 3h 4c 5s', 5], ['Ts Jd Qh Kc As', 5], ['7s 7h 7d Kc 2s', 6], ['5s 5h 9d 9c Ks', 7], ['Js Jh 4d 6c 9s', 8], ['Ts Th 4d 6c 9s', -1], ['Qs Kh 4d 6c 9s', -1], ['Ks Qs Js Ts 8s', 4]];
  for (const [h, r] of cases) ok(G.vpRank(H(h)) === r, 'video poker: ' + h + ' -> ' + (r >= 0 ? G.VP.PAY[r][0] : 'nothing'));
  let cnt = {}; for (let i = 0; i < N; i++) { const r = G.vpRank(G.vpDeck(rnd).slice(0, 5)); cnt[r] = (cnt[r] || 0) + 1; }
  ok(Math.abs((cnt[8] || 0) / N - 0.1300) < 0.004, 'video poker: jacks-or-better pairs dealt ' + pct((cnt[8] || 0) / N) + ' (real 13.0%)');
  ok(Math.abs((cnt[7] || 0) / N - 0.0475) < 0.002, 'video poker: two pair dealt ' + pct((cnt[7] || 0) / N) + ' (real 4.75%)');
  const d = G.vpDeck(rnd), h = G.vpDraw(d, [1, 0, 1, 0, 0]); ok(h[0] === d[0] && h[2] === d[2] && h[1] === d[5] && h[3] === d[6] && h[4] === d[7], 'video poker: held cards stay, others replaced in order');
}
// ---- keno: exact hypergeometric
{
  const C = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
  for (let s = 1; s <= 10; s++) { let r = 0; for (let h = 0; h <= s; h++) r += C(20, h) * C(60, s - h) / C(80, s) * (G.KENO.PAY[s][h] || 0); ok(r > 0.9 && r < 0.97, 'keno: ' + s + ' spots returns ' + pct(r)); }
  const b = G.kenoDraw(rnd); ok(b.length === 20 && new Set(b).size === 20 && b.every(n => n >= 1 && n <= 80), 'keno: 20 different balls 1-80');
}
// ---- hi-lo: each guess returns 97% or less
{
  let worst = 0, best = 1; for (let r = 2; r <= 14; r++) for (const dir of ['hi', 'lo']) { const p = G.hiloP(r, dir); if (p <= 0 || p >= 1) continue; const e = p * G.hiloMult(r, dir); worst = Math.max(worst, e); best = Math.min(best, e); }
  ok(worst <= 0.9701 && best > 0.95, 'hi-lo: every guess returns ' + pct(best) + ' to ' + pct(worst));
  ok(G.hiloP(14, 'hi') === 1 / 13 && G.hiloP(2, 'lo') === 1 / 13 && G.hiloP(2, 'hi') === 1, 'hi-lo: chances at the ends');
}
// ---- plinko: exact binomial
{
  const C = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
  for (const rows of G.PLINKO.ROWS) for (const risk of G.PLINKO.RISK) { const m = G.PLINKO.M[rows][risk]; ok(m.length === rows + 1, 'plinko: ' + rows + '/' + risk + ' has ' + (rows + 1) + ' slots'); let r = 0; for (let k = 0; k <= rows; k++) r += C(rows, k) / Math.pow(2, rows) * m[k]; ok(r > 0.97 && r < 1, 'plinko: ' + rows + ' rows ' + risk + ' returns ' + pct(r)); }
}
// ---- money wheel
{
  const c = {}; for (const s of G.SIX.STOPS) c[s] = (c[s] || 0) + 1;
  ok(G.SIX.STOPS.length === 54 && Object.keys(G.SIX.COUNT).every(k => c[k] === G.SIX.COUNT[k]), 'money wheel: 54 stops ' + JSON.stringify(c));
  for (const s of G.SIX.SYMS) { const r = G.SIX.COUNT[s] * (G.SIX.PAY[s] + 1) / 54; ok(r > 0.75 && r < 0.9, 'money wheel: ' + s + ' returns ' + pct(r)); }
  let adj = 0; for (let i = 0; i < 54; i++) { const a = G.SIX.STOPS[i], b = G.SIX.STOPS[(i + 1) % 54]; if (a !== '1' && a !== '2' && a === b) adj++; } ok(adj === 0, 'money wheel: no two big stops side by side');
}
// ---- scratch-offs
{
  for (const t of G.SCRATCH.TICKETS) {
    const tot = t.odds.reduce((a, o) => a + o[1], 0), ev = t.odds.reduce((a, o) => a + o[0] * o[1], 0) / tot;
    ok(ev / t.price > 0.85 && ev / t.price < 0.96, 'scratch: ' + t.name + ' returns ' + pct(ev / t.price) + ', wins 1 in ' + (tot / (tot - t.odds[0][1])).toFixed(2));
    let bad = 0; for (let i = 0; i < 3000; i++) { const s = G.scratchBuy(t, rnd), n = {}; s.cells.forEach(v => n[v] = (n[v] || 0) + 1); const tri = Object.keys(n).filter(k => n[k] >= 3); if (s.cells.length !== 9 || (s.prize ? !(tri.length === 1 && +tri[0] === s.prize) : tri.length)) bad++; }
    ok(!bad, 'scratch: ' + t.name + ' cards always show exactly the prize');
  }
}
// ---- crash
{
  let hit2 = 0, hit10 = 0, inst = 0; const M = N * 2;
  for (let i = 0; i < M; i++) { const x = G.crashPoint(rnd); if (x >= 2) hit2++; if (x >= 10) hit10++; if (x < 1.01) inst++; }
  ok(Math.abs(hit2 / M * 2 - 0.99) < 0.01, 'crash: cash out at 2x returns ' + pct(hit2 / M * 2));
  ok(Math.abs(hit10 / M * 10 - 0.99) < 0.04, 'crash: cash out at 10x returns ' + pct(hit10 / M * 10));
  ok(Math.abs(G.crashAt(G.crashMs(2)) - 2) <= 0.01, 'crash: timing curve inverts');
  console.log('     crashes under 1.01x: ' + pct(inst / M) + ', 2x after ' + (G.crashMs(2) / 1000).toFixed(1) + 's, 10x after ' + (G.crashMs(10) / 1000).toFixed(1) + 's');
}
// ---- 5-reel slots: line evaluation, then the return over a big run
{
  const g = (rows) => [0, 1, 2, 3, 4].map(i => [rows[0][i], rows[1][i], rows[2][i]]);
  let e = G.vsEval(g([['10', 'J', 'Q', 'K', 'A'], ['H1', 'H1', 'W', 'H1', 'Q'], ['J', 'K', 'Q', '10', 'A']]));
  ok(e.lines.some(l => l.i === 0 && l.sym === 'H1' && l.n === 4), 'video slots: wild completes 4 x H1 on the middle line');
  e = G.vsEval(g([['W', 'W', 'W', 'K', 'A'], ['Q', 'J', 'Q', 'K', 'A'], ['J', 'K', 'Q', '10', 'A']]));
  ok(e.lines.some(l => l.i === 1 && l.pay >= G.VS.PAY.W[0]), 'video slots: three wilds pay at least the wild pay');
  e = G.vsEval(g([['7', '7', '7', '7', '7'], ['Q', 'J', 'Q', 'K', 'A'], ['J', 'K', 'Q', '10', 'A']]));
  ok(e.mega, 'video slots: five 7s hit the megapot');
  e = G.vsEval(g([['7', 'W', '7', '7', 'A'], ['Q', 'J', 'Q', 'K', 'A'], ['J', 'K', 'Q', '10', 'A']]));
  ok(!e.lines.some(l => l.sym === '7' && l.n > 1 && l.i === 1), 'video slots: wilds do not stand in for 7s');
  e = G.vsEval(g([['B', 'J', 'B', 'K', 'B'], ['Q', 'J', 'Q', 'K', 'A'], ['J', 'K', 'Q', '10', 'A']]));
  ok(e.scat === 3 && e.free === 8 && e.scatPay === 2, 'video slots: 3 bonus symbols = 2x and 8 free spins');
  let back = 0, mega = 0, M = Math.min(N, 300000); for (let i = 0; i < M; i++) { const r = G.vsPlay(20, rnd); back += r.back; if (r.mega) mega++; }
  ok(back / M / 20 > 0.89 && back / M / 20 < 0.96, 'video slots: returns ' + pct(back / M / 20) + ' plus the megapot (1% of every bet goes back to winners)');
}

{ // horse racing
  let ev = 0, F = 2000; for (let i = 0; i < F; i++) { const f = G.raceField(rnd); ev += f.reduce((a, h) => a + h.p * h.odds, 0) / f.length; if (Math.abs(f.reduce((a, h) => a + h.p, 0) - 1) > 1e-9) { ok(false, 'race: chances add to 1'); break; } }
  ok(ev / F > 0.88 && ev / F <= 0.93, 'race: a win bet returns ' + pct(ev / F) + ' on average');
  const f = G.raceField(rnd), wins = [0, 0, 0, 0, 0, 0], M = Math.min(N, 60000); let order_ok = true;
  for (let i = 0; i < M; i++) { const r = G.raceRun(f, rnd); wins[r.order[0]]++;
    if (i < 300) { const fin = r.order.map(h => r.plan[h].fin); for (let k = 1; k < 6; k++) if (fin[k] <= fin[k - 1]) order_ok = false;
      for (let h = 0; h < 6; h++) { if (G.raceAt(r.plan[h], r.plan[h].fin - 1) >= 1 || Math.abs(G.raceAt(r.plan[h], r.plan[h].fin) - 1) > 1e-9) order_ok = false; } } }
  ok(order_ok, 'race: finish times match the order and runners cross the line exactly at their finish');
  let worst = 0; f.forEach((h, i) => { const sd = Math.sqrt(h.p * (1 - h.p) / M); worst = Math.max(worst, Math.abs(wins[i] / M - h.p) / sd); });
  ok(worst < 4.5, 'race: winners match the posted chances (worst ' + worst.toFixed(1) + ' sd)');
  ok(G.raceSettle({ 2: 100, 3: 50 }, f, [2, 3, 0, 1, 4, 5]) === Math.floor(100 * f[2].odds), 'race: pays win bets at the posted odds');
}

{ // batch 4
  let worst = 0; for (let m = 1; m <= 24; m++) for (let k = 1; k <= 25 - m; k++) { const ev = G.minesMult(m, k) * G.nCkTest(25 - m, k) / G.nCkTest(25, k); if (G.minesMult(m, k) < G.MINES.CAP) worst = Math.max(worst, ev); }
  ok(worst <= 0.97 + 1e-9, 'mines: no cash-out pays more than 97% back (worst ' + pct(worst) + ')');
  let hits = 0, M = Math.min(N, 40000); for (let i = 0; i < M; i++) { const lay = G.minesLay(5, rnd); if (lay.length !== 5 || new Set(lay).size !== 5) { hits = -1; break; } if (lay.includes(7)) hits++; }
  ok(hits >= 0 && Math.abs(hits / M - 0.2) < 4.5 * Math.sqrt(0.16 / M), 'mines: mines land on each tile fairly (tile 7: ' + pct(hits / M) + ', expected 20%)');
  let tw = 0; for (const lv in G.TOWER.LV) for (let k = 1; k <= 8; k++) tw = Math.max(tw, G.towerMult(lv, k) * Math.pow(G.towerP(lv), k));
  ok(tw <= 0.97 + 1e-9, 'tower: no floor pays more than 97% back (worst ' + pct(tw) + ')');
  let dw = 0; for (let t = 2; t <= 98; t += 0.5) for (const o of [true, false]) if (G.diceOk(t, o)) dw = Math.max(dw, G.diceMult(t, o) * G.diceChance(t, o));
  ok(dw <= 0.99 + 1e-9 && dw > 0.985, 'dice: pays 99% back (best ' + pct(dw) + ')');
  let dtb = 0, dtt = 0, M2 = Math.min(N * 5, 200000); for (let i = 0; i < M2; i++) { const d = G.dtDeal(rnd); dtb += G.dtSettle({ dragon: 10 }, d).back; dtt += G.dtSettle({ tie: 10 }, d).back; }
  ok(dtb / M2 / 10 > 0.95 && dtb / M2 / 10 < 0.975, 'dragon tiger: Dragon returns ' + pct(dtb / M2 / 10) + ' (textbook 96.3%)');
  ok(dtt / M2 / 10 > 0.85 && dtt / M2 / 10 < 1.05, 'dragon tiger: Tie returns ' + pct(dtt / M2 / 10) + ' (textbook 89.6% at 11 to 1)');
  const C = (s) => s.split(' ').map(x => ({ r: '23456789TJQKA'.indexOf(x[0]) + 2, s: x[1] }));
  ok(G.msRank(C('7h 7d 2c 9s Kd')) === 9 && G.msRank(C('5h 5d 2c 9s Kd')) === -1 && G.msRank(C('Jh Jd 2c 9s Kd')) === 8, 'mississippi stud: 6-10 pair pushes, 5s lose, jacks pay');
  const st = G.msSettle(10, [30, 10, 10], C('Ah Kh Qh Jh Th')); ok(st.back === 60 * 501, 'mississippi stud: royal pays 500 to 1 on every bet');
}
console.log(fails ? fails + ' FAILED' : 'all good'); process.exit(fails ? 1 : 0);
