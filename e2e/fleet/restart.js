// Deploy-restart check (Kason, Dec 18: nobody may lose chips on deploys). Bots put chips into everything that can be
// "in flight" (tables, crash, horse race, sportsbook, war tie, Red Dog, Three Card, Let It Ride, Ultimate, Pai Gow,
// hi-lo run, video poker hand, vault, stocks, chess side bet), then the server gets SIGTERM like a Render deploy and
// starts again on the same bank file. Each account's chips (bank + vault + stocks at cost + open hi-lo/video poker
// stake) must come back to what it was before the bets.   Usage: node e2e/fleet/restart.js [port]
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { io } = require('socket.io-client');
const PORT = +(process.argv[2] || 3422), URL0 = 'http://localhost:' + PORT, ROOT = path.join(__dirname, '..', '..');
const BANK = '/tmp/felt-restart-bank.json';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
let srv, log = '';
function start() {
  srv = spawn(process.execPath, ['server/index.js'], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(PORT), FAIRPLAY_TEST: '1', BANK_FILE: BANK, QUIET_LOUNGE: '1', NOTICE: 'off', DATABASE_URL: '', MARKETS_FAST: '' }) });
  srv.stdout.on('data', d => { log += d; }); srv.stderr.on('data', d => { log += d; });
  return new Promise(res => { const t = setInterval(async () => { try { if ((await fetch(URL0 + '/healthz')).ok) { clearInterval(t); res(); } } catch (e) {} }, 300); });
}
const conn = () => new Promise(r => { const s = io(URL0, { transports: ['websocket'], reconnection: false }); s.call = (e, a) => new Promise(res => s.emit(e, a, x => res(x || {}))); s.on('connect', () => r(s)); });
async function account(tag) {
  const s = await conn(), uid = 'rs' + tag + Math.random().toString(36).slice(2, 9); await s.call('hello', { id: uid, name: tag });
  const name = 'Qarst' + tag + Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 5);
  const me = await s.call('comp.signup', { name, pin: '1357' }); await s.call('test.grant', { chips: 100000 });
  return { s, uid, name, token: me.token, bank0: (await s.call('comp.me')).player.bank };
}
async function worth(a) {   // bank + vault, plus any open hi-lo / video poker stake that is still saved on the account
  const me = await a.s.call('comp.me'), v = await a.s.call('bank.peek', {}), hl = await a.s.call('g.hilo', { act: 'peek' }), vp = await a.s.call('g.vpoker', { act: 'peek' });
  return { bank: me.player.bank, vault: v.bal || 0, open: ((hl.run && hl.run.bet) || 0) + ((vp.hand && vp.bet) || 0) };
}
(async () => {
  try { fs.unlinkSync(BANK); } catch (e) {}
  await start();
  const A = {};
  for (const k of ['poker', 'bj', 'ib', 'crash', 'race', 'sports', 'cards', 'hilo', 'vault', 'stock']) A[k] = await account(k.slice(0, 3));
  // tables
  for (const [k, game, buyin] of [['poker', 'poker', 1000], ['bj', 'blackjack', 500], ['ib', 'inbetween', 500]]) { const c = await A[k].s.call('comp.create', { game, stakes: 0, buyin, solo: true }); A[k].code = c.code; ok(c.ok, game + ' table ' + (c.code || c.error)); }
  // crash: wait for betting, bet, then wait for the run to start
  { const s = A.crash.s; let st = await s.call('g.crash.watch', { on: true }); s.on('g.crash', x => { st = x; A.crash.st = x; }); for (let i = 0; i < 300 && st.phase !== 'bet'; i++) await sleep(100); const r = await s.call('g.crash.bet', { amt: 5000, auto: 0 }); ok(r.ok, 'crash bet 5,000 ' + (r.error || '')); for (let i = 0; i < 200 && st.phase !== 'run'; i++) await sleep(100); }
  { const st = await A.race.s.call('g.race.watch', { on: true }); const r = await A.race.s.call('g.race.bet', { h: 2, amt: 3000 }); ok(r.ok || st.phase !== 'bet', 'race bet 3,000 ' + (r.error || '')); }
  { const st = await A.sports.s.call('sb.watch', { on: true }); const r = st.phase === 'bet' ? await A.sports.s.call('sb.bet', { g: 0, pick: 'home', amt: 2000 }) : { error: 'not betting' }; console.log('     sportsbook: ' + (r.ok ? 'bet 2,000' : r.error)); }
  { const s = A.cards.s; await s.call('comp.tcp', { act: 'deal', ante: 100, pp: 0 }); await sleep(450); await s.call('comp.lir', { act: 'deal', bet: 100 }); await sleep(450); await s.call('comp.uth', { act: 'deal', ante: 100, trips: 0 }); await sleep(450); await s.call('comp.paigow', { act: 'deal', bet: 100 }); await sleep(450); const rd = await s.call('comp.reddog', { act: 'deal', bet: 100 }); console.log('     open hands: tcp lir uth paigow reddog' + (rd.done ? '(settled)' : '')); }
  { const s = A.hilo.s; const h = await s.call('g.hilo', { act: 'start', bet: 700 }); await s.call('g.vpoker', { act: 'deal', bet: 500 }); ok(h.run, 'hi-lo run + video poker hand open'); }
  { await A.vault.s.call('bank.move', { dir: 'in', amt: 40000 }); }
  { const b = await A.stock.s.call('st.trade', { sym: 'FELT', act: 'buy', n: 50 }); A.stock.cost = b.chips; A.stock.hold = 50; ok(b.ok, 'bought 50 FELT for ' + b.chips); }
  await sleep(1500);
  const before = {}; for (const k in A) before[k] = await worth(A[k]);
  // deploy: SIGTERM, then a fresh process on the same bank file
  const crashLive = A.crash.st && A.crash.st.phase === 'run';   // a round that already crashed before the deploy is a real loss, not a restart loss
  const t0 = Date.now(); srv.kill('SIGTERM'); await new Promise(r => srv.on('exit', r)); console.log('     server stopped in ' + (Date.now() - t0) + ' ms');
  ok(/refunding open bets/.test(log), 'shutdown ran the refund hooks');
  for (const k in A) A[k].s.close();
  await start(); await sleep(2500);
  for (const k in A) { const s = await conn(); await s.call('hello', { id: A[k].uid, name: k }); const r = await s.call('comp.auth', { token: A[k].token }); A[k].s = s; if (r.error) ok(false, k + ' sign-in after restart: ' + r.error); }
  await sleep(1500);
  for (const k in A) {
    const w = await worth(A[k]), extra = k === 'stock' ? (await A[k].s.call('st.watch', { on: true })).me : null;
    let total = w.bank + w.vault + w.open; if (k === 'stock') { const h = extra && extra.hold && extra.hold.FELT; total += h ? A.stock.cost : 0; ok(h && h.n === 50, 'stocks survive the restart (' + (h ? h.n : 0) + ' FELT)'); }
    if (k === 'crash' && !crashLive) { console.log('     crash: the round ended before the restart, skipped'); continue; }
    ok(total >= A[k].bank0 - (k === 'vault' ? 0 : 0) && total <= A[k].bank0 + 1e5, k + ': worth ' + total + ' vs ' + A[k].bank0 + ' before betting (bank ' + w.bank + ', vault ' + w.vault + ', open ' + w.open + ')');
  }
  srv.kill('SIGTERM'); await sleep(2500);
  fs.writeFileSync('/tmp/felt-restart.log', log);
  console.log(fails ? fails + ' FAILED (server log /tmp/felt-restart.log)' : 'nobody lost chips across a restart'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); if (srv) srv.kill(); process.exit(1); });
