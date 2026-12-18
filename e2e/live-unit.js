// Unit test for server/live.js with an in-memory store and a fake socket.io.
process.env.GOAL_TARGET = '30'; process.env.HOT_MS = '200';
const live = require('../server/live.js');
let fails = 0; const ok = (c, m) => { console.log((c ? 'ok  ' : 'FAIL') + ' ' + m); if (!c) fails++; };
const P = {}, KV = {}, sent = [];
const store = {
  async get(id) { return P[id] ? JSON.parse(JSON.stringify(P[id])) : null; },
  async stat(id, patch) { Object.assign(P[id].stats, patch); },
  async add(id, d) { P[id].bank += d; return P[id].bank; },
  async kvGet(k) { return KV[k] || null; }, async kvSet(k, v) { KV[k] = JSON.parse(JSON.stringify(v)); }
};
const io = { to: room => ({ emit: (ev, d) => sent.push({ room, ev, d }), volatile: { emit: (ev, d) => sent.push({ room, ev, d }) } }), emit: (ev, d) => sent.push({ room: '*', ev, d }) };
const prizes = [];
const givePrize = async (pid, pr) => { prizes.push({ pid, pr }); };
const grantFree = async (pid, k, n) => { P[pid].stats[k] = (P[pid].stats[k] || 0) + n; };
for (const [id, name] of [['a', 'Ann'], ['b', 'Bo'], ['c', 'Cy']]) P[id] = { id, name, bank: 10000, createdAt: Date.now() - 400 * 86400e3, stats: {} };
const seatsOf = new Map([['T1', new Map([['u1', 'a'], ['u2', 'b']])]]);
const L = live({ io, store, givePrize, grantFree, seatsOf, ready: Promise.resolve() });
(async () => {
  await new Promise(r => setTimeout(r, 50));
  for (let i = 0; i < 6; i++) await L.onHands('a', 4, 4 * (i + 1));
  await L.onHands('c', 2, 2);
  ok(!sent.some(s => s.ev === 'live.goal' && s.d.hit), 'goal not hit at 26/30');
  await L.onHands('b', 6, 6);
  ok(sent.some(s => s.ev === 'live.goal' && s.d.hit), 'goal hit at 32/30');
  const got = prizes.filter(p => p.pr.spin && p.pr.box).map(p => p.pid).sort().join(',');
  ok(got === 'a,b', 'reward goes to players with 5+ hands (a,b, not c): ' + got);
  // milestones
  await L.onHands('a', 80, 104); await new Promise(r => setTimeout(r, 20));
  ok(sent.some(s => s.ev === 'live.milestone' && s.room === 'p:a' && /100 hands/.test(s.d.title)), '100-hand milestone for Ann');
  const before = sent.length; await L.onHands('a', 1, 105); await new Promise(r => setTimeout(r, 20));
  ok(!sent.slice(before).some(s => s.ev === 'live.milestone'), 'milestone fires only once');
  P.b.bank = 1200000; await L.milestone('b', {});
  ok(sent.some(s => s.ev === 'live.milestone' && s.room === 'p:b' && /Millionaire/.test(s.d.title)), 'millionaire milestone');
  ok(sent.some(s => s.ev === 'live.record' && s.d.first && /1,000,000/.test(s.d.label) && s.d.name === 'Bo'), 'server first: first to 1,000,000');
  // records
  L.record('slot', 'Ann', 500); L.record('slot', 'Bo', 2500); L.record('slot', 'Cy', 100);
  L.record('skyrun', 'Ann', 60000); L.record('skyrun', 'Bo', 50000); L.record('skyrun', 'Cy', 70000);
  const st = await new Promise(r => { const h = {}; L.attach({ on: (ev, f) => { h[ev] = f; } }); h['live.state']({}, r); });
  const rb = k => st.records.best.find(x => x.key === k);
  ok(rb('slot').name === 'Bo' && rb('slot').v === 2500, 'biggest slot win kept (Bo 2500)');
  ok(rb('skyrun').name === 'Bo' && rb('skyrun').v === 50000, 'fastest Sky Run keeps the smallest time');
  ok(st.goal && !st.goal.done && st.goal.stage === 3 && st.goal.target === 90, 'each goal hit starts a bigger one (32 then 112 hands: stage 3 of 90): ' + JSON.stringify(st.goal));
  L.onPokerResult('T1', { potTotal: 9000, winners: [{ seat: 0, amount: 9000, handName: 'Royal Flush' }] }, { seats: [{ id: 'u1' }, { id: 'u2' }] });
  await new Promise(r => setTimeout(r, 30));
  const st2 = await new Promise(r => { const h = {}; L.attach({ on: (ev, f) => { h[ev] = f; } }); h['live.state']({}, r); });
  ok(st2.records.best.find(x => x.key === 'pot').name === 'Ann', 'biggest pot recorded for Ann');
  ok(st2.records.firsts.find(x => x.key === 'royal').name === 'Ann', 'first Royal Flush: Ann');
  // head-to-head and recent players
  L.onPokerResult('T1', { potTotal: 300, winners: [{ seat: 1, amount: 300, handName: 'Pair' }] }, { seats: [{ id: 'u1' }, { id: 'u2' }] });
  await new Promise(r => setTimeout(r, 60));
  ok(JSON.stringify(P.a.stats.h2h.b.slice(0, 3)) === '[2,1,1]' && P.a.stats.h2h.b[4] === 'Bo', 'Ann vs Bo: 2 hands, 1 pot each: ' + JSON.stringify(P.a.stats.h2h.b));
  ok(JSON.stringify(P.b.stats.h2h.a.slice(0, 3)) === '[2,1,1]', 'Bo vs Ann mirrors it');
  const H = {}; const sock = { pid: 'a', on: (ev, f) => { H[ev] = f; } }; L.attach(sock);
  const rec = await new Promise(r => H['social.recent']({}, r));
  ok(rec.recent.length === 1 && rec.recent[0].name === 'Bo' && rec.recent[0].hands === 2, 'recently played with: Bo');
  store.byName = async n => Object.values(P).find(x => x.name === n) || null;
  const prof = await new Promise(r => H['social.profile']({ name: 'Bo' }, r));
  ok(prof.name === 'Bo' && prof.h2h && prof.h2h.hands === 2 && !prof.me, 'profile of Bo with head-to-head');
  P.a.stats.friends = ['b']; P.b.stats.friends = ['a'];
  const bl = await new Promise(r => H['social.block']({ id: 'b', on: true }, r));
  ok(bl.blocked.includes('b') && !P.a.stats.friends.includes('b') && !P.b.stats.friends.includes('a'), 'blocking also unfriends both ways');
  const rec2 = await new Promise(r => H['social.recent']({}, r)); ok(rec2.blocked.length === 1 && rec2.blocked[0].name === 'Bo', 'blocked list');
  await new Promise(r => H['social.block']({ id: 'b', on: false }, r)); ok(!P.a.stats.blocked.length, 'unblock');
  // welcome back + anniversary
  const today = Math.floor(Date.now() / 86400e3);
  P.c.stats.lastDaily = today - 20; const b0 = P.c.bank;
  await L.onDaily('c', await store.get('c'), P.c.stats, today);
  ok(P.c.bank === b0 + 1000 && P.c.stats.freeSpins === 1, 'welcome back: +1000 chips and a free spin');
  P.a.createdAt = Date.now() - 365 * 86400e3 * 1.0 - 0; const cd = new Date(today * 86400e3); P.a.createdAt = Date.UTC(cd.getUTCFullYear() - 1, cd.getUTCMonth(), cd.getUTCDate(), 12);
  await L.onDaily('a', await store.get('a'), P.a.stats, today);
  ok(P.a.stats.boxes === 1 && P.a.stats.anniv, 'anniversary: a Lucky Box');
  await L.onDaily('a', await store.get('a'), P.a.stats, today); ok(P.a.stats.boxes === 1, 'anniversary only once a year');
  // hot seat
  await new Promise(r => setTimeout(r, 450));
  const hot = sent.filter(s => s.ev === 'live.hot');
  ok(hot.some(s => s.room === 'lobby') && hot.some(s => s.d.you && (s.room === 'p:a' || s.room === 'p:b')), 'hot seat draws a seated player and tells everyone: ' + JSON.stringify(hot.slice(0, 2)));
  ok(prizes.some(p => p.pr.box === 1 && !p.pr.spin), 'hot seat winner gets a Lucky Box');
  ok(KV.hot && KV.hot.name, 'hot seat winner saved');
  console.log(fails ? fails + ' FAILED' : 'all ok'); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
