// A filled limit order must not come back after a server restart (it used to: the escrow was then refunded again).
// Starts its own server (file store in a temp dir), fills a buy order, kills the server hard, restarts, checks.
// Usage: node e2e/orderrestart.js
const { spawn } = require('child_process'), { io } = require('socket.io-client'), os = require('os'), fs = require('fs'), path = require('path');
const PORT = 3377, URL0 = 'http://localhost:' + PORT, DIR = fs.mkdtempSync(path.join(os.tmpdir(), 'felt-ord-'));
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const start = () => { const p = spawn('node', ['server/index.js'], { env: Object.assign({}, process.env, { PORT, FAIRPLAY_TEST: '1', MARKETS_FAST: '1', SPORTS_REAL: '0', DATABASE_URL: '', BANK_FILE: path.join(DIR, 'bank.json') }), stdio: 'ignore', cwd: path.join(__dirname, '..') }); return p; };
function client() { const s = io(URL0, { transports: ['websocket'], reconnection: false }); s.call = (ev, a) => new Promise(res => s.emit(ev, a, r => res(r || {}))); return new Promise((r, j) => { s.on('connect', () => r(s)); s.on('connect_error', j); }); }
async function up() { for (let i = 0; i < 60; i++) { try { return await client(); } catch (e) { await sleep(250); } } throw new Error('server did not start'); }
(async () => {
  let srv = start(); let s = await up();
  const me = await s.call('comp.signup', { name: 'Ord' + Math.floor(Math.random() * 99999), pin: '1234' }); ok(!me.error, 'signed up');
  await s.call('test.grant', { chips: 100000 });
  await s.call('test.px', { sym: 'TACO', px: 60 });
  const o = await s.call('st.order', { sym: 'TACO', type: 'buy', n: 100, px: 50 }); ok(o.ok, 'limit buy placed');
  const filled = new Promise(r => s.once('st.filled', r)); await s.call('test.px', { sym: 'TACO', px: 49 });
  const f = await Promise.race([filled, sleep(5000).then(() => null)]); ok(f && f.me.hold.TACO, 'order filled');
  const bankAfter = f.bank; await sleep(1000);   // the file store writes ~300 ms after a change
  srv.kill('SIGKILL'); s.close(); await sleep(500);
  srv = start(); s = await up();
  ok(!(await s.call('comp.auth', { token: me.token })).error, 'signed back in');
  const w = await s.call('st.watch', { on: true });
  ok(!(w.orders || []).length, 'the filled order did not come back (' + (w.orders || []).length + ' open)');
  ok(w.me && w.me.hold.TACO && w.me.hold.TACO.n === 100, 'still own the 100 TACO');
  ok(w.bank === bankAfter, 'bank unchanged across the restart (' + w.bank + ' vs ' + bankAfter + ')');
  srv.kill('SIGKILL'); s.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
