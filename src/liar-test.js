// node src/liar-test.js: the rules of Liar's Dice, and that a whole game always ends
const L = require('./liar.js'), A = require('assert'); let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
A(Math.abs(L.atLeast(1, 6, 1 / 6) - (1 - Math.pow(5 / 6, 6))) < 1e-9); A(L.atLeast(0, 3, .2) === 1 && L.atLeast(4, 3, .2) === 0);
let g = L.newGame(rnd); g.dice = [[2, 2, 5], [2, 1, 6], [3, 3, 4]]; A(!L.call(g)); A(!L.bid(g, { n: 0, f: 2 }) && !L.bid(g, { n: 10, f: 2 }) && !L.bid(g, { n: 1, f: 7 })); A(L.bid(g, { n: 3, f: 2 }) && g.turn === 1); A(!L.bid(g, { n: 3, f: 1 }) && !L.bid(g, { n: 2, f: 6 }));
let r = L.call(g); A(r.ok && r.have === 3 && r.loser === 1 && g.left.join() === '3,2,3'); L.again(g); A(g.turn === 1 && g.dice[1].length === 2);
g.dice = [[1, 1, 1], [2, 2], [3, 3, 3]]; L.bid(g, { n: 2, f: 6 }); r = L.call(g); A(!r.ok && r.loser === 1 && r.who === 2);
g.left = [1, 1, 0]; L.again(g); A(g.turn === 1); A(L.next(g, 1) === 0); g.dice = [[4], [4], []]; L.bid(g, { n: 2, f: 4 }); r = L.call(g); A(r.ok && r.loser === 0 && g.over && !g.over.win && L.score(g) === 50);
// three players who think alike share the wins; nobody gets stuck; somebody who never thinks loses
function play(me) { const g = L.newGame(rnd); let n = 0, rounds = 0; while (!g.over) { A(++n < 400); const w = g.turn, b = w ? L.think(g, w, w === 1 ? 0.9 : 0.35) : me(g); if (b) A(L.bid(g, b), JSON.stringify([g.bid, b])); else { A(L.call(g)); rounds++; if (!g.over) L.again(g); } } return [g.over.win, rounds, L.score(g)]; }
const run = (me, N) => { let w = 0, r = 0, sc = 0; for (let i = 0; i < N; i++) { const q = play(me); w += q[0]; r += q[1]; sc += q[2]; } return [w / N, r / N, sc / N]; };
const good = run(g => L.think(g, 0, 0.35), 6000), dumb = run(g => g.bid && (rnd() < 0.3 || g.bid.n >= L.total(g)) ? null : { n: g.bid ? g.bid.n + 1 : 1, f: 1 + Math.floor(rnd() * 6) }, 6000), ace = run(g => { const c = g.bid; if (c && L.odds(g, 0, c) < 0.42) return null; let b = null, v = -1; for (let n = c ? c.n : 1; n <= Math.min(L.total(g), (c ? c.n : 1) + 1); n++) for (let f = 1; f <= 6; f++) if (L.higher({ n, f }, c)) { const o = L.odds(g, 0, { n, f }) + n * 0.05; if (o > v) { v = o; b = { n, f }; } } return b; }, 6000);
console.log('wins, rounds, score', { good, dumb, ace }); A(good[0] > 0.24 && good[0] < 0.45 && dumb[0] < 0.2 && ace[0] < 0.6); console.log("LIAR'S DICE OK");
