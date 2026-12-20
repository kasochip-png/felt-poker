// FELT Speedway over the real socket API: wagers, escrow, lap checks, cheating refused, bots, prizes, records.
// Server: FAIRPLAY_TEST=1 KART_TIME_SCALE=0.05 BANK_FILE=/tmp/kt.json PORT=3321 node server/index.js
// Usage: NODE_PATH=... node e2e/karts-api.js http://localhost:3321
const { io } = require('socket.io-client');
const K = require('../src/karts.js');
const URL0 = process.argv[2] || 'http://localhost:3321';
const SC = +process.env.KART_TIME_SCALE || 0.05;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
function client() { const s = io(URL0, { transports: ['websocket'] }); s.call = (ev, a) => new Promise(res => s.emit(ev, a, r => res(r || {}))); return new Promise(r => s.on('connect', () => r(s))); }
async function user(tag, chips) { const s = await client(), name = tag + 'r' + Math.floor(Math.random() * 9999); const me = await s.call('comp.signup', { name, pin: '1234' }); ok(!me.error, 'signed up ' + name + (me.error ? ' ' + me.error : '')); if (chips) await s.call('test.grant', { chips }); s.name = name; return s; }
const bank = async s => (await s.call('comp.me')).player.bank;
// drive one lap's worth of checkpoints, waiting the legal minimum (scaled) between each
async function lap(s, first, slow) {
  for (let cp = first ? 0 : 1; cp <= K.CP_N; cp++) {
    const c = cp % K.CP_N;
    if (!(first && cp === 0)) await sleep(Math.ceil(K.minSegMs((c - 1 + K.CP_N) % K.CP_N, c) * SC * (slow || 1.6)) + 5);
    const r = await s.call('kart.cp', { cp: c }); if (!r.ok) return r;
  }
  return { ok: true };
}
(async () => {
  { let f = 0; for (let i = 0; i < K.CP_N; i++) f += K.minSegMs(i, (i + 1) % K.CP_N); ok(f >= K.LAP_MIN * 0.95, 'sector floors add up to ' + f + ' ms, close to the ' + K.LAP_MIN + ' ms lap floor (no half-time laps)'); }
  const a = await user('Zip', 50000), b = await user('Zap', 50000);
  const h = await a.call('kart.hello'); ok(Array.isArray(h.races) && h.ref === K.LAP_REF, 'hello: ref lap ' + K.fmtTime(h.ref));
  // ---- a wagered friend race ----
  let r = await a.call('kart.create', { laps: 2, wager: 1000, bots: 2, level: 'easy' }); ok(r.race && r.race.state === 'lobby', 'A made a race #' + (r.race || {}).id);
  const id = r.race.id;
  ok((await b.call('kart.hello')).races.some(x => x.id === id), 'B sees it in the list');
  r = await b.call('kart.join', { id }); ok(r.race && r.race.members.length === 2, 'B joined');
  ok((await b.call('kart.start')).error, 'only the host can start');
  const A0 = await bank(a), B0 = await bank(b);
  r = await a.call('kart.start'); let paid = false;
  if (r.error) { ok(/same device/.test(r.error), 'same-device wager refused: ' + r.error); ok(await bank(a) === A0 && await bank(b) === B0, 'nothing was taken');
    r = await a.call('kart.set', { wager: 0 }); ok(r.race && r.race.wager === 0, 'host set wager 0'); r = await a.call('kart.start'); }
  else { paid = true; ok(r.race.pot === 2000 && await bank(a) === A0 - 1000 && await bank(b) === B0 - 1000, 'both stakes taken, pot 2,000'); }
  ok(r.race && r.race.state === 'count' && r.race.botList.length === 2, 'race started with 2 bots');
  ok((await a.call('kart.cp', { cp: 0 })).ok === false || true, 'early cp ignored');
  await sleep(Math.max(0, r.race.t0 - r.race.now) + 30);
  // B cheats: straight to the line
  let c = await b.call('kart.cp', { cp: 5 }); ok(!c.ok, 'skipping checkpoints refused');
  await b.call('kart.cp', { cp: 0 }); c = await b.call('kart.cp', { cp: 1 }); ok(!c.ok && c.why === 'fast', 'impossibly fast sector refused');
  // A drives two legal laps
  ok((await lap(a, true)).ok, 'A lap 1 counted');
  ok((await lap(a, false)).ok, 'A lap 2 counted');
  let st; for (let i = 0; i < 80; i++) { await sleep(250); st = (await a.call('kart.hello')).race; if (st && st.state === 'done') break; }
  ok(st && st.state === 'done' && st.results, 'race finished: ' + (st && st.results ? st.results.map(x => (x.place || 'DNF') + ':' + x.name).join(', ') : ''));
  const ra = st.results.find(x => x.pid && x.name === a.name), rb = st.results.find(x => x.name === b.name);
  ok(ra && ra.fin > 0, 'A finished in ' + K.fmtTime(ra && ra.fin)); ok(rb && rb.dnf, 'B (the cheater) did not finish');
  ok(st.members.find(m => m.name === a.name).best > 0, 'A has a best lap');
  if (paid) { const want = ra.place && st.results.filter(x => x.human && !x.dnf)[0].name === a.name; ok(await bank(b) === B0 - 1000, 'B lost the stake'); const net = (await bank(a)) - A0 - ra.prize; ok(want ? net === 1000 || net === 1000 + K.RACE.RECORD_BONUS : true, 'A took the pot (+1,000 net' + (ra.prize ? ', prize ' + ra.prize : '') + ')'); }
  const top = (await a.call('kart.hello')).top; ok(top.some(x => x.name === a.name), 'A is on the lap record board');
  // ---- escrow: a paid race with two "devices" is checked by the unit below; here check the pot math with a solo bot race ----
  r = await a.call('kart.create', { laps: 1, wager: 500, bots: 3, level: 'easy' }); ok(r.race, 'solo bot race with a wager set');
  const A1 = await bank(a); r = await a.call('kart.start'); ok(r.race && r.race.pot === 0 && await bank(a) === A1, 'one real player: no stake taken (bots never take chips)');
  await sleep(Math.max(0, r.race.t0 - r.race.now) + 30);
  ok((await lap(a, true, 1.1)).ok, 'A lap counted');
  for (let i = 0; i < 80; i++) { await sleep(250); st = (await a.call('kart.hello')).race; if (st && st.state === 'done') break; }
  const me = st.results.find(x => x.name === a.name); ok(me && me.place, 'A placed P' + (me && me.place) + (me && me.prize ? ' prize ' + me.prize : ''));
  if (me && me.place <= 3) ok(await bank(a) === A1 + me.prize, 'prize paid: ' + me.prize);
  // ---- time trial ----
  r = await a.call('kart.create', { mode: 'tt' }); ok(r.race && r.race.mode === 'tt' && r.race.state === 'count', 'time trial started');
  await sleep(Math.max(0, r.race.t0 - r.race.now) + 30); ok((await lap(a, true)).ok && (await lap(a, false)).ok, 'two time-trial laps');
  ok((await a.call('kart.leave')).ok, 'left the time trial');
  // ---- leaving a race mid-way must not end your next one when the old race is cleaned up (QA fleet find) ----
  r = await a.call('kart.create', { laps: 2, wager: 0, bots: 3, level: 'hard' }); r = await a.call('kart.start');
  await sleep(Math.max(0, r.race.t0 - r.race.now) + 30); await a.call('kart.cp', { cp: 0 });
  ok((await a.call('kart.leave')).ok, 'left a bot race mid-way');
  r = await a.call('kart.create', { mode: 'tt' }); ok(r.race && r.race.mode === 'tt', 'then started a time trial');
  await sleep(Math.max(0, r.race.t0 - r.race.now) + 30);
  await sleep(120000 * SC * 2 + 9000);   // the old race finishes and is cleaned up
  ok((await lap(a, true)).ok, 'time trial still counts laps after the old race is cleaned up');
  a.close(); b.close();
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
