// The seven chests by the entrance: one a day, no double pay, a missed day keeps your place, the chest-10 extra. node e2e/days.js
let DAY = 0;
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), { io } = require('socket.io-client');
const PORT = +(process.argv[2] || 3433), OUT = process.argv[3] || '/tmp/full', URL0 = 'http://localhost:' + PORT, ROOT = path.join(__dirname, '..'), BANK = path.join(OUT, 'bank.json'); fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
let srv, log = '';
function start() {
  srv = spawn(process.execPath, ['-r', './e2e/shift-clock.js', 'server/index.js'], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(PORT), FAIRPLAY_TEST: '1', BANK_FILE: BANK, SHIFT_DAYS: String(DAY), NOTICE: 'off', DATABASE_URL: '' }) });
  for (const s of [srv.stdout, srv.stderr]) s.on('data', d => { log += d; });
  return new Promise(res => { const t = setInterval(async () => { try { if ((await fetch(URL0 + '/healthz')).ok) { clearInterval(t); res(); } } catch (e) {} }, 300); });
}
const conn = () => new Promise(r => { const s = io(URL0, { transports: ['websocket'], reconnection: false, extraHeaders: { 'x-forwarded-for': '10.1.' + Math.floor(Math.random() * 250) + '.' + Math.floor(Math.random() * 250) } }); s.call = (e, a) => new Promise(res => { const t = setTimeout(() => res({ error: 'no answer' }), 8000); s.emit(e, a, x => { clearTimeout(t); res(x || {}); }); }); s.on('connect', () => r(s)); });
(async () => {
  try { fs.unlinkSync(BANK); } catch (e) {} await start(); let s = await conn(); await s.call('hello', { id: 'dz1', name: 'Chesty' }); const r = await s.call('comp.signup', { name: 'Chest' + Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 6), pin: '1357', dev: 'devchest00000001' }), tok = r.token; ok(!!tok, 'signed up ' + (r.error || ''));
  const PAY = [250, 600, 900, 1200, 1500, 1000, 3000], bank = async () => (await s.call('comp.me')).player.bank; const next = async d => { srv.kill('SIGTERM'); await new Promise(r => srv.once('exit', r)); DAY += d; await start(); s = await conn(); await s.call('hello', { id: 'dz1', name: 'Chesty' }); await s.call('comp.auth', { token: tok, dev: 'devchest00000001' }); await sleep(400); };
  for (let n = 1; n <= 10; n++) { if (n > 1) await next(n === 4 ? 6 : 1); const b = await bank(), a = await Promise.all([1, 2, 3].map(() => s.call('comp.days', {}))), g = a.filter(x => x.ok !== false && x.pay), want = PAY[(n - 1) % 7] + (n === 10 ? 5000 : 0); ok(g.length === 1 && g[0].n === n && await bank() === b + want, 'chest ' + n + (n === 4 ? ' after five missed days' : '') + ' pays ' + want + ' once, asked three times at once (got ' + (await bank() - b) + ')'); }
  srv.kill(); console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})();
