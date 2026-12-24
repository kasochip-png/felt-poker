// The real multiplayer game with a crowd: one real 3D browser, eight players on sockets who walk, wave, talk, hand over chips and share a
// poker table with you, then the server restarts and everybody's chips and sign-in must still be there. Usage: node e2e/full-house.js [port] [outdir]
const { spawn } = require('child_process'), fs = require('fs'), path = require('path'), { chromium } = require('playwright'), { io } = require('socket.io-client');
const PORT = +(process.argv[2] || 3433), OUT = process.argv[3] || '/tmp/full', URL0 = 'http://localhost:' + PORT, ROOT = path.join(__dirname, '..'), BANK = path.join(OUT, 'bank.json'); fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms)); let fails = 0; const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) fails++; };
let srv, log = '';
function start() {
  srv = spawn(process.execPath, ['server/index.js'], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(PORT), FAIRPLAY_TEST: '1', BANK_FILE: BANK, NOTICE: 'off', DATABASE_URL: '' }) });
  for (const s of [srv.stdout, srv.stderr]) s.on('data', d => { log += d; });
  return new Promise(res => { const t = setInterval(async () => { try { if ((await fetch(URL0 + '/healthz')).ok) { clearInterval(t); res(); } } catch (e) {} }, 300); });
}
const conn = () => new Promise(r => { const s = io(URL0, { transports: ['websocket'], reconnection: false, extraHeaders: { 'x-forwarded-for': '10.1.' + Math.floor(Math.random() * 250) + '.' + Math.floor(Math.random() * 250) } }); s.call = (e, a) => new Promise(res => { const t = setTimeout(() => res({ error: 'no answer' }), 8000); s.emit(e, a, x => { clearTimeout(t); res(x || {}); }); }); s.on('connect', () => r(s)); });
async function guest(k) {
  const a = { got: {}, uid: 'fh' + k + Math.random().toString(36).slice(2, 9), name: 'Guest' + 'ABCDEFGHIJ'[k] + Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 5), x: 0, z: 0 }; a.s = await conn(); await a.s.call('hello', { id: a.uid, name: a.name });
  const r = await a.s.call('comp.signup', { name: a.name, pin: '1357', dev: 'devfull' + k + a.uid }); a.token = r.token; a.err = r.error; await a.s.call('test.grant', { chips: 50000 + k }); a.id = ((await a.s.call('comp.me')).player || {}).id; a.s.onAny((e, d) => { a.got[e] = d; }); return a;
}
(async () => {
  try { fs.unlinkSync(BANK); } catch (e) {} await start(); const errs = [];
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 480, height: 300 } })).newPage(); p.on('pageerror', e => errs.push(e.message)); await p.addInitScript(() => Object.defineProperty(navigator, 'webdriver', { get: () => false }));
  const open = async () => { await p.goto(URL0 + '/', { waitUntil: 'commit' }); await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 150000 }); };
  await open(); const me = 'Host' + Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 6);
  ok(await p.evaluate(n => __felt.call('comp.signup', { name: n, pin: '2468', dev: 'devfullhost00001' }).then(r => { __felt.got(r); return !!r.token; }), me), 'you sign up'); await p.evaluate(() => __felt.call('test.grant', { chips: 80000 }));
  const G = []; for (let k = 0; k < 8; k++) G.push(await guest(k)); ok(G.every(g => g.token && g.id), 'eight more players sign up' + (G.find(g => g.err) || { err: '' }).err);
  const at = await p.evaluate(() => { const q = FELT_CASINO.pos; return { x: q.x, z: q.z }; }); let step = 0;
  const walk = setInterval(() => { step++; G.forEach((g, k) => { const a = step * 0.03 + k * 0.785; g.x = at.x + Math.sin(a) * 5; g.z = at.z - 7 + Math.cos(a) * 3; g.s.emit('lobby.pos', { x: g.x, z: g.z, y: 0, yaw: a + 1.57 }); }); }, 150);
  const names = () => p.evaluate(() => { let n = 0; FELT_CASINO._dbg.scene.traverse(o => { if (o.userData && o.userData.rig && o.parent === FELT_CASINO._dbg.scene) n++; }); return n; }); let seen = 0; for (let i = 0; i < 20 && seen < 9; i++) { await sleep(700); seen = await names(); } ok(seen >= 9, 'you see all eight walking (' + (seen - 1) + ')');
  await sleep(1500); await p.screenshot({ path: OUT + '/crowd.png' });
  await sleep(500); ok((G[0].s.emit('lobby.watch'), await sleep(500), (G[0].got['lobby.peers'] || []).some(q => q.name === me)), 'they see you');
  const meId = await p.evaluate(() => __felt.call('comp.me').then(r => r.player.id)), bank = () => p.evaluate(() => __felt.call('comp.me').then(r => r.player.bank)), b0 = await bank();
  ok(!(await G[1].s.call('lobby.act', { kind: 'wave', to: meId })).error, 'someone waves at you'); const gv = await G[2].s.call('lobby.act', { kind: 'give', to: meId, n: 500, amt: 500, amount: 500 }); console.log('     give:', JSON.stringify(gv).slice(0, 140)); await sleep(400);
  // a shared poker table: everyone asks for the same game and stakes
  const Q = { game: 'poker', stakes: 0, buyin: 1000 }, c0 = await G[0].s.call('comp.create', Object.assign({ listed: true }, Q)), code = c0.code; if (!code) console.log('     table:', JSON.stringify(c0).slice(0, 160)); const q2 = await G[1].s.call('comp.quick', Q), q3 = await G[2].s.call('comp.quick', Q);
  ok(code && q2.code === code && q3.code === code, 'three players land at one poker table (' + [code, q2.code, q3.code].join(', ') + ')');
  await p.evaluate(c => { location.hash = 'room-' + c; }, code).catch(() => {}); await sleep(6000); ok(await p.evaluate(c => !!(__felt.L && __felt.L.room && __felt.L.room.code === c), code), 'you open the same table in the browser'); await p.screenshot({ path: OUT + '/table.png' });
  clearInterval(walk); await p.evaluate(() => { location.hash = ''; }); await sleep(1500);
  // three of them are still at the table when the server goes down and comes back
  const before = []; for (const g of G) before.push((await g.s.call('comp.me')).player.total || (await g.s.call('comp.me')).player.bank); const mine = await bank();
  await new Promise(r => { srv.on('exit', r); srv.kill('SIGTERM'); }); await start(); const after = [];
  for (const g of G) { g.s = await conn(); await g.s.call('hello', { id: g.uid, name: g.name }); const r = await g.s.call('comp.auth', { token: g.token }); const m = r.error ? {} : (await g.s.call('comp.me')).player || {}; after.push(m.total || m.bank); }
  ok(after.every((x, i) => x >= before[i]), 'everyone still has their chips after a restart (' + after.map((x, i) => x - before[i]).join(' ') + ')');
  await open(); await sleep(3000); const back = await p.evaluate(() => __felt.call('comp.me').then(r => r.player && [r.player.name, r.player.bank])).catch(() => null); ok(back && back[0] === me && back[1] >= mine, 'your browser is still signed in with its chips (' + back + ')');
  const bad = await G[3].s.call('comp.login', { name: me, pin: '0000' }); ok(bad.error, 'a wrong PIN is refused'); const good = await G[3].s.call('comp.login', { name: me, pin: '2468' }); ok(!good.error, 'the right name and PIN sign in elsewhere' + (good.error ? ': ' + good.error : ''));
  ok(!errs.length, 'no page errors ' + errs.slice(0, 3).join(' | ')); ok(!/TypeError|ReferenceError|Unhandled/.test(log), 'no server errors'); console.log(fails ? fails + ' FAILED' : 'ALL GOOD'); await b.close(); srv.kill(); process.exit(fails ? 1 : 0);
})().catch(e => { console.log('STOPPED', e.message.slice(0, 400)); if (srv) srv.kill(); process.exit(1); });
