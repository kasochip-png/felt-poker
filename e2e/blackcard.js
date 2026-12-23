// The Black Card on the real server: price, double tap, order of cards, what others see, restart. Usage: node e2e/blackcard.js [port]
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { io } = require('socket.io-client');
const PORT = +(process.argv[2] || 3427), URL0 = 'http://localhost:' + PORT, ROOT = path.join(__dirname, '..');
const BANK = '/tmp/felt-blackcard-bank.json';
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
  await start(); const a = await account('ca'), b = await account('cb'), BLACK = 100000000; let said = null; b.s.on('felt.card', d => { said = d; });
  ok((await a.s.call('comp.card', { tier: 3 })).error && await bankOf(a) === a.bank0, 'too few chips: refused, nothing taken'); for (const t of [0, 4, -1, 'x']) ok((await a.s.call('comp.card', { tier: t })).error, 'card ' + t + ' does not exist');
  await a.s.call('test.grant', { chips: 250000000 }); const b0 = await bankOf(a); ok(b0 >= 2 * BLACK, 'enough for two Black Cards (' + b0.toLocaleString('en-US') + ')');
  const two = await Promise.all([a.s.call('comp.card', { tier: 3 }), a.s.call('comp.card', { tier: 3 })]); ok(two.filter(r => !r.error).length === 1, 'double tap buys one card'); ok(await bankOf(a) === b0 - BLACK, 'exactly 100,000,000 paid');
  await sleep(200); ok(said && said.card === 3 && said.name === a.name, 'everyone hears about it'); ok((await a.s.call('comp.card', { tier: 1 })).error && await bankOf(a) === b0 - BLACK, 'no paying for a lower card afterwards');
  await sleep(500); srv.kill('SIGTERM'); await new Promise(r => srv.on('exit', r)); await start(); await back(a); const me = (await a.s.call('comp.me')).player; ok(me.bank === b0 - BLACK && (me.stats || {}).card === 3 || (await a.s.call('comp.me')).stats.card === 3, 'card and chips survive a restart');
  console.log(fails ? fails + ' FAILED' : 'all good'); srv.kill('SIGTERM'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); srv && srv.kill(); process.exit(1); });
