// Plays every new casino game against a running server over the real socket API and checks the bank math.
// Usage: node e2e/games-api.js http://localhost:3311
const { io } = require('socket.io-client');
const G = require('../src/games.js');
const URL0 = process.argv[2] || 'http://localhost:3311';
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
function client() { const s = io(URL0, { transports: ['websocket'] }); s.call = (ev, a) => new Promise(res => s.emit(ev, a, r => res(r || {}))); return new Promise(r => s.on('connect', () => r(s))); }
(async () => {
  const s = await client();
  const name = 'Tester' + Math.floor(Math.random() * 99999);
  const me = await s.call('comp.signup', { name, pin: '1234' }); ok(!me.error, 'signed up ' + name + (me.error ? ' ' + me.error : ''));
  let bank = (await s.call('comp.me')).player.bank; console.log('     bank ' + bank);
  const chk = (r, label) => { const want = bank - r.bet + r.back; ok(r.bank === want, label + ': bank ' + bank + ' - ' + r.bet + ' + ' + r.back + ' = ' + r.bank); bank = r.bank; };
  // baccarat
  for (let i = 0; i < 4; i++) { const r = await s.call('g.baccarat', { bets: { banker: 100, tie: 10, ppair: 10 } }); if (r.error) { ok(false, 'baccarat ' + r.error); break; } const d = r.deal; ok(G.bacTotal(d.P) === d.pt && G.bacTotal(d.B) === d.bt && d.P.length >= 2 && d.B.length >= 2, 'baccarat: P ' + d.pt + ' B ' + d.bt + ' ' + d.win); chk(r, 'baccarat'); await sleep(1550); }
  ok((await s.call('g.baccarat', { bets: { player: 5 } })).error, 'baccarat: refuses a 5-chip bet');
  // sic bo
  { const r = await s.call('g.sicbo', { bets: { small: 100, t10: 20, n6: 20, c12: 10 } }); ok(r.dice && r.dice.length === 3, 'sic bo: dice ' + (r.dice || []).join(',')); chk(r, 'sic bo'); }
  ok((await s.call('g.sicbo', { bets: { c21: 10 } })).error, 'sic bo: refuses a bad bet key');
  // video poker
  { const d = await s.call('g.vpoker', { act: 'deal', bet: 25 }); ok(d.hand && d.hand.length === 5 && d.bank === bank - 25, 'video poker: dealt ' + (d.hand || []).map(c => c.r + c.s).join(' ')); bank = d.bank;
    const again = await s.call('g.vpoker', { act: 'deal', bet: 25 }); ok(again.resumed && JSON.stringify(again.hand) === JSON.stringify(d.hand) && again.bank === bank, 'video poker: dealing again resumes the same hand without charging');
    const w = await s.call('g.vpoker', { act: 'draw', hold: [1, 1, 0, 0, 0] }); ok(w.hand && w.hand[0].r === d.hand[0].r && w.hand[1].s === d.hand[1].s, 'video poker: held 2, got ' + (w.name || 'nothing')); ok(w.bank === bank + w.back && w.back === (w.win >= 0 ? 25 * G.VP.PAY[w.win][1] : 0), 'video poker: paid ' + w.back); bank = w.bank;
    ok((await s.call('g.vpoker', { act: 'draw', hold: [] })).error, 'video poker: no second draw'); }
  // keno
  { const r = await s.call('g.keno', { picks: [1, 7, 13, 22, 40, 66], bet: 50 }); ok(r.balls && r.balls.length === 20, 'keno: ' + r.hits + ' hits, ' + r.mult + 'x'); chk(r, 'keno'); }
  ok((await s.call('g.keno', { picks: [1, 1], bet: 50 })).error, 'keno: refuses duplicate picks');
  // hi-lo
  { const st = await s.call('g.hilo', { act: 'start', bet: 100 }); ok(st.run && st.bank === bank - 100, 'hi-lo: started on ' + st.run.card.r); bank = st.bank; let run = st.run, lost = false;
    for (let i = 0; i < 3 && run; i++) { if (run.card.r === 14 || run.card.r === 2) { const sk = await s.call('g.hilo', { act: 'skip' }); run = sk.run; continue; } const dir = run.card.r <= 8 ? 'hi' : 'lo'; const g = await s.call('g.hilo', { act: 'guess', dir }); ok(g.next && (g.won === G.hiloOk(run.card, g.next, dir)), 'hi-lo: ' + run.card.r + ' ' + dir + ' -> ' + g.next.r + (g.won ? ' right, ' + g.run.mult + 'x' : ' wrong')); run = g.run; if (!g.won) { lost = true; ok(g.bank === bank, 'hi-lo: lost the stake only'); } }
    if (run && run.steps) { const c = await s.call('g.hilo', { act: 'cash' }); ok(c.back === Math.floor(100 * run.mult) && c.bank === bank + c.back, 'hi-lo: cashed out ' + c.back); bank = c.bank; } else if (run) { await s.call('g.hilo', { act: 'guess', dir: run.card.r <= 8 ? 'hi' : 'lo' }).then(g => { if (g.won) return s.call('g.hilo', { act: 'cash' }).then(c => { bank = c.bank; }); }); bank = (await s.call('comp.me')).player.bank; } }
  // plinko
  for (const risk of ['low', 'high']) { const r = await s.call('g.plinko', { bet: 100, rows: 16, risk }); ok(r.path && r.path.length === 16 && r.slot === r.path.reduce((a, b) => a + b, 0) && r.mult === G.PLINKO.M[16][risk][r.slot], 'plinko ' + risk + ': slot ' + r.slot + ' ' + r.mult + 'x'); chk(r, 'plinko'); await sleep(250); }
  // money wheel
  { const r = await s.call('g.six', { bets: { 1: 100, 20: 10, star: 10 } }); ok(r.sym === G.SIX.STOPS[r.stop], 'money wheel: stop ' + r.stop + ' = ' + r.sym); chk(r, 'money wheel'); }
  // scratch
  { const r = await s.call('g.scratch', { id: 'lucky' }); ok(r.cells && r.cells.length === 9 && r.back === r.prize, 'scratch: prize ' + r.prize); chk(r, 'scratch'); }
  // 5-reel slots + megapot
  { const pot0 = (await s.call('g.megapot')).pot, r = await s.call('g.vslot', { bet: 100 }); ok(r.spins && r.spins[0].grid.length === 5 && r.pot >= pot0 + 1, 'video slots: ' + r.spins.length + ' spin(s), pot ' + pot0 + ' -> ' + r.pot); chk(r, 'video slots');
    ok(r.spins.reduce((a, x) => a + x.win, 0) === r.back, 'video slots: wins add up to ' + r.back); await sleep(950); }
  ok((await s.call('g.vslot', { bet: 7 })).error, 'video slots: refuses an odd bet');
  // spin packs
  { const before = (await s.call('comp.me')).pass.spins, r = await s.call('g.buyspins', { n: 5 }); ok(r.spins === before + 5 && r.bank === bank - 1950, 'buy spins: 5 for 1,950 (' + before + ' -> ' + r.spins + ')'); bank = r.bank;
    const sp = await s.call('comp.spin', { free: true }); ok(sp.free && sp.player.bank === bank + sp.prize, 'grand wheel: a bought spin paid ' + sp.prize); bank = sp.player.bank; }
  // crash
  { let st = await s.call('g.crash.watch', { on: true }); let last = st; s.on('g.crash', x => { last = x; });
    for (let i = 0; i < 200 && last.phase !== 'bet'; i++) await sleep(100);
    const b = await s.call('g.crash.bet', { amt: 100, auto: 1.5 }); ok(b.ok && b.bank === bank - 100, 'crash: bet 100, auto cash-out at 1.5x'); bank = b.bank;
    let paid = null; s.on('g.crash.paid', x => { paid = x; });
    for (let i = 0; i < 400 && last.phase !== 'end'; i++) await sleep(100);
    const point = last.point; await sleep(300);
    if (point >= 1.5) ok(paid && paid.back === 150 && paid.bank === bank + 150, 'crash: crashed at ' + point + 'x, auto paid 150'); else ok(!paid, 'crash: crashed at ' + point + 'x before 1.5x, nothing paid');
    bank = paid ? paid.bank : bank; }
  const fin = (await s.call('comp.me')).player.bank; ok(fin === bank, 'bank adds up at the end: ' + fin);
  s.close(); console.log(fails ? fails + ' FAILED' : 'all good'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
