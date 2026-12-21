// a limit buy fills, then the server restarts (deploy) before the 2-minute order save: does the filled order come back?
const { spawn } = require('child_process'); const { io } = require('socket.io-client'); const M = require('../../src/markets.js');
const sleep = ms => new Promise(r => setTimeout(r, ms)); const PORT = 3482, U = 'http://localhost:' + PORT, BANK = '/tmp/or-bank.json';
try { require('fs').unlinkSync(BANK); } catch (e) {}
const env = Object.assign({}, process.env, { PORT: '' + PORT, FAIRPLAY_TEST: '1', BANK_FILE: BANK, DATABASE_URL: '', NOTICE: 'off', QUIET_LOUNGE: '1' });
const up = async () => { const s = spawn(process.execPath, ['server/index.js'], { cwd: __dirname + '/../..', env }); for (let i = 0; i < 60; i++) { try { if ((await fetch(U + '/healthz')).ok) break; } catch (e) {} await sleep(300); } return s; };
const call = (s, e, a) => new Promise(r => s.emit(e, a, r));
const conn = () => new Promise(r => { const s = io(U, { transports: ['websocket'], reconnection: false }); s.on('connect', () => r(s)); });
(async () => {
  let srv = await up(); let s = await conn();
  await call(s, 'hello', { id: 'or' + Date.now(), name: 'Orders' }); const me = await call(s, 'comp.signup', { name: 'Orderman', pin: '2468' }); await call(s, 'test.grant', { chips: 100000 });
  const w = await call(s, 'st.watch', { on: true }); const sym = Object.keys(w.P)[0], px = Math.round(w.P[sym] * 0.9 * 100) / 100;
  const o = await call(s, 'st.order', { sym, n: 10, px, type: 'buy' }); console.log('order placed, bank', o.bank, 'escrow', M.buyCost(px, 10));
  const filled = new Promise(r => s.on('st.filled', r)); await call(s, 'test.px', { sym, px: px - 0.5 }); const f = await filled;
  const worth = async (s) => { const r = await call(s, 'st.watch', { on: true }); const m = await call(s, 'comp.me'); return { bank: m.player.bank, held: r.me && r.me.hold, orders: (r.orders || []).length }; };
  console.log('filled:', JSON.stringify(await worth(s)));
  srv.kill('SIGTERM'); await new Promise(r => srv.on('exit', r)); s.close();
  srv = await up(); s = await conn(); await call(s, 'hello', { id: 'or2' + Date.now(), name: 'Orders' }); await call(s, 'comp.auth', { token: me.token });
  const a = await worth(s); console.log('after restart:', JSON.stringify(a));
  if (a.orders) { const r = await call(s, 'st.watch', { on: true }); const c = await call(s, 'st.cancel', { id: r.orders[0].id }); console.log('cancel the ghost order ->', JSON.stringify(c).slice(0, 120)); console.log('BUG: filled order came back after restart; cancel refunded its escrow again, shares kept:', JSON.stringify(await worth(s))); }
  else console.log('OK: no ghost order');
  srv.kill(); process.exit(0);
})();
