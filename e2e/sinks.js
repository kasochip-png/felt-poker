// The chip sinks on the real server: Auction House (bids, refunds, restart), Card Room, Make It Rain. Usage: node e2e/sinks.js [port]
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { io } = require('socket.io-client');
const PORT = +(process.argv[2] || 3423), URL0 = 'http://localhost:' + PORT, ROOT = path.join(__dirname, '..');
const BANK = '/tmp/felt-auction-bank.json';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
let srv, log = '';
function start() {
  srv = spawn(process.execPath, ['server/index.js'], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(PORT), FAIRPLAY_TEST: '1', BANK_FILE: BANK, QUIET_LOUNGE: '1', NOTICE: 'off', DATABASE_URL: '', AUC_CALL_MS: '4000', AUC_GAP_MS: '1000', MARKETS_FAST: '' }) });
  srv.stdout.on('data', d => { log += d; }); srv.stderr.on('data', d => { log += d; if (process.env.DBG) console.log(String(d)); });
  return new Promise(res => { const t = setInterval(async () => { try { if ((await fetch(URL0 + '/healthz')).ok) { clearInterval(t); res(); } } catch (e) {} }, 300); });
}
const conn = () => new Promise(r => { const s = io(URL0, { transports: ['websocket'], reconnection: false }); s.call = (e, a) => new Promise(res => s.emit(e, a, x => res(x || {}))); s.on('connect', () => r(s)); });
async function account(tag) {
  const s = await conn(), uid = 'rs' + tag + Math.random().toString(36).slice(2, 9); await s.call('hello', { id: uid, name: tag });
  const name = 'Qarst' + tag + Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 5);
  const me = await s.call('comp.signup', { name, pin: '1357' }); await s.call('test.grant', { chips: 100000 });
  return { s, uid, name, token: me.token, bank0: (await s.call('comp.me')).player.bank };
}
const bankOf = async a => (await a.s.call('comp.me')).player.bank;
async function back(a) { a.s = await conn(); await a.s.call('hello', { id: a.uid, name: a.name }); const r = await a.s.call('comp.auth', { token: a.token }); if (r.error) console.log('auth', r.error); a.s.on('felt.aucOut', d => { a.out = d; }); }
(async () => {
  try { fs.unlinkSync(BANK); } catch (e) {}
  await start(); const a = await account('au'), b = await account('bu'); let s0 = await a.s.call('comp.auc', {}); const a0 = await bankOf(a), b0 = await bankOf(b);
  a.s.on('felt.aucOut', d => { a.out = d; }); ok(s0.a && s0.a.item === 'dice', 'ruby dice is up first');
  ok((await a.s.call('comp.auc', { bid: 100, n: s0.a.n })).error, 'a low bid is refused'); ok((await a.s.call('comp.auc', { bid: -5000, n: s0.a.n })).error, 'a negative bid is refused'); ok(await bankOf(a) === a0, 'refused bids cost nothing');
  const two = await Promise.all([a.s.call('comp.auc', { bid: 20000, n: s0.a.n }), a.s.call('comp.auc', { bid: 24000, n: s0.a.n })]); ok(two.filter(r => !r.error).length === 1 && await bankOf(a) === a0 - 20000, 'double tap: one bid, 20,000 held');
  ok(!(await b.s.call('comp.auc', { bid: 30000, n: s0.a.n })).error, 'second player bids 30,000'); await sleep(200); ok(await bankOf(a) === a0 && a.out && a.out.back === 20000, 'first player got the 20,000 back'); ok(await bankOf(b) === b0 - 30000, 'second player has 30,000 held');
  await sleep(500); srv.kill('SIGTERM'); await new Promise(r => srv.on('exit', r)); await start(); await back(a); await back(b);
  let st = (await b.s.call('comp.auc', {})).a; ok(st.bid === 30000 && st.by && await bankOf(b) === b0 - 30000 && await bankOf(a) === a0, 'after a restart the bid still stands and nobody lost chips');
  await sleep(6800); const m = await b.s.call('comp.auc', {}); ok(m.mine.dice === 1 && m.on === 'dice' && await bankOf(b) === b0 - 30000, 'hammer fell: Ruby Dice No. 1, paid once'); st = (await a.s.call('comp.auc', {})).a; ok(st.item === 'shoe' && !st.bid, 'the horseshoe is up next');
  b.s.emit('lobby.pos', { x: 5, y: 12, z: 120, yaw: 0 }); let seen = null; const get = l => { const q = (l && (l.list || l)) || []; const e = Array.isArray(q) && q.find(x => x.tro); if (e) seen = e; }; a.s.onAny((ev, d) => { if (/lobby/.test(ev)) get(d); }); await a.s.call('test.grant', { chips: 1 }); const a1 = await bankOf(a); const c = await a.s.call('comp.card', { tier: 1 }); ok(!c.error && c.bank === a1 - 75000, 'Silver Card costs 75,000'); ok((await a.s.call('comp.card', { tier: 1 })).error, 'the same card cannot be bought twice');
  a.s.emit('lobby.pos', { x: 5, y: 0, z: 118, yaw: 0 }); b.s.emit('lobby.pos', { x: 5.5, y: 12, z: 120, yaw: 0 }); await sleep(2500); ok(seen && seen.tro === 'dice' && seen.z === 120, 'other players see the treasure, at the right spot (' + JSON.stringify(seen && [seen.tro, seen.y, seen.z]) + ')');
  const r1 = await b.s.call('comp.rain', { amt: 5000 }); ok(r1.error, 'rain under 10,000 is refused'); const b1 = await bankOf(b), rr = await Promise.all([b.s.call('comp.rain', { amt: 10000 }), b.s.call('comp.rain', { amt: 10000 })]); ok(rr.filter(x => !x.error).length === 1 && await bankOf(b) === b1 - 10000, 'rain: double tap fires once, 10,000 spent');
  srv.kill('SIGTERM'); console.log(fails ? fails + ' FAILED' : 'all good'); setTimeout(() => process.exit(fails ? 1 : 0), 500);
})();
