// FELT Speedway bot soak: a crowd of socket players race every mode at once, round after round.
// Friend races with wagers, bot races at every level, time trials, spectators, quitters and cheaters.
// Checks: nobody gets stuck in a race, every race finishes, and no chips appear or vanish
// (all bank changes add up to the prizes and record bonuses the server announced).
// Server: FAIRPLAY_TEST=1 KART_TIME_SCALE=0.05 BANK_FILE=/tmp/soak.json PORT=3323 node server/index.js
// Usage: NODE_PATH=... node e2e/kart-soak.js http://localhost:3323 [players=24] [rounds=6]
const { io } = require('socket.io-client');
const K = require('../src/karts.js');
const URL0 = process.argv[2] || 'http://localhost:3323', NP = +process.argv[3] || 24, ROUNDS = +process.argv[4] || 6;
const SC = +process.env.KART_TIME_SCALE || 0.05;
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = a => a[Math.floor(Math.random() * a.length)];
const stats = { races: 0, modes: {}, laps: 0, cheatsRefused: 0, quits: 0, dnf: 0, prizes: 0, potsMoved: 0, records: 0, recordChips: 0, watched: 0, errors: [] };
function client() { const s = io(URL0, { transports: ['websocket'], forceNew: true }); s.call = (ev, a) => new Promise(res => { const t = setTimeout(() => res({ error: 'timeout ' + ev }), 15000); s.emit(ev, a, r => { clearTimeout(t); res(r || {}); }); }); return new Promise(r => s.on('connect', () => r(s))); }
async function user(i) {
  const s = await client(), name = 'Soak' + String.fromCharCode(97 + (i % 26)) + 'r' + Math.floor(Math.random() * 99999);
  const me = await s.call('comp.signup', { name, pin: '1234' }); if (me.error) throw new Error('signup ' + me.error);
  await s.call('test.grant', { chips: 20000 }); s.name = name; s.pid = me.player && me.player.id;
  s.on('comp.bank', d => { if (d && /track record/i.test(d.note || '')) { stats.records++; stats.recordChips += K.RACE.RECORD_BONUS; } });
  return s;
}
const bank = async s => (await s.call('comp.me')).player.bank;
// drive laps checkpoint by checkpoint; pace > 1 is slower than the legal floor
async function drive(s, laps, pace, opts) {
  opts = opts || {};
  const total = laps * K.CP_N;
  for (let n = 0; n <= total; n++) {
    const c = n % K.CP_N;
    if (n > 0) await sleep(Math.ceil(K.minSegMs((c - 1 + K.CP_N) % K.CP_N, c) * SC * pace) + 4);
    if (opts.quitAt === n) { await s.call('kart.leave'); stats.quits++; return 'quit'; }
    if (opts.cheatAt === n) { const r = await s.call('kart.cp', { cp: (c + 4) % K.CP_N }); if (r.ok === false) stats.cheatsRefused++; else stats.errors.push(s.name + ': skip not refused'); }
    const r = await s.call('kart.cp', { cp: c });
    if (r.error) return 'gone';
    if (!r.ok) { if (r.why === 'fast') { stats.cheatsRefused++; } return 'refused'; }
    if (n > 0 && c === 0) stats.laps++;
    if (r.fin != null) return 'fin';
  }
  return 'fin';
}
async function waitDone(s, id, maxMs) {
  const until = Date.now() + maxMs;
  while (Date.now() < until) { const h = await s.call('kart.hello'); const r = h.race; if (!r || r.id !== id || r.state === 'done') return r; await sleep(250); }
  return 'stuck';
}
const seenRaces = new Map();
function tally(st) {
  if (!st || !st.results || seenRaces.has(st.id)) return; seenRaces.set(st.id, st);
  stats.races++; stats.modes[st.mode + (st.mode === 'race' ? (st.wager ? '-wager' : st.bots ? '-bots' : '') : '')] = (stats.modes[st.mode + (st.mode === 'race' ? (st.wager ? '-wager' : st.bots ? '-bots' : '') : '')] || 0) + 1;
  for (const x of st.results) { stats.prizes += x.prize || 0; stats.potsMoved += x.won || 0; if (x.human && x.dnf) stats.dnf++; }
}
(async () => {
  const P = []; for (let i = 0; i < NP; i++) P.push(await user(i));
  ok(P.length === NP, NP + ' soak players signed up');
  const B0 = await Promise.all(P.map(bank)), sum0 = B0.reduce((a, b) => a + b, 0);
  for (let round = 1; round <= ROUNDS; round++) {
    const order = P.slice().sort(() => Math.random() - 0.5), jobs = [];
    const pairs = order.slice(0, 8), tts = order.slice(8, 12), watchers = order.slice(12, 14), botRacers = order.slice(14);
    // friend races: 4 pairs, wagers, sometimes with bots
    for (let k = 0; k < pairs.length; k += 2) jobs.push((async () => {
      const a = pairs[k], b = pairs[k + 1], wager = rnd([0, 100, 250, 1000]), laps = rnd([1, 2]);
      const r = await a.call('kart.create', { laps, wager, bots: rnd([0, 2]), level: rnd(['easy', 'normal', 'hard']) }); if (!r.race) return stats.errors.push('create ' + JSON.stringify(r));
      const j = await b.call('kart.join', { id: r.race.id }); if (!j.race) return stats.errors.push('join ' + JSON.stringify(j));
      let s = await a.call('kart.start'); if (s.error && /same device/.test(s.error)) { await a.call('kart.set', { wager: 0 }); s = await a.call('kart.start'); }
      if (!s.race) return stats.errors.push('start ' + JSON.stringify(s));
      await sleep(Math.max(0, s.race.t0 - s.race.now) + 20);
      const opts = [{}, {}, { quitAt: 5 + Math.floor(Math.random() * 10) }, { cheatAt: 7 }];
      await Promise.all([drive(a, laps, 1.05 + Math.random() * 0.4, rnd(opts)), drive(b, laps, 1.05 + Math.random() * 0.4, rnd(opts))]);
      const d = await waitDone(a, s.race.id, 30000); if (d === 'stuck') stats.errors.push('race ' + s.race.id + ' never finished');
      else tally(d || (await a.call('kart.hello')).race);
      await a.call('kart.leave'); await b.call('kart.leave');
    })());
    // time trials: a few laps, one cheater in four
    for (const s of tts) jobs.push((async () => {
      const r = await s.call('kart.create', { mode: 'tt' }); if (!r.race) return stats.errors.push('tt ' + JSON.stringify(r));
      await sleep(Math.max(0, r.race.t0 - r.race.now) + 20);
      await drive(s, rnd([1, 2, 3]), 1.04 + Math.random() * 0.3, Math.random() < 0.25 ? { cheatAt: 9 } : {});
      await s.call('kart.leave');
    })());
    // bot races at every level, some quitters
    for (const s of botRacers) jobs.push((async () => {
      const laps = rnd([1, 2, 3]);
      const r = await s.call('kart.create', { laps, wager: rnd([0, 500]), bots: rnd([1, 3, 5, 7]), level: rnd(['easy', 'normal', 'hard']) }); if (!r.race) return stats.errors.push('bots create ' + JSON.stringify(r));
      const st = await s.call('kart.start'); if (!st.race) return stats.errors.push('bots start ' + JSON.stringify(st));
      await sleep(Math.max(0, st.race.t0 - st.race.now) + 20);
      await drive(s, laps, 1.03 + Math.random() * 0.5, Math.random() < 0.15 ? { quitAt: 10 } : {});
      const d = await waitDone(s, st.race.id, 40000); if (d === 'stuck') stats.errors.push('bot race ' + st.race.id + ' never finished'); else tally(d);
      await s.call('kart.leave');
    })());
    // spectators drop into whatever is live
    for (const s of watchers) jobs.push((async () => {
      await sleep(1500); const h = await s.call('kart.hello'); const live = h.live || [];
      if (live.length) { const w = await s.call('kart.spec', { id: rnd(live).id }); if (w.race) stats.watched++; else stats.errors.push('spec ' + JSON.stringify(w)); await sleep(2000); await s.call('kart.unspec'); }
    })());
    await Promise.all(jobs);
    // nobody is stuck: everyone can start a fresh time trial and leave it
    let stuck = 0; await Promise.all(P.map(async s => { const r = await s.call('kart.create', { mode: 'tt' }); if (!r.race) stuck++; await s.call('kart.leave'); }));
    ok(!stuck, 'round ' + round + ': ' + stats.races + ' races so far, nobody stuck' + (stuck ? ' (' + stuck + ' stuck)' : ''));
  }
  await sleep(1500);
  const B1 = await Promise.all(P.map(bank)), sum1 = B1.reduce((a, b) => a + b, 0);
  const want = stats.prizes + stats.recordChips;
  ok(sum1 - sum0 === want, 'chips add up: banks moved ' + (sum1 - sum0) + ', prizes ' + stats.prizes + ' + record bonuses ' + stats.recordChips);
  ok(!stats.errors.length, 'no errors' + (stats.errors.length ? ': ' + stats.errors.slice(0, 6).join(' | ') : ''));
  console.log('    ' + JSON.stringify(Object.assign({}, stats, { errors: stats.errors.length })));
  P.forEach(s => s.close());
  console.log(fails ? fails + ' FAILED' : 'all passed'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
