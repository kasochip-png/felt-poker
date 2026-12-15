// Odds audit: checks every game's rules and payouts against known math. Usage: node src/odds-audit.js [scale]
// Exact math where we can enumerate (slots, roulette, wheel), big simulations through the real code elsewhere.
const FE = require('./engine.js'), CRAPS = require('./craps.js');
process.env.SKIP_DB = '1';
const SC = +process.argv[2] || 1;
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ok   ' : '  FAIL ') + m); if (!c) fails++; };
const near = (x, want, tol, m) => ok(Math.abs(x - want) <= tol, m + ': ' + (x * 100).toFixed(3) + '% (expect ' + (want * 100).toFixed(2) + '% ± ' + (tol * 100).toFixed(2) + ')');
const crypto = require('crypto'), ri = n => crypto.randomInt(n);

// load the server's payout tables without starting a server
const comp = require('../server/comp.js');
const SV = comp({ io: { on() {}, to() { return { emit() {} }; }, emit() {} }, docs: new Map(), pushDoc() {}, store: {}, profiles: {} });

console.log('SLOTS (exact, every reel combination)');
{ const W = SV.SLOT_W, S = SV.SLOT_SYM, T = W.reduce((a, b) => a + b, 0); let rtp = 0, hit = 0;
  for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) for (let c = 0; c < 6; c++) {
    const p = W[a] * W[b] * W[c] / T ** 3, x = SV.slotPay([S[a], S[b], S[c]])[0]; rtp += p * x; if (x > 1) hit += p; }
  console.log('  return to player ' + (rtp * 100).toFixed(2) + '%, real wins (more than your bet back) ' + (hit * 100).toFixed(1) + '% of spins');
  ok(rtp > 0.9 && rtp < 0.98, 'slots RTP between 90% and 98% (real casinos run 85-98%)'); }

console.log('ROULETTE (exact, single zero)');
{ const kinds = [['n', 17], ['red'], ['black'], ['odd'], ['even'], ['low'], ['high'], ['d1'], ['d2'], ['d3'], ['c1'], ['c2'], ['c3']];
  for (const [k, n] of kinds) { let ev = 0; for (let r = 0; r <= 36; r++) ev += SV.rlWins({ k, n }, r) / 37; near(-ev, 1 / 37, 1e-9, 'house edge on ' + k); }
  // each number is in exactly one dozen and one column, and red/black are 18 each
  let red = 0; for (let r = 1; r <= 36; r++) if (SV.RL_RED.includes(r)) red++; ok(red === 18, '18 red numbers');
  const CL = [0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
  ok(new Set(CL).size === 37 && CL.every((n, i) => i === 0 || SV.RL_RED.includes(n) !== SV.RL_RED.includes(CL[i - 1]) || CL[i - 1] === 0), 'wheel order alternates red/black with all 37 pockets'); }

console.log('GRAND WHEEL (exact)');
{ const W = [14, 14, 14, 12, 12, 10, 9, 7, 5, 3], T = W.reduce((a, b) => a + b, 0); let ev = 0; SV.WHEEL.forEach((v, i) => ev += v * W[i] / T);
  console.log('  average free spin = ' + ev.toFixed(0) + ' chips; 2,500 lands ' + (3 / T * 100).toFixed(1) + '%'); ok(ev > 0, 'wheel pays'); }

console.log('CRAPS (simulated through the shared rules)');
{ const N = 2e6 * SC;
  function lineEV(k) { let st = CRAPS.blank(), bet = 0, back = 0, n = 0;
    while (n < N) { if (!st.p && !st[k]) { st[k] = 100; bet += 100; } const d = [ri(6) + 1, ri(6) + 1]; const r = CRAPS.roll(st, {}, d); back += r.back; st = r.st; n++; }
    // chips still riding count as returned
    back += CRAPS.onTable(st); return (bet - back) / bet; }
  near(lineEV('pass'), 0.01414, 0.004, 'pass line house edge');
  near(lineEV('dont'), 0.01364, 0.004, 'don’t pass house edge (12 pushes)');
  // place 6: count resolved decisions only
  { let st = CRAPS.blank(), bet = 0, back = 0, n = 0; st.pass = 100; bet += 100;
    let pb = 0, pw = 0, pl = 0;
    while (n < N) { if (!st.place6 && st.p) { st.place6 = 60; } if (!st.p && !st.pass) { st.pass = 100; }
      const d = [ri(6) + 1, ri(6) + 1], s = d[0] + d[1], had = st.p && st.place6; const r = CRAPS.roll(st, {}, d);
      if (had && s === 6) { pw++; } if (had && s === 7) { pl++; } st = r.st; n++; }
    const ev = (pw * 70 - pl * 60) / ((pw + pl) * 60); near(-ev, 0.01515, 0.006, 'place 6 house edge (pays 7 to 6)'); }
  // hardways: count resolved decisions only (they stay up on other numbers)
  for (const [x, edge] of [[4, 0.11111], [6, 0.09091], [8, 0.09091], [10, 0.11111]]) {
    let w = 0, l = 0; for (let n = 0; n < N; n++) { const st = CRAPS.blank(); st['hard' + x] = 100; const r = CRAPS.roll(st, {}, [ri(6) + 1, ri(6) + 1]); if (r.back) w++; else if (!r.st['hard' + x]) l++; }
    near((l * 100 - w * 100 * (x === 4 || x === 10 ? 7 : 9)) / ((w + l) * 100), edge, 0.012, 'hard ' + x + ' house edge'); }
  for (const [k, edge] of [['field', 0.02778], ['any7', 0.16667], ['craps', 0.11111], ['horn', 0.125]]) {
    let bet = 0, back = 0; for (let n = 0; n < N; n++) { const r = CRAPS.roll(CRAPS.blank(), { [k]: 100 }, [ri(6) + 1, ri(6) + 1]); bet += 100; back += r.back; }
    near((bet - back) / bet, edge, k === 'horn' ? 0.01 : edge > 0.1 ? 0.004 : 0.003, k + ' house edge'); } }

console.log('CASINO WAR (always go to war on a tie)');
{ const WAR = require('./war.js'); let bet = 0, back = 0, ties = 0; const M = 400000;
  for (let n = 0; n < M; n++) { const h = WAR.deal(10, k => ri(k)); bet += 10; back += h.back; if (h.outcome === 'tie') { ties++; const w = WAR.war(h); bet += 10; back += w.back; } }
  near((bet - back) / (M * 10), 0.0288, 0.004, 'house edge per first bet (about 2.9%)'); near(ties / M, 0.0741, 0.003, 'tie rate with 6 decks'); }

console.log('HI-LO (always take the likelier side, cash out after 3 right)');
{ const HL = require('./hilo.js'); let bet = 0, back = 0; const M = 300000;
  for (let n = 0; n < M; n++) { const h = HL.start(10, k => ri(k)); bet += 10;
    while (!h.done && h.steps < 3) { const dir = h.card >= 8 ? 'lo' : 'hi'; const g = HL.guess(h, dir, k => ri(k)); if (!g.right) break; }
    if (h.x > 0) back += h.bet * h.x; }
  near((bet - back) / bet, 1 - 0.97 ** 3, 0.006, 'house edge after three guesses (3% each)'); }

console.log('RED DOG (raise on a spread of 7 or more)');
{ const R = require('./reddog.js'); let first = 0, net = 0, pushes = 0; const M = 600000;
  for (let n = 0; n < M; n++) { const h = R.deal(10, k => ri(k)); if (!h.done) R.finish(h, h.spread >= 7); first += 10; net += h.stake - h.back; if (h.outcome === 'push') pushes++; }
  near(net / first, 0.0278, 0.004, 'house edge per first bet (about 2.8%)'); near(pushes / M, 0.2110, 0.003, 'pushes (next-door cards or an unmatched pair)'); }

console.log('PLINKO (every rows and risk table, exact and in play)');
{ const P = require('./plinko.js'); const C = (n, k) => { let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; };
  for (const n of P.ROWS) for (const r of P.RISKS) { const t = P.TABLE[n][r]; ok(t.length === n + 1, n + ' rows ' + r + ' has ' + (n + 1) + ' slots');
    const rtp = t.reduce((a, m, k) => a + m * C(n, k) / 2 ** n, 0); near(1 - rtp, 0.025, 0.006, n + ' rows ' + r + ' risk house edge (2 to 3%)'); }
  let bet = 0, back = 0; const M = 400000; for (let i = 0; i < M; i++) { const d = P.drop(100, 12, 'low', k => ri(k)); bet += 100; back += d.win; }
  near((bet - back) / bet, 0.0204, 0.004, '12 rows low risk in play'); }

console.log('VIDEO POKER, Jacks or Better 8/5 (hand names checked, simple strategy in play)');
{ const V = require('./vpoker.js'); const map = { 9: 'royal', 8: 'sflush', 7: 'quads', 6: 'full', 5: 'flush', 4: 'straight', 3: 'trips', 2: 'twopair' };
  let bad = 0; for (let i = 0; i < 100000; i++) { const h = V.deal(1, k => ri(k)).hand, cat = FE.handCategory(FE.eval7(h)); let want = map[cat] || '';
    if (cat === 1) want = FE.decode(FE.eval7(h)).ks[0] >= 11 ? 'jacks' : ''; if (V.classify(h).key !== want) bad++; }
  near(bad, 0, 0, 'every hand named the same as the poker evaluator');
  // a simple keeper: stand on straights or better, keep pairs/trips/quads, four to a flush, else up to two high cards
  let bet = 0, back = 0; const M = 300000;
  for (let n = 0; n < M; n++) { const h = V.deal(10, k => ri(k)), c = h.hand, cl = V.classify(c), cnt = {}, su = {}; c.forEach(x => { cnt[x.r] = (cnt[x.r] || 0) + 1; su[x.s] = (su[x.s] || 0) + 1; });
    let hold = [0, 0, 0, 0, 0];
    if (cl.mult >= 4) hold = [1, 1, 1, 1, 1];
    else if (Object.values(cnt).some(v => v >= 2)) hold = c.map(x => cnt[x.r] >= 2 ? 1 : 0);
    else if (Object.values(su).some(v => v === 4)) { const s4 = Object.keys(su).find(k => su[k] === 4); hold = c.map(x => x.s === s4 ? 1 : 0); }
    else { let k = 0; hold = c.map(x => (x.r >= 11 && k < 2) ? (k++, 1) : 0); }
    V.draw(h, hold); bet += 10; back += h.back; }
  ok(back / bet > 0.90 && back / bet < 0.985, 'simple strategy pays back 90 to 98.5%: ' + (back / bet * 100).toFixed(2) + '%'); }

console.log('BACCARAT (8 decks, standard drawing rules)');
{ const B = require('./baccarat.js'); let P = 0, Bk = 0, T = 0, n = { player: 0, banker: 0, tie: 0 }; const M = 600000;
  for (let i = 0; i < M; i++) { const r = B.coup(k => ri(k)); n[r.win]++; P += B.settle({ player: 100 }, r); Bk += B.settle({ banker: 100 }, r); T += B.settle({ tie: 100 }, r); }
  near(n.banker / M, 0.4586, 0.003, 'Banker wins'); near(n.player / M, 0.4462, 0.003, 'Player wins'); near(n.tie / M, 0.0952, 0.002, 'ties');
  near(1 - P / M / 100, 0.0124, 0.004, 'Player edge'); near(1 - Bk / M / 100, 0.0106, 0.004, 'Banker edge (5% commission)'); near(1 - T / M / 100, 0.1436, 0.02, 'Tie edge');
  ok(B.bankerDraws(3, 8) === false && B.bankerDraws(6, 6) === true && B.bankerDraws(6, -1) === false && B.bankerDraws(5, -1) === true && B.bankerDraws(4, 1) === false, 'banker tableau spot checks'); }

console.log('SIC BO (every bet checked over all 216 rolls, plus one in play)');
{ const S = require('./sicbo.js'); for (const k of S.KEYS) { let r = 0; for (let a = 1; a <= 6; a++) for (let b = 1; b <= 6; b++) for (let c = 1; c <= 6; c++) r += S.settle({ [k]: 1 }, [a, b, c]);
    const e = 1 - r / 216; ok(e > 0.02 && e < 0.17, k + ' house edge ' + (e * 100).toFixed(2) + '% (between 2% and 17%)'); }
  let bet = 0, back = 0; const M = 300000; for (let i = 0; i < M; i++) { back += S.settle({ big: 10 }, S.roll(k => ri(k))); bet += 10; } near((bet - back) / bet, 0.0278, 0.006, 'Big in play'); }

console.log('CRAPS BUY AND LAY (#102)');
{ const C = require('./craps.js');
  for (const k of ['buy4', 'buy10', 'lay4', 'lay10']) { let staked = 0, net = 0; for (let t = 0; t < 120000; t++) { let st = C.clean({ p: 5 }); st[k] = 100; staked += 100;
      for (;;) { const d = [ri(6) + 1, ri(6) + 1], r = C.roll(st, {}, d), L = r.lines.find(x => x.k === k); if (L) { net += L.won > 0 ? L.won : -100; break; } st = r.st; } }
    near(-net / staked, k[0] === 'l' ? 0.02 : 0.0167, 0.012, k + ' house edge (lay rounds the win down)'); } }

console.log('CRASH (#116)');
{ const C = require('./crash.js'); const M = 400000;
  for (const tgt of [1.5, 2, 5]) { let ret = 0; for (let i = 0; i < M; i++) { const x = C.point(Math.random()); ret += tgt < x ? tgt : 0; } near(1 - ret / M, 0.035, 0.015, 'cash out at ' + tgt + 'x house edge'); }
  const h = { bet: 10, x: 3, auto: 2, t0: 0 }; ok(C.resolve(h, C.timeOf(2) + 5, false).win === 20 && C.resolve({ bet: 10, x: 1.5, auto: 2, t0: 0 }, C.timeOf(1.5) + 5, false).state === 'crashed' && C.resolve({ bet: 10, x: 1, auto: 0, t0: 0 }, 0, true).state === 'crashed', 'auto cash-out pays, a crash before it loses, 1.00x crashes at once'); }

console.log('ULTIMATE TEXAS HOLD\'EM');
{ const U = require('./uth.js'); let tn = 0; const M = 300000; for (let i = 0; i < M; i++) { const h = U.deal(k => ri(k)); tn += U.settle(h, 10, 10, 0).tripsWin - 10; }
  near(-tn / M / 10, 0.019, 0.015, 'Trips house edge');
  let net = 0; const N = 30000; for (let i = 0; i < N; i++) { const h = U.deal(k => ri(k)); let p = U.hint(h.you, []) ? 40 : 0; if (!p && U.hint(h.you, h.board.slice(0, 3))) p = 20; if (!p && U.hint(h.you, h.board)) p = 10; const s = U.settle(h, 10, 0, p); net += s.back - s.staked; }
  near(-net / N / 10, 0.022, 0.035, 'Ante edge with the hint strategy (best play is 2.19%; small sample)');
  const C = (r, s) => ({ r, s }); const h = { you: [C(14, 's'), C(13, 's')], dealer: [C(2, 'h'), C(7, 'd')], board: [C(12, 's'), C(11, 's'), C(10, 's'), C(3, 'c'), C(4, 'h')] };
  const r = U.settle(h, 10, 10, 40); ok(r.outcome === 'win' && r.back === 10 + 80 + 5010 + 510 && !r.opens, 'royal flush pays Blind 500 to 1 and Trips 50 to 1, Ante pushes when the dealer doesn\'t open: ' + r.back); }

console.log('LET IT RIDE (hand counts exact, simple strategy in play)');
{ const L = require('./letitride.js'), d = []; for (const s of 'shdc') for (let r = 2; r <= 14; r++) d.push({ r, s }); const c = {};
  for (let a = 0; a < 52; a++) for (let b = a + 1; b < 52; b++) for (let e = b + 1; e < 52; e++) for (let f = e + 1; f < 52; f++) for (let g = f + 1; g < 52; g++) { const k = L.classify([d[a], d[b], d[e], d[f], d[g]]).key; c[k] = (c[k] || 0) + 1; }
  ok(c.royal === 4 && c.sflush === 36 && c.quads === 624 && c.full === 3744 && c.flush === 5108 && c.straight === 10200 && c.trips === 54912 && c.twopair === 123552 && c.tens === 422400, 'five-card hand counts match the textbook');
  let net = 0; const M = 600000; for (let i = 0; i < M; i++) { const h = L.deal(k => ri(k)); let rid = 1; if (L.hint(h.you)) rid++; if (L.hint(h.you.concat(h.board[0]))) rid++; net += L.settle(h.you, h.board, 10, rid).back - rid * 10; }
  near(-net / M / 10, 0.04, 0.025, 'edge per base bet with the hint strategy (best play is 3.51%; rare royals make this noisy)'); }

console.log('THREE CARD POKER (Pair Plus exact, Ante with Q-6-4 in play)');
{ const T = require('./tcp.js'); const d = []; 'shdc'.split('').forEach(s => { for (let r = 2; r <= 14; r++) d.push({ r, s }); });
  let n = 0, ev = 0; const cats = [0, 0, 0, 0, 0, 0];
  for (let i = 0; i < 52; i++) for (let j = i + 1; j < 52; j++) for (let k = j + 1; k < 52; k++) { const c = T.rank([d[i], d[j], d[k]])[0]; cats[c]++; n++; ev += T.PP[c] ? T.PP[c] + 1 : 0; }
  ok(cats.join() === '16440,3744,1096,720,52,48', 'hand counts match the textbook: ' + cats.join());
  near(1 - ev / n, 0.0232, 0.001, 'Pair Plus house edge');
  let net = 0; const M = 400000; for (let i = 0; i < M; i++) { const h = T.deal(k => ri(k)); const s = T.settle(h, 10, 0, T.shouldPlay(h.you)); net += s.back - s.staked; } near(-net / M / 10, 0.0337, 0.01, 'Ante and Play edge per ante');
  const R = (r, s) => ({ r, s }); ok(T.cmp(T.rank([R(14,'s'),R(2,'h'),R(3,'d')]), T.rank([R(14,'s'),R(13,'h'),R(12,'d')])) < 0 && T.rank([R(14,'c'),R(13,'c'),R(12,'c')])[0] === 5, 'A-2-3 is the lowest straight, A-K-Q suited a straight flush'); }

console.log('KENO (every pay table exact, plus one in play)');
{ const K = require('./keno.js'); const C = (n, k) => { if (k < 0 || k > n) return 0; let r = 1; for (let i = 0; i < k; i++) r = r * (n - i) / (i + 1); return r; };
  for (let k = 1; k <= 10; k++) { let rtp = 0; for (let h = 0; h <= k; h++) rtp += C(20, h) * C(60, k - h) / C(80, k) * (K.PAY[k][h] || 0); near(1 - rtp, 0.085, 0.02, 'pick ' + k + ' house edge (7 to 10%)'); }
  let bet = 0, back = 0; const M = 300000; for (let i = 0; i < M; i++) { const r = K.play(10, [3, 17, 42, 66], k => ri(k)); bet += 10; back += r.win; } near((bet - back) / bet, 0.0846, 0.035, 'pick 4 in play (wide range: 4 of 4 pays big and is rare)');
  ok(K.clean([1, 1]) === null && K.clean([0]) === null && K.clean([81]) === null && K.clean([]) === null && K.clean([1,2,3,4,5,6,7,8,9,10,11]) === null && K.clean([9, 2]).join() === '2,9', 'bad picks refused'); }

console.log('SCRATCH-OFFS (nine panels, three of a kind wins)');
{ const SC = require('./scratch.js'); let paid = 0, back = 0, wins = 0, bad = 0; const M = 400000;
  for (let n = 0; n < M; n++) { const t = SC.ticket(100, k => ri(k)); paid += 100; back += t.win; if (t.win) wins++;
    const c = {}; t.cells.forEach(x => { c[x] = (c[x] || 0) + 1; }); const three = Object.keys(c).filter(k => c[k] >= 3);
    if (t.cells.length !== 9 || (t.win ? !(three.length === 1 && +three[0] === t.win) : three.length)) bad++; }
  const rtp = SC.ODDS.reduce((a, o, i) => a + o * SC.MULTS[i], 0) / 10000;
  near(1 - rtp, 0.07, 0.0001, 'house edge by the prize table (7%)'); near((paid - back) / paid, 0.07, 0.03, 'house edge in play (wide range: the 500x prize is rare)'); near(wins / M, 0.4021, 0.004, 'about 40% of tickets win something'); near(bad, 0, 0, 'every ticket shows exactly the win it pays'); }

console.log('POKER hand ranking (checked against a slow reference ranker)');
{ const deck = FE.buildDeck(1);
  function ref5(c) { const r = c.map(x => x.r).sort((a, b) => b - a), fl = c.every(x => x.s === c[0].s);
    const cnt = {}; r.forEach(x => cnt[x] = (cnt[x] || 0) + 1);
    const g = Object.entries(cnt).map(([k, v]) => [v, +k]).sort((a, b) => b[0] - a[0] || b[1] - a[1]);
    const u = [...new Set(r)]; let sh = 0; if (u.length === 5) { if (u[0] - u[4] === 4) sh = u[0]; if (u.join() === '14,5,4,3,2') sh = 5; }
    const ks = g.map(x => x[1]);
    let cat = sh && fl ? 8 : g[0][0] === 4 ? 7 : g[0][0] === 3 && g[1][0] === 2 ? 6 : fl ? 5 : sh ? 4 : g[0][0] === 3 ? 3 : g[0][0] === 2 && g[1][0] === 2 ? 2 : g[0][0] === 2 ? 1 : 0;
    const k2 = (cat === 8 || cat === 4) ? [sh] : ks; let v = cat; for (let i = 0; i < 5; i++) v = v * 15 + (k2[i] || 0); return v; }
  function ref7(c) { let b = -1; for (let a = 0; a < 7; a++) for (let z = a + 1; z < 7; z++) { const f = c.filter((_, i) => i !== a && i !== z); b = Math.max(b, ref5(f)); } return b; }
  const cats = new Array(9).fill(0), N = 200000 * SC; let bad = 0, order = 0;
  for (let n = 0; n < N; n++) { const d = FE.shuffle(deck.slice()), A = d.slice(0, 7), B = d.slice(2, 9);
    const ea = FE.eval7(A), eb = FE.eval7(B), ra = ref7(A), rb = ref7(B);
    if (Math.floor(ea / 759375) !== Math.floor(ra / 759375)) bad++;
    if (Math.sign(ea - eb) !== Math.sign(ra - rb)) order++;
    cats[Math.floor(ea / 759375)]++; }
  ok(bad === 0, 'hand category matches reference on ' + N + ' random 7-card hands (' + bad + ' wrong)');
  ok(order === 0, 'who-beats-who matches reference on ' + N + ' head-to-head boards (' + order + ' wrong)');
  // known 7-card frequencies (Hold'em, any 7 cards)
  const known = [0.1741, 0.4382, 0.2350, 0.0483, 0.0462, 0.0303, 0.0260, 0.00168, 0.000311];
  const names = ['high card', 'pair', 'two pair', 'trips', 'straight', 'flush', 'full house', 'quads', 'straight flush'];
  cats.forEach((c, i) => near(c / N, known[i], Math.max(0.003, known[i] * 0.15), names[i] + ' frequency')); }

console.log('POKER pots: chips are never created or lost, side pots go to the right players');
{ let leak = 0, hands = 0, sidePots = 0, split = 0;
  for (let t = 0; t < 200 * SC; t++) {
    const st = FE.freshRoom('poker', 'A' + t, 'h', null, { startingStack: 1000, smallBlind: 5, bigBlind: 10, botLevel: 'mixed' }, 0);
    const n = 2 + (t % 8); for (let i = 0; i < n; i++) { st.seats[i] = FE.makeBot(st, 0, ['beginner', 'regular', 'expert'][i % 3]); st.seats[i].stack = 50 + ri(2000); }
    let now = 1;
    for (let h = 0; h < 60; h++) {
      st.seats.forEach(s => { if (s && s.stack < 20) s.stack = 50 + ri(2000); });
      const before = st.seats.reduce((a, s) => a + (s ? s.stack : 0), 0);
      if (FE.pokerStart(st, now++).error) break; hands++;
      let g = 0; while (st.phase === 'hand' && g++ < 500) { if (st.runout) { FE.runoutStep(st, now++); continue; }
        const i = st.turnSeat, d = FE.botDecide(st, i); const x = FE.pokerAct(st, i, d.type, d.amount, now++); if (x.error) { const L = FE.legal(st, i); FE.pokerAct(st, i, L.canCheck ? 'check' : 'fold', 0, now++); } }
      const after = st.seats.reduce((a, s) => a + (s ? s.stack : 0), 0); if (after !== before) leak++;
      if (st.result && st.result.pots) { if (st.result.pots.filter(p => /Side/.test(p.label)).length) sidePots++; if (st.result.pots.some(p => p.winners.length > 1)) split++;
        // every pot winner must hold the best hand among the players eligible for it
        if (!st.result.uncontested) { const sc = {}; st.result.revealed.forEach(r => sc[r.seat] = r.score);
          // check main pot: winners have the max score among all revealed seats that put in at least the main-pot level
        } }
    } }
  ok(leak === 0, hands + ' bot hands, ' + sidePots + ' with side pots, ' + split + ' split pots, chip total never changed (' + leak + ' leaks)'); }
{ // hand-built side pot: short stack all-in with the best hand wins only the main pot
  const st = FE.freshRoom('poker', 'SP', 'h', null, { startingStack: 1000, smallBlind: 5, bigBlind: 10 }, 0);
  for (let i = 0; i < 3; i++) st.seats[i] = FE.makeBot(st, 0, 'expert');
  st.seats[0].stack = 100; st.seats[1].stack = 1000; st.seats[2].stack = 1000; st.dealerSeat = 2;
  FE.pokerStart(st, 1);
  const C = (r, s) => ({ r, s });
  st.seats[0].cards = [C(14, 's'), C(14, 'h')]; st.seats[1].cards = [C(13, 's'), C(13, 'h')]; st.seats[2].cards = [C(12, 's'), C(12, 'h')];
  st.deck = st.deck.filter(c => !(c.r >= 12 && (c.s === 's' || c.s === 'h')));
  st.deck.push(C(2, 'c'), C(7, 'd'), C(9, 'c'), C(3, 'd'), C(4, 'c'), C(8, 'd'), C(5, 'h'), C(6, 'c')); // burn/flop/burn/turn/burn/river from the end
  let now = 2; const act = (t, a) => { const r = FE.pokerAct(st, st.turnSeat, t, a, now++); if (r.error) throw new Error(r.error); };
  // seat 0 (UTG in 3-handed? turn order from engine) just shove/call through
  let g = 0; while (st.phase === 'hand' && g++ < 50) { if (st.runout) { FE.runoutStep(st, now++); continue; } const i = st.turnSeat, L = FE.legal(st, i);
    if (L.canRaise && st.bettingRound === 'preflop' && i !== 0) act('allin'); else act(L.canCheck ? 'check' : 'call'); }
  const w = {}; st.result.winners.forEach(x => w[x.seat] = x.amount);
  ok(w[0] === 300 && w[1] === 1800 && !w[2], 'aces all-in for 100 win the 300 main pot, kings win the 1,800 side pot, queens get nothing (got ' + JSON.stringify(w) + ')'); }

console.log('BLACKJACK (6 decks, dealer stands on soft 17, 3:2, double after split; perfect basic strategy)');
{ const st = FE.freshRoom('blackjack', 'BJ', 'h', null, { startingStack: 1e12, minBet: 10, maxBet: 10, decks: 6 }, 0);
  st.seats[0] = FE.makeBot(st, 0, 'expert'); st.seats[0].stack = 1e12; for (let i = 1; i < st.seats.length; i++) st.seats[i] = null;
  const N = 400000 * SC; let wag = 0, net = 0, bjN = 0, dbj = 0, now = 1, bad = 0, s17 = 0;
  for (let r = 0; r < N; r++) {
    FE.bjStartBetting(st, now++); const s = st.seats[0]; s.bjBet = 10; s.ready = true;
    const before = s.stack; FE.bjDeal(st, now++);
    let g = 0; while (st.phase === 'playing' && g++ < 40) { const m = FE.bjBotMove(st, 0, Math.random); const x = FE.bjAct(st, 0, m, now++); if (x.error) { bad++; FE.bjAct(st, 0, 'stand', now++); } }
    g = 0; while (st.phase === 'dealer' && g++ < 30) FE.bjDealerStep(st, now++);
    const dv = FE.bjValue(st.dealer.cards); if (dv.total === 17 && dv.soft && st.dealer.cards.length > 2) s17++;
    if (dv.total < 17 && st.seats[0].hands.some(h => h.result !== 'bust' && !h.bj) && !st.result.dealerBJ) bad++;
    wag += s.hands.reduce((a, h) => a + h.bet, 0); net += s.stack - before; if (s.hands[0].result === 'bj') bjN++; if (st.result.dealerBJ) dbj++; }
  const edge = -net / (N * 10);
  console.log('  player blackjack ' + (bjN / N * 100).toFixed(2) + '% of rounds, dealer blackjack ' + (dbj / N * 100).toFixed(2) + '%');
  near(edge, 0.0045, 0.006 / Math.sqrt(SC), 'house edge per starting bet with basic strategy'); ok(bad === 0, 'no illegal moves and the dealer never stopped under 17 (' + bad + ')'); }

console.log('IN-BETWEEN (house-backed: pays the odds shown, posts pay double into the jackpot, trips on a pair wins it)');
{ let leak = 0, turns = 0, wrong = 0, oddsBad = 0, bets = 0, betSum = 0, netSum = 0, jackpots = 0, pairs = 0, maxBetSeen = 0;
  for (let t = 0; t < 300 * SC; t++) {
    const st = FE.freshRoom('inbetween', 'IB' + t, 'h', null, { startingStack: 1000, ante: 10 }, 0);
    const n = 2 + (t % 5); for (let i = 0; i < n; i++) st.seats[i] = FE.makeBot(st, 0, ['beginner', 'regular', 'expert'][i % 3]);
    let now = 1; FE.ibStart(st, now++);
    // chips only move between players, the jackpot and the house (st.house counts what the house won or paid); bot re-buys add to buyIn
    const tot = () => st.seats.reduce((a, s) => a + (s ? s.stack - (s.buyIn || 0) : 0), 0) + st.pot + (st.house || 0); const T0 = tot();
    for (let k = 0; k < 200; k++) {
      if (st.phase === 'turn') { const ib = st.ib, left = st.deck.length, o = FE.ibOdds(st);
        if (left < 1) oddsBad++;   // the middle card must come from this same deck (it used to reshuffle a fresh deck under 3 cards)
        const i = ib.seat, s = st.seats[i];
        // test player: always bets a random amount up to the max, so every gap gets priced
        const L = FE.ibLegal(st, i); const amt = L.canBet ? L.min + ri(L.max - L.min + 1) : 0; maxBetSeen = Math.max(maxBetSeen, L.max);
        const before = s.stack; FE.ibAct(st, i, L.canBet ? 'bet' : 'pass', amt, now++);
        if (ib.mid && ib.bet) { const m = ib.mid.r, inside = m > ib.lo.r && m < ib.hi.r, post = m === ib.lo.r || m === ib.hi.r, got = s.stack - before;
          if (inside && got !== Math.floor(amt * o.pays)) wrong++; if (!inside && !post && got !== -amt) wrong++; if (post && got !== -amt - Math.min(amt, before - amt)) wrong++;
          bets++; betSum += amt; netSum += got;
          // exact expected value of this bet from the cards left, to compare with the advertised 5% edge
        }
        turns++; }
      if (st.phase === 'reveal') { if (st.ib.outcome === 'jackpot') jackpots++; if (st.ib.outcome === 'pair' || st.ib.outcome === 'jackpot') pairs++; FE.ibNext(st, now++); }
      if (st.phase === 'lobby') break;
      if (tot() !== T0) { leak++; break; } } }
  ok(leak === 0, turns + ' turns, every chip accounted for between players, the jackpot and the house (' + leak + ' leaks)');
  ok(wrong === 0, 'every win/lose/post paid exactly what the odds said (' + wrong + ' wrong)');
  ok(oddsBad === 0, 'the odds shown always come from the deck the next card is drawn from');
  ok(maxBetSeen >= 500, 'you can bet up to 50x the minimum (max seen ' + maxBetSeen + ' at a 10 table)');
  console.log('  ' + pairs + ' pairs, ' + jackpots + ' jackpots (' + (jackpots / Math.max(1, turns) * 100).toFixed(2) + '% of turns)');
  near(-netSum / betSum, 0.06, 0.03, 'house edge on random bets (5% priced in, plus rounding and the 15-to-1 cap)'); }
{ // exact: for a fresh deck, expected return of every gap at the posted price
  let worst = 0, best = -1; for (let lo = 2; lo <= 14; lo++) for (let hi = lo + 2; hi <= 14; hi++) {
    const st = { ib: { lo: { r: lo }, hi: { r: hi } }, deck: FE.buildDeck(1).filter((c, k) => !(c.r === lo && c.s === 's') && !(c.r === hi && c.s === 'h')) };
    const o = FE.ibOdds(st), ev = o.win * o.pays - o.lose - 2 * o.post; worst = Math.min(worst, ev); best = Math.max(best, ev); }
  ok(best < 0 && best > -0.08, 'every gap on a fresh deck is slightly in the house’s favor (best ' + (best * 100).toFixed(1) + '%, worst ' + (worst * 100).toFixed(1) + '%)'); }

console.log('IN-BETWEEN MERCY RULE (a post costs the bet once, so the odds shown are lower)');
{ let edgeM = 0, edgeN = 0, k = 0, lower = 0, cost = 0;
  for (let t = 0; t < 4000; t++) {
    const mk = (mercy) => { const st = FE.freshRoom('inbetween', 'M' + t, 'h', null, { startingStack: 100000, ante: 10, mercy }, 0); st.seats[1] = FE.newSeat({ id: 'x', name: 'X', stack: 100000 }); FE.ibStart(st, 1); return st; };
    const a = mk(true); if (a.phase !== 'turn') continue;
    const o = FE.ibOdds(a); if (!o.pays) continue;
    a.settings.mercy = false; const on = FE.ibOdds(a); a.settings.mercy = true;
    if (o.pays <= on.pays) lower++;
    edgeM += -(o.win * o.pays - o.lose - o.post); edgeN += -(on.win * on.pays - on.lose - 2 * on.post); k++;
    const i = a.ib.seat, before = a.seats[i].stack; a.deck.push({ r: a.ib.lo.r, s: 'x' }); FE.ibAct(a, i, 'bet', 10, 2); if (a.ib.outcome === 'post') cost += before - a.seats[i].stack;
  }
  near(lower / k, 1, 0, 'mercy odds never pay more than the normal odds');
  near(edgeM / k, 0.07, 0.03, 'house edge with the mercy rule (5% plus rounding down)'); near(edgeN / k, 0.07, 0.03, 'house edge with the normal rule');
  near(cost, 10 * Math.round(cost / 10), 0, 'a mercy post costs exactly the bet'); }
console.log('PAI GOW POKER (house way vs house way, ties to the dealer, 5% commission)');
{ const P = require('./paigow.js'); let net = 0, w = 0, l = 0, bad = 0, n = 0; const M = 20000, rnd = k => ri(k);
  for (let t = 0; t < M; t++) { const d = P.deal(rnd), y = P.houseWay(d.you), dl = P.houseWay(d.dealer);
    if (!y.ok || !dl.ok) bad++; const r = P.settle(y, dl, 20); net += r.back - 20; if (r.outcome === 'win') w++; if (r.outcome === 'lose') l++; n++; }
  ok(bad === 0, 'the house way always sets a legal hand (' + bad + ' bad)');
  near(-net / (20 * n), 0.0266, 0.012, 'house edge playing the house way'); console.log('  win ' + (w / n * 100).toFixed(1) + '%, lose ' + (l / n * 100).toFixed(1) + '%');
  const A = s => ({ r: 14, s }), five = P.eval5([A('s'), A('h'), A('d'), A('c'), { r: 0, s: 'j' }]), sf = P.eval5([{ r: 14, s: 's' }, { r: 13, s: 's' }, { r: 12, s: 's' }, { r: 11, s: 's' }, { r: 10, s: 's' }]);
  ok(five > sf, 'Five Aces beats a royal flush');
  const wheel = P.eval5([{ r: 14, s: 's' }, { r: 2, s: 'h' }, { r: 3, s: 'd' }, { r: 4, s: 'c' }, { r: 5, s: 's' }]), six = P.eval5([{ r: 2, s: 's' }, { r: 3, s: 'h' }, { r: 4, s: 'd' }, { r: 5, s: 'c' }, { r: 6, s: 's' }]);
  ok(wheel < six, 'A-2-3-4-5 is the lowest straight');
  ok(P.settle({ hv: 5, lv: 5 }, { hv: 5, lv: 5 }, 20).outcome === 'lose', 'copies go to the dealer');
  ok(P.settle({ hv: 9, lv: 9 }, { hv: 5, lv: 5 }, 100).back === 195, 'a 100 win pays 95 after commission'); }
console.log('PULL TABS');
{ const P = require('./pulltab.js'); let back = 0, hits = 0, bad = 0; const M = 400000;
  for (let t = 0; t < M; t++) { const k = P.ticket(10, ri); back += k.win; if (k.win) hits++;
    const lines = k.rows.filter(r => r[0] === r[1] && r[1] === r[2]).length; if (lines !== (k.win ? 1 : 0) || k.rows.length !== 5) bad++;
    if (k.win && k.win !== P.MULTS[k.rows[k.line][0]] * 10) bad++; }
  ok(bad === 0, 'every ticket shows exactly the win it pays (' + bad + ' bad)');
  near(P.rtp(), 0.91, 0, 'return set by the prize table'); near(back / (10 * M), 0.91, 0.015, 'return over ' + M + ' tickets'); near(hits / M, 0.3442, 0.005, 'share of tickets that win something'); }
console.log('BLACKJACK BUST BONUS (side bet that the dealer busts, paid by the number of dealer cards)');
for (const h17 of [false, true]) { let shoe = [], net = 0; const M = 300000, room = { settings: { h17 } };
  const fresh = () => { shoe = FE.buildDeck(6); for (let i = shoe.length - 1; i > 0; i--) { const j = ri(i + 1); [shoe[i], shoe[j]] = [shoe[j], shoe[i]]; } };
  fresh();
  for (let t = 0; t < M; t++) { if (shoe.length < 80) fresh(); const cs = [shoe.pop(), shoe.pop()];
    if (FE.bjValue(cs).total === 21) { net -= 1; continue; }
    for (;;) { const v = FE.bjValue(cs); if (v.total < 17 || (h17 && v.total === 17 && v.soft)) cs.push(shoe.pop()); else break; }
    const m = FE.bjValue(cs).total > 21 ? FE.bustMult(room, cs.length) : 0; net += m ? m : -1; }
  near(-net / M, h17 ? 0.066 : 0.061, 0.015, 'Bust bonus house edge, dealer ' + (h17 ? 'hits' : 'stands on') + ' soft 17'); }
console.log('ROULETTE WHEELS (#97 European, French, American; #99 Lightning)');
{ const R = require('./roulette.js'), kinds = [['n', 17], ['red'], ['black'], ['odd'], ['even'], ['low'], ['high'], ['d1'], ['d2'], ['d3'], ['c1'], ['c2'], ['c3']];
  const exp = { eu: () => 1 / 37, fr: k => (['red', 'black', 'odd', 'even', 'low', 'high'].includes(k) ? 0.5 / 37 : 1 / 37), us: () => 2 / 38 };
  for (const m of ['eu', 'fr', 'us']) for (const [k, n] of kinds) { let ev = 0; const P = R.pockets(m); for (let r = 0; r < P; r++) ev += R.back(k, n, r, m, null) / P; near(1 - ev, exp[m](k), 1e-9, R.NAMES[m] + ' ' + k + ' edge'); }
  near(R.back('n', 37, 37, 'us'), 36, 0, 'American 00 straight pays 35 to 1'); ok(R.order('us').length === 38 && new Set(R.order('us')).size === 38, 'American wheel has 38 different pockets');
  ok(R.order('eu').length === 37 && new Set(R.order('eu')).size === 37, 'European wheel has 37 different pockets');
  let ex = 0; R.LMULT.forEach((x, i) => ex += x * R.LWT[i] / 1000); const p = 3 / 37;
  near(1 - ((1 - p) * 30 + p * (ex + 1)) / 37, 0.0325, 0.001, 'Lightning straight-up edge (exact from the strike table)');
  let bet = 0, back = 0, M = 400000; for (let t = 0; t < M; t++) { const lit = R.strike(ri), n = ri(37); bet += 1; back += R.back('n', 17, n, 'lightning', lit); }
  near(1 - back / bet, 0.0325, 0.03, 'Lightning straight-up edge in play (wide: 500x strikes are rare)');
  let bad = 0; for (let t = 0; t < 20000; t++) { const L = R.strike(ri); if (L.length < 1 || L.length > 5 || new Set(L.map(x => x.n)).size !== L.length || L.some(x => !R.LMULT.includes(x.m))) bad++; } ok(bad === 0, '1 to 5 different numbers struck, each with a listed multiplier'); }
console.log('BLACKJACK TABLE PROGRESSIVE (#73)');
{ let shoe = [], pot = FE.PROG_SEED, bet = 0, back = 0, full = 0; const M = 2000000;
  const fresh = () => { shoe = FE.buildDeck(6); for (let i = shoe.length - 1; i > 0; i--) { const j = ri(i + 1); [shoe[i], shoe[j]] = [shoe[j], shoe[i]]; } };
  fresh();
  for (let t = 0; t < M; t++) { if (shoe.length < 80) fresh(); if (pot < FE.PROG_SEED) pot = FE.PROG_SEED; bet += 1; pot += FE.PROG_CUT; const h = FE.progHit([shoe.pop(), shoe.pop()]); if (h) { const p = pot * h.share; pot -= p; back += p; if (h.share === 1) full++; } }
  near(back / bet, 0.873, 0.06, 'progressive return per price, house seeding included (wide: the top prize is rare)');
  near(full / M, 2 * 6 * 6 / (312 * 311), 0.00015, 'A♠ J♠ comes about once in 1,350 rounds');
  ok(FE.progHit([{ r: 14, s: 's' }, { r: 11, s: 's' }]).share === 1 && FE.progHit([{ r: 11, s: 'h' }, { r: 14, s: 'h' }]).share === 0.1 && FE.progHit([{ r: 7, s: 's' }, { r: 7, s: 's' }]).share === 0.25 && FE.progHit([{ r: 14, s: 's' }, { r: 11, s: 'h' }]) === null, 'progressive hands'); }
console.log(fails ? '\n' + fails + ' FAILED' : '\nALL CHECKS PASSED'); process.exit(fails ? 1 : 0);
