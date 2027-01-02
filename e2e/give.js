// Giving chips between players on the real server: the limits, the exact amounts on both sides, and two people giving at once.
// Usage: node e2e/give.js [port] [outdir]
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), { io } = require('socket.io-client');
const PORT = +(process.argv[2] || 3437), OUT = process.argv[3] || '/tmp/give', URL0 = 'http://localhost:' + PORT, ROOT = path.join(__dirname, '..'), BANK = path.join(OUT, 'bank.json'); fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let fails = 0, srv; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
async function start() {
  srv = spawn(process.execPath, ['server/index.js'], { cwd: ROOT, stdio: 'ignore', env: Object.assign({}, process.env, { PORT: String(PORT), FAIRPLAY_TEST: '1', BANK_FILE: BANK, NOTICE: 'off', DATABASE_URL: '' }) });
  for (;;) { try { if ((await fetch(URL0 + '/healthz')).ok) return; } catch (e) {} await sleep(300); }
}
const stop = () => new Promise(r => { srv.once('exit', r); srv.kill('SIGTERM'); });
async function conn(p) {
  const s = p.s = io(URL0, { transports: ['websocket'], reconnection: false, extraHeaders: { 'x-forwarded-for': p.ip } }); await new Promise(r => s.on('connect', r));
  p.call = (e, a) => new Promise(res => { const t = setTimeout(() => res({ error: 'no answer' }), 8000); s.emit(e, a, x => { clearTimeout(t); res(x || {}); }); });
  s.on('comp.bank', d => { p.note = d.note; }); await p.call('hello', { id: p.uid, name: p.name });
  if (p.token) await p.call('comp.auth', { token: p.token, dev: p.dev });
}
const bank = async p => (await p.call('comp.me')).player.bank;
const stand = (p, x) => p.s.emit('lobby.pos', { x, z: 20, y: 0, yaw: 0 });
(async () => {
  try { fs.unlinkSync(BANK); } catch (e) {} await start();
  const P = ['Ada', 'Ben', 'Cal'].map((n, k) => ({ name: n + Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 5), uid: 'gv' + k + Date.now(), dev: 'devgive0000' + k + Date.now(), ip: '10.7.' + k + '.9' }));
  for (const p of P) { await conn(p); p.token = (await p.call('comp.signup', { name: p.name, pin: '1357', dev: p.dev })).token; await p.call('test.grant', { chips: 400000 }); p.id = (await p.call('comp.me')).player.id; }
  const [A, B, C] = P, give = (a, b, n) => a.call('lobby.act', { kind: 'give', to: b.id, amount: n });
  const near = async () => { for (let i = 0; i < 3; i++) { stand(A, 0); stand(B, 1); stand(C, 2); await sleep(300); } };
  await near(); let r = await give(A, B, 500); ok(/day old/.test(r.error || ''), 'a brand-new account cannot give (' + r.error + ')');
  await sleep(1500); await stop();   // make the three accounts two days old with 100 hands played
  const J = JSON.parse(fs.readFileSync(BANK, 'utf8')); let n = 0;
  (function age(o) { if (!o || typeof o !== 'object') return; if (P.some(p => p.id === o.id) && 'bank' in o) { o.created_at = Date.now() - 2 * 864e5; o.stats = Object.assign({}, o.stats, { hands: 100 }); n++; } Object.values(o).forEach(age); })(J);
  fs.writeFileSync(BANK, JSON.stringify(J)); ok(n === 3, 'three older accounts ready (' + n + ')'); await start(); for (const p of P) await conn(p);
  await near(); const a0 = await bank(A), b0 = await bank(B), c0 = await bank(C);
  r = await give(A, B, 5000); await sleep(300); ok(r.ok && r.bank === a0 - 5000 && await bank(B) === b0 + 5000, 'five thousand moves from one to the other ' + JSON.stringify(r)); ok(/gave you 5,000/.test(B.note || ''), 'they are told: ' + B.note);
  for (const bad of [-500, 0, 5, 100001, 1e12, 'abc', null]) { await sleep(900); r = await give(A, B, bad); if (r.ok) ok(false, 'took a bad amount ' + bad); } ok(await bank(A) === a0 - 5000 && await bank(B) === b0 + 5000, 'bad amounts move nothing');
  await sleep(1000); await near(); const [x, y] = await Promise.all([give(A, B, 1000), give(B, A, 1000)]); ok(x.ok && y.ok && await bank(A) === a0 - 5000 && await bank(B) === b0 + 5000, 'two people giving each other chips at once both work');
  let took = 0; for (let i = 0; i < 4; i++) { await sleep(1000); await near(); r = await give(A, C, 100000); if (r.ok) took++; } ok(took >= 1 && took <= 2 && /a day/.test(r.error || ''), 'the daily limit holds after ' + took + ' big gifts (' + r.error + ')');
  await sleep(1000); await near(); stand(C, 40); await sleep(400); r = await give(B, C, 500); ok(/Walk up/.test(r.error || ''), 'too far away is refused');
  const sum = await bank(A) + await bank(B) + await bank(C); ok(sum === a0 + b0 + c0, 'no chips made or lost (' + sum + ')');
  await sleep(1500); await stop(); await start(); for (const p of P) await conn(p); ok(await bank(A) + await bank(B) + await bank(C) === sum, 'same after a restart');
  await stop(); console.log(fails ? fails + ' FAILED' : 'ALL GOOD'); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message); srv && srv.kill(); process.exit(1); });
