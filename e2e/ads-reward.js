// Chips for watching an ad (off unless AD_REWARD is set): tickets work once, not too early, a few a day. Usage: node e2e/ads-reward.js [port]
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const { io } = require('socket.io-client');
const PORT = +(process.argv[2] || 3428), URL0 = 'http://localhost:' + PORT, ROOT = path.join(__dirname, '..');
const BANK = '/tmp/felt-ads-bank.json';
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
let srv, log = '';
function start() {
  srv = spawn(process.execPath, ['server/index.js'], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(PORT), FAIRPLAY_TEST: '1', BANK_FILE: BANK, QUIET_LOUNGE: '1', NOTICE: 'off', DATABASE_URL: '', AD_REWARD: process.env.NOADS ? '' : '500', AD_DAILY: '3', AD_MIN_MS: '300', AUC_CALL_MS: '4000', AUC_GAP_MS: '1000', MARKETS_FAST: '' }) });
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
  process.env.NOADS = '1'; await start(); let a = await account('ad'); ok(!(await a.s.call('comp.me')).adPay && (await a.s.call('comp.adstart', {})).error, 'no ad company: no offer and no tickets'); await new Promise(r => { srv.on('exit', r); srv.kill('SIGKILL'); }); delete process.env.NOADS;
  await start(); a = await account('ae'); const b = await account('af'), b0 = await bankOf(a), run = async (w, tok) => { const t = await a.s.call('comp.adstart', {}); if (t.error) return t; await sleep(w); return Object.assign(await a.s.call('comp.adclaim', { token: tok || t.token }), { t: t.token }); };
  ok((await a.s.call('comp.me')).adPay === 500, 'the offer says what it pays'); ok((await run(0)).error, 'claimed too early: nothing'); ok((await run(400, 'made-up')).error, 'a made-up ticket: nothing'); ok(await bankOf(a) === b0, 'bank unchanged so far');
  const r = await run(400); ok(r.ok && await bankOf(a) === b0 + 500, 'a finished ad pays 500 once'); ok((await a.s.call('comp.adclaim', { token: r.t })).error && await bankOf(a) === b0 + 500, 'the same ticket again: nothing');
  const t = await a.s.call('comp.adstart', {}); await sleep(400); ok((await b.s.call('comp.adclaim', { token: t.token })).error, "someone else's ticket: nothing"); const two = await Promise.all([0, 1].map(() => a.s.call('comp.adclaim', { token: t.token }))); ok(two.filter(x => x.ok).length === 1, 'double tap pays once');
  await run(400); ok(await bankOf(a) === b0 + 1500 && (await run(400)).error && !(await a.s.call('comp.me')).adPay, 'three a day, then the offer goes away');
  srv.kill(); console.log(fails ? fails + ' FAILED' : 'all good'); process.exit(fails ? 1 : 0);
})();
