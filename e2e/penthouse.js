// The Penthouse on the real server: buying, furnishing, who may come up, parties, restart, then the same thing in a real browser with a friend visiting.
// Usage: node e2e/penthouse.js [port] [outdir] [server|browser]
const { spawn } = require('child_process'), fs = require('fs'), path = require('path');
const { io } = require('socket.io-client');
const PORT = +(process.argv[2] || 3429), OUT = process.argv[3] || '/tmp/pent', PART = process.argv[4] || 'all', URL0 = 'http://localhost:' + PORT, ROOT = path.join(__dirname, '..'), BANK = '/tmp/felt-pent-bank.json';
fs.mkdirSync(OUT, { recursive: true });
const sleep = ms => new Promise(r => setTimeout(r, ms));
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
let srv;
function start() {
  srv = spawn(process.execPath, ['server/index.js'], { cwd: ROOT, env: Object.assign({}, process.env, { PORT: String(PORT), FAIRPLAY_TEST: '1', BANK_FILE: BANK, QUIET_LOUNGE: '1', NOTICE: 'off', DATABASE_URL: '', PARTY_MS: '15000' }) });
  srv.stderr.on('data', d => { if (process.env.DBG) console.log(String(d)); }); srv.stdout.resume();
  return new Promise(res => { const t = setInterval(async () => { try { if ((await fetch(URL0 + '/healthz')).ok) { clearInterval(t); res(); } } catch (e) {} }, 300); });
}
const conn = () => new Promise(r => { const s = io(URL0, { transports: ['websocket'], reconnection: false }); s.call = (e, a) => new Promise(res => s.emit(e, a, x => res(x || {}))); s.on('connect', () => r(s)); });
async function account(tag, chips) {
  const s = await conn(), uid = 'rs' + tag + Math.random().toString(36).slice(2, 9), a = { s, uid, got: {} }; await s.call('hello', { id: uid, name: tag });
  a.name = 'Qarst' + tag + Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 5); a.token = (await s.call('comp.signup', { name: a.name, pin: '1357' })).token; if (chips) await s.call('test.grant', { chips });
  a.id = (await s.call('comp.me')).player.id; s.onAny((ev, d) => { a.got[ev] = d; }); return a;
}
const bankOf = async a => (await a.s.call('comp.me')).player.bank, pent = (a, m) => a.s.call('comp.pent', m || {});
const befriend = async (a, b) => { await a.s.call('comp.friend', { act: 'add', name: b.name }); await b.s.call('comp.friend', { act: 'add', name: a.name }); return (await pent(a)) && (await a.s.call('comp.friends')); };
async function server() {
  const a = await account('pa', 60e6), b = await account('pb', 1000), c = await account('pc', 1000), a0 = await bankOf(a);
  ok((await pent(b, { buy: 1 })).error && await bankOf(b) >= 1000, 'too few chips: refused'); ok((await pent(a, { item: 0 })).error, 'no furniture without a suite'); ok((await pent(a, { go: 'me' })).error, 'no riding up without a suite');
  const two = await Promise.all([pent(a, { buy: 1 }), pent(a, { buy: 1 })]); ok(two.filter(r => !r.error).length === 1 && await bankOf(a) === a0 - 10e6, 'double tap: one suite, 10,000,000 paid');
  const it = await Promise.all([pent(a, { item: 4 }), pent(a, { item: 4 })]); ok(it.filter(r => !r.error).length === 1 && await bankOf(a) === a0 - 17.5e6, 'double tap: one hot tub'); for (const k of [6, -1, 1.5, 'x', '__proto__', {}]) ok((await pent(a, { item: k })).error, 'no such furnishing: ' + JSON.stringify(k));
  ok((await pent(b, { go: a.id })).error, 'nobody walks into an empty suite'); ok((await pent(a, { party: 1 })).error && (await pent(a, { invite: 1 })).error, 'no party or invites from downstairs');
  const up = await pent(a, { go: 'me' }); ok(up.room === a.id && up.items.join() === '4', 'the owner rides up'); ok((await pent(b, { go: a.id })).error, 'a stranger is stopped at the door');
  console.log('    friends', JSON.stringify(await befriend(a, b)).slice(0, 160)); ok((await pent(b)).doors.some(d => d.id === a.id), 'a friend sees the open door'); ok(!(await pent(a, { invite: 1 })).error, 'invites go out'); await sleep(200); ok(b.got['felt.pentinv'] && !c.got['felt.pentinv'], 'only the friend is invited');
  const v = await pent(b, { go: a.id }); ok(v.room === a.id && v.name === a.name, 'the friend comes up'); await pent(a, { item: 0 }); await sleep(200); ok((b.got['felt.pentitem'] || {}).k === 0, 'the friend sees the fireplace arrive');
  a.s.emit('lobby.pos', { x: 70, z: 110, yaw: 0, room: a.id }); b.s.emit('lobby.pos', { x: 71, z: 111, yaw: 0, room: a.id }); c.s.emit('lobby.pos', { x: 72, z: 112, yaw: 0, room: a.id }); await sleep(1500);
  const L = Object.values(c.got).find(d => Array.isArray(d) && d[0] && 'yaw' in d[0] || d && Array.isArray(d.list)), l = L && (L.list || L); ok(l && l.find(p => p.name === a.name && p.room === a.id) && !(l.find(p => p.name === c.name) || {}).room, 'others are told who is upstairs, and nobody can claim to be');
  ok(!(await pent(a, { party: 1 })).error, 'the party starts'); await sleep(200); ok((c.got['felt.party'] || {}).id === a.id, 'everyone hears about it'); ok((await pent(a, { party: 1 })).error, 'no second party on top'); ok((await pent(c, { go: a.id })).room === a.id, 'a stranger may come to the party'); await sleep(15200); await pent(c, { leave: 1 }); ok((await pent(c, { go: a.id })).error, 'and not once it is over');
  const a1 = await bankOf(a); ok(a1 === a0 - 19e6, 'spent in all: 19,000,000'); await sleep(500); srv.kill('SIGTERM'); await new Promise(r => srv.on('exit', r)); await start(); a.s = await conn(); await a.s.call('hello', { id: a.uid, name: a.name }); await a.s.call('comp.auth', { token: a.token }); const s = await pent(a); ok(s.own && s.items.join() === '0,4' && await bankOf(a) === a1, 'suite and furniture survive a restart');
}
async function browser() {
  const { chromium } = require('playwright'), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await (await b.newContext({ viewport: { width: 1000, height: 600 } })).newPage(); p.on('pageerror', e => { console.log('PAGEERROR', e.message, (e.stack || '').split('\n')[1]); fails++; });
  await p.addInitScript(() => { try { localStorage.setItem('felt.cpbtns', '1'); } catch (e) {} }); await p.goto(URL0 + '/', { waitUntil: 'commit' }); await p.waitForFunction(() => window.__felt && window.FELT_CASINO && FELT_CASINO._dbg && FELT_CASINO._dbg.scene, null, { timeout: 90000 });
  const ev = (f, a) => p.evaluate(f, a), shot = n => p.screenshot({ path: OUT + '/' + n + '.jpg', type: 'jpeg', quality: 70 }), until = async (f, ms, a) => { const t = Date.now(); for (;;) { const r = await ev(f, a); if (r) return r; if (Date.now() - t > ms) return null; await sleep(200); } };
  await p.waitForSelector('#czLoad.gone', { state: 'attached', timeout: 90000 }); await sleep(1500); const nm = 'Qarstbr' + Math.random().toString(36).replace(/[^a-z]/g, '').slice(0, 5), box = p.locator('input:visible'); await box.nth(0).fill(nm); await box.nth(1).fill('1357'); await p.getByText('Create player').click(); ok(await until(() => __felt.cp.me && __felt.cp.me.player, 15000), 'browser: signed up through the form');
  await ev(() => __felt.call('test.grant', { chips: 80e6 })); const me = await ev(() => ({ n: __felt.cp.me.player.name, id: __felt.cp.me.player.id })); await sleep(1500); for (let i = 0; i < 3; i++) { await ev(() => { const e = document.querySelector('#cmodal [data-c="close"]'); if (e) e.click(); }); await sleep(500); } await ev(() => __felt.call('comp.me').then(r => { __felt.cp.me.player.bank = r.player.bank; }));
  const open = g => ev(g => { let u; FELT_CASINO._dbg.scene.traverse(o => { const d = o.userData; if (!u && d.game === g) u = d; }); if (u) __felt.pick(u); return !!u; }, g), press = k => ev(k => FELT_CASINO.chips.press(k), k);
  const btn = async k => { await sleep(500); return ev(k => { const e = document.querySelector('[data-ng="phdo"][data-k="' + k + '"]'); if (e) e.click(); return !!e; }, k); };
  await sleep(1500); await open('pent'); ok(await until(() => FELT_CASINO.chips.on && NG.pent.st, 12000), 'browser: at the lift'); await sleep(1500); ok(await btn('fill') && await btn('buy'), 'browser: BUY IT'); ok(await until(() => NG.pent.st.own, 6000), 'browser: it is mine'); await sleep(700); ok(await btn('me'), 'browser: RIDE UP'); ok(await until(() => FELT_CASINO.room && FELT_CASINO.room !== 'show', 15000), 'browser: upstairs in my own suite'); await sleep(2500); await shot('own-0');
  const f = await account('pf', 1000); await befriend(Object.assign({ s: { call: (e, a) => ev(([e, a]) => __felt.call(e, a).catch(x => ({ error: x.message })), [e, a || {}]) } }, { name: me.n, id: me.id }), f); ok((await pent(f, { go: me.id })).room === me.id, 'browser: a friend rides up'); let k = 0; const iv = setInterval(() => f.s.emit('lobby.pos', { x: 70 + Math.sin(k++ / 6), z: 113, yaw: 1, room: me.id }), 150);
  await open('decor'); ok(await until(() => FELT_CASINO.chips.on && NG.game === 'decor', 12000), 'browser: at the shelves'); await sleep(2500);
  for (const i of [5, 3, 4, 2, 0, 1]) { await ev(i => window.phPick(i), i); if (!await btn('fill') || !await btn('item')) ok(false, 'browser: buy ' + i); if (!await until(i => NG.pent.st.items.includes(i), 6000, i)) ok(false, 'browser: got ' + i); }
  await sleep(600); await shot('own-1'); ok(await ev(() => FELT_CASINO.pent6.items.length) === 6, 'browser: six furnishings stand in the suite'); ok(await btn('fillp') && await btn('party'), 'browser: PARTY TIME'); await sleep(900); ok(await ev(() => FELT_CASINO.pent6.party), 'browser: the party is on');
  await ev(() => { const e = document.querySelector('[data-c="close"]'); if (e) e.click(); }); await sleep(1500); await ev(() => { FELT_CASINO.teleport(66, 112); FELT_CASINO.yaw = -2.2; }); await sleep(1800); await shot('own-2'); ok(await ev(n => (FELT_CASINO.peersShown || (() => null))(n), f.name) !== false, 'browser: friend visible (see picture)');
  await ev(() => phUse('lift')); ok(await until(() => !FELT_CASINO.room, 9000), 'browser: back down'); clearInterval(iv); await sleep(1500); ok((await pent(f)).doors.length === 0, 'browser: the door shuts when the owner leaves'); const m = await ev(() => __felt.call('comp.me').then(r => [__felt.cp.me.player.bank, r.player.bank])); ok(m[0] === m[1], 'browser: chips match ' + m); await b.close();
}
(async () => { try { fs.unlinkSync(BANK); } catch (e) {} await start(); if (PART !== 'browser') await server(); if (PART !== 'server') await browser(); console.log(fails ? fails + ' FAILED' : 'all good'); srv.kill('SIGTERM'); process.exit(fails ? 1 : 0); })().catch(e => { console.error(e); srv && srv.kill(); process.exit(1); });
