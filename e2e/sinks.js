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
  await a.s.call('test.grant', { chips: 300000 }); await b.s.call('test.grant', { chips: 300000 }); const a2 = await bankOf(a), b2 = await bankOf(b); let toldA = null; a.s.on('felt.statue', d => { toldA = d; });
  const h = await Promise.all([a.s.call('comp.statue', { i: 0, most: 100000 }), a.s.call('comp.statue', { i: 0, most: 100000 }), b.s.call('comp.statue', { i: 0, most: 100000 })]); ok(h.filter(x => !x.error).length === 1 && a2 + b2 - await bankOf(a) - await bankOf(b) === 100000, 'statue: three grabs at one plinth sell it once, 100,000 spent');
  const own = h[2].error ? a : b, oth = own === a ? b : a, sp = (await oth.s.call('comp.statue', {})).spots; ok(sp[0].price === 125000 && !sp[0].mine && sp[0].who.name === own.name && !sp[0].who.pid, 'statue: the next price is 125,000 and only the name shows');
  for (const bad of [{ i: 9, most: 1e9 }, { i: -1, most: 1e9 }, { i: 'length', most: 1e9 }, { i: 0, most: 'x' }, { i: 0, most: 100000 }]) ok((await oth.s.call('comp.statue', bad)).error, 'statue: refused ' + JSON.stringify(bad));
  const o1 = await bankOf(oth), w1 = await bankOf(own); ok(!(await oth.s.call('comp.statue', { i: 0, most: 125000 })).error && await bankOf(oth) === o1 - 125000 && await bankOf(own) === w1, 'statue: taking it over costs 125,000'); ok(toldA && toldA.over === own.name, 'statue: everyone hears about it');
  // Name a Table: two people tap at once, one gets it; bad asks cost nothing; it survives the restart below
  await a.s.call('test.grant', { chips: 300000 }); await b.s.call('test.grant', { chips: 300000 }); const n0 = await bankOf(a) + await bankOf(b), nr = await Promise.all([a.s.call('comp.sign', { n: 5, most: 50000 }), a.s.call('comp.sign', { n: 5, most: 50000 }), b.s.call('comp.sign', { n: 5, most: 50000 })]); ok(nr.filter(x => !x.error).length === 1 && n0 - await bankOf(a) - await bankOf(b) === 50000, 'sign: three taps, one name, 50,000 spent');
  const nOwn = nr[2].error ? a : b, nOth = nOwn === a ? b : a; for (const bad of [{ n: 12, most: 1e9 }, { n: 99, most: 1e9 }, { n: -1, most: 1e9 }, { n: '__proto__', most: 1e9 }, { n: 5, most: 'x' }, { n: 5, most: 50000 }]) ok((await nOth.s.call('comp.sign', bad)).error, 'sign: refused ' + JSON.stringify(bad)); ok(n0 - await bankOf(a) - await bankOf(b) === 50000, 'sign: refusals cost nothing');
  let nOver = null; nOwn.s.on('felt.sign', d => { nOver = d.over; }); ok(!(await nOth.s.call('comp.sign', { n: 5, most: 70000 })).error && n0 - await bankOf(a) - await bankOf(b) === 113000, 'sign: taken over for 63,000'); await sleep(200); ok(nOver === nOwn.name, 'sign: the old owner hears about it');
  // The Big Spin: one stake per round, no staying before a spin, and a round survives the restart below
  const v0 = await bankOf(a), ws = await Promise.all([a.s.call('g.show', { act: 'start', bet: 1000 }), a.s.call('g.show', { act: 'start', bet: 1000 })]); ok(ws.some(r => r.run) && await bankOf(a) === v0 - 1000, 'show: a double tap takes one stake'); await sleep(300); ok((await a.s.call('g.show', { act: 'stay' })).error, 'show: no staying before the first spin'); await sleep(300); let wr = await a.s.call('g.show', { act: 'spin' }), wl = wr.run; ok(wl && wl.rows[wl.me].v.length === 1, 'show: first spin ' + (wl && wl.rows[wl.me].v));
  for (const bad of [-5, 'x', 1e18, NaN]) ok((await b.s.call('g.show', { act: 'start', bet: bad })).error, 'show: refused a bet of ' + bad); ok((await b.s.call('g.show', { act: 'spin' })).error, 'show: no spin without a round');
  await sleep(500); srv.kill('SIGTERM'); await new Promise(r => srv.on('exit', r)); await start(); await back(a); if (!wr.end) { const pk = await a.s.call('g.show', { act: 'peek' }); ok(JSON.stringify(pk.run) === JSON.stringify(wl), 'show: the same round is waiting after a restart'); await sleep(300); wr = await a.s.call('g.show', { act: 'stay' }); } ok(wr.end && await bankOf(a) === v0 - 1000 + wr.end.back && wr.bank === await bankOf(a), 'show: settled once, ' + (wr.end && wr.end.back) + ' back'); await sleep(300); ok((await a.s.call('g.show', { act: 'stay' })).error, 'show: cannot be settled twice');
  { const t5 = (await a.s.call('comp.sign', {})).tables; ok(t5.length === 22 && t5.find(q => q.n === 5).name === nOth.name && !JSON.stringify(t5).includes('pid'), 'sign: still named after a restart, only the name shows'); } ok(((await a.s.call('comp.statue', {})).spots[0].who || {}).name === oth.name, 'statue: still standing after a restart');
  // the Sky Studio
  await back(b); await a.s.call('test.grant', { chips: 60000 }); await b.s.call('test.grant', { chips: 60000 }); let onAir = null; b.s.on('felt.screen', d => { onAir = d; }); for (const bad of [{ k: 0 }, { k: 4 }, { k: -1 }, { k: 'x' }]) ok((await a.s.call('comp.screen', bad)).error, 'studio: refused ' + JSON.stringify(bad));
  const w0 = await bankOf(a) + await bankOf(b), sr = await Promise.all([a.s.call('comp.screen', { k: 1 }), a.s.call('comp.screen', { k: 1 }), b.s.call('comp.screen', { k: 1 })]); await sleep(200); ok(sr.filter(x => !x.error).length === 1 && w0 - await bankOf(a) - await bankOf(b) === 50000 && onAir && onAir.k === 1, 'studio: three at once, one goes live, 50,000 spent'); ok((await b.s.call('comp.screen', {})).show && (await b.s.call('comp.screen', { k: 1 })).error, 'studio: nobody can cut in');
  // the Pet Shop
  await b.s.call('test.grant', { chips: 160000 }); const p0 = await bankOf(b); for (const bad of [{ walk: 1 }, { buy: 5 }, { buy: -1 }, { buy: 'x' }, { buy: 4 }, {}]) ok((await b.s.call('comp.pet', bad)).error, 'pets: refused ' + JSON.stringify(bad));
  const pt = await Promise.all([b.s.call('comp.pet', { buy: 1 }), b.s.call('comp.pet', { buy: 1 })]); ok(pt.filter(x => !x.error).length === 1 && await bankOf(b) === p0 - 75000, 'pets: double tap adopts one, 75,000 spent'); ok((await b.s.call('comp.pet', { walk: 0 })).pet === 0 && (await b.s.call('comp.pet', { walk: 1 })).pet === 1, 'pets: stay and walk');
  // the Showroom
  await a.s.call('test.grant', { chips: 1600000 }); const c0 = await bankOf(a); ok((await a.s.call('comp.car', { drive: 1 })).error, 'cars: cannot drive a car you do not own');
  for (const bad of [{ buy: 9 }, { buy: -1 }, { buy: 'length' }, { buy: 3 }, {}]) ok((await a.s.call('comp.car', bad)).error, 'cars: refused ' + JSON.stringify(bad));
  const tw = await Promise.all([a.s.call('comp.car', { buy: 1 }), a.s.call('comp.car', { buy: 1 })]); ok(tw.filter(x => !x.error).length === 1 && await bankOf(a) === c0 - 750000, 'cars: double tap buys one, 750,000 spent');
  ok((await a.s.call('comp.car', { test: 3 })).test === 3 && await bankOf(a) === c0 - 750000, 'cars: a test drive is free'); ok((await a.s.call('comp.car', { drive: 0 })).car === 0 && (await a.s.call('comp.car', { drive: 1 })).car === 1, 'cars: in and out'); ok((await a.s.call('comp.car', { drive: 3 })).error, 'cars: the test drive did not hand over the car');
  await sleep(500); srv.kill('SIGTERM'); await new Promise(r => srv.on('exit', r)); await start(); await back(a); const cm = await a.s.call('comp.me', {}); ok(JSON.stringify((cm.cars || (cm.me || {}).cars)) === '[1]' && await bankOf(a) === c0 - 750000, 'cars: yours after a restart');
  srv.kill('SIGTERM'); console.log(fails ? fails + ' FAILED' : 'all good'); setTimeout(() => process.exit(fails ? 1 : 0), 500);
})();
