// Live ops: things that make the casino feel alive between updates.
// - Community goal: everyone's competitive hands this week add up; hit the target and everyone who played gets a free
//   Grand Wheel spin and a Lucky Box.
// - Hot Seat: every 30 minutes one real player sitting at a competitive table wins a Lucky Box (announced to everyone).
// - Hall of Records: the biggest pot, slot win, roulette win, best darts, fastest Sky Run, plus "server firsts"
//   (first Royal Flush, first to 1,000,000 chips).
// - Milestones: a big celebration at 100 / 1,000 / 5,000 hands and 100K / 1M / 10M chips.
// - Welcome back: players away 14+ days get 1,000 chips and a free wheel spin; account anniversaries get a Lucky Box.
// Small state lives in the store's key-value table so it survives restarts.
const WEEK = 7 * 86400e3, WEEK0 = Date.parse('2026-12-14T06:00:00Z');   // weeks start Monday midnight Central
const GOAL_TARGET = +process.env.GOAL_TARGET || 2500, GOAL_MIN = 5;      // hands everyone plays together / hands you need to share the reward
const HOT_MS = +process.env.HOT_MS || 30 * 60e3;
const MILES = [
  { k: 'h100', hands: 100, title: '100 hands!', sub: 'You’re a regular now.' },
  { k: 'h1000', hands: 1000, title: '1,000 hands!', sub: 'Seasoned pro. The dealers know your name.' },
  { k: 'h5000', hands: 5000, title: '5,000 hands!', sub: 'Legend of the felt.' },
  { k: 'b100k', bank: 100000, title: '100,000 chips!', sub: 'Six figures in the bank.' },
  { k: 'b1m', bank: 1000000, title: 'Millionaire!', sub: '1,000,000 chips in the bank.' },
  { k: 'b10m', bank: 10000000, title: '10 million chips!', sub: 'High roller status.' }
];
const REC = {   // what the Hall of Records keeps; low = smaller is better
  pot: { label: 'Biggest poker pot' }, slot: { label: 'Biggest slot win' }, roulette: { label: 'Biggest roulette win' },
  craps: { label: 'Biggest craps win' }, darts: { label: 'Best darts round' }, skyrun: { label: 'Fastest Sky Run', low: true },
  bank: { label: 'Richest bank ever' }
};
const FIRSTS = { royal: 'First Royal Flush', m1: 'First to 1,000,000 chips' };
const weekOf = t => Math.floor((t - WEEK0) / WEEK);

module.exports = function live({ io, store, givePrize, grantFree, seatsOf, ready: base }) {
  let goal = null, records = null, hot = null, dirty = false;
  const ready = (async () => {
    await base;
    try {
      goal = await store.kvGet('goal'); records = (await store.kvGet('records')) || { best: {}, firsts: {} }; hot = await store.kvGet('hot');
    } catch (e) { console.error('live load', e.message); records = { best: {}, firsts: {} }; }
    rollWeek();
  })();
  function rollWeek() {
    const w = weekOf(Date.now());
    if (!goal || goal.week !== w) { goal = { week: w, n: 0, target: GOAL_TARGET, done: false, who: {} }; dirty = true; }
  }
  setInterval(() => { if (!dirty) return; dirty = false; store.kvSet('goal', goal).catch(e => console.error('goal save', e.message)); store.kvSet('records', records).catch(() => {}); }, 15000).unref();
  const goalPub = () => goal && { n: Math.min(goal.n, goal.target), target: goal.target, done: goal.done, ends: WEEK0 + (goal.week + 1) * WEEK, players: Object.keys(goal.who).length };

  // ---------- community goal ----------
  async function onHands(pid, n, total) {
    await ready; rollWeek();
    goal.n += n; goal.who[pid] = (goal.who[pid] || 0) + n; dirty = true;
    milestone(pid, { hands: total });
    if (!goal.done && goal.n >= goal.target) {
      goal.done = true; dirty = true;
      const lucky = Object.keys(goal.who).filter(id => goal.who[id] >= GOAL_MIN);
      io.to('lobby').emit('live.goal', Object.assign({ hit: true }, goalPub()));
      for (const id of lucky) {
        await givePrize(id, { spin: 1, box: 1 }).catch(() => {});
        io.to('p:' + id).emit('comp.bank', { note: 'Community goal reached! You helped, so you get a free Grand Wheel spin and a Lucky Box.' });
      }
    } else if (goal.n % 25 < n) io.to('lobby').volatile.emit('live.goal', goalPub());
  }

  // ---------- Hall of Records ----------
  function record(key, name, v, extra) {
    if (!records || !REC[key] || !(v > 0) || !name) return;
    const cur = records.best[key], better = !cur || (REC[key].low ? v < cur.v : v > cur.v);
    if (!better) return;
    records.best[key] = Object.assign({ name, v, at: Date.now() }, extra || {}); dirty = true;
    if (cur && cur.name !== name) io.to('lobby').emit('live.record', { key, label: REC[key].label, name, v });
  }
  function first(key, name) {
    if (!records || !FIRSTS[key] || records.firsts[key] || !name) return;
    records.firsts[key] = { name, at: Date.now() }; dirty = true;
    io.emit('live.record', { key, label: FIRSTS[key], name, first: true });
  }
  // a finished poker hand: biggest pot, first Royal Flush
  function onPokerResult(code, r, room) {
    const m = seatsOf.get(code); if (!m || !r) return;
    for (const w of r.winners || []) {
      const s = room.seats[w.seat]; if (!s || s.bot) continue; const pid = m.get(s.id); if (!pid) continue;
      nameOf(pid).then(name => { record('pot', name, r.potTotal || w.amount); if (/Royal Flush/.test(w.handName || '')) first('royal', name); }).catch(() => {});
    }
  }
  const names = new Map();
  async function nameOf(pid) { if (names.has(pid)) return names.get(pid); const p = await store.get(pid); const n = p && p.name; if (n) names.set(pid, n); return n; }

  // ---------- milestones ----------
  async function milestone(pid, have) {
    const p = await store.get(pid); if (!p) return;
    const st = p.stats || {}, got = st.ms || [], hands = have.hands != null ? have.hands : st.hands || 0, bank = have.bank != null ? have.bank : p.bank;
    if (bank >= 1e6) first('m1', p.name);
    record('bank', p.name, bank);
    const fresh = MILES.filter(x => got.indexOf(x.k) < 0 && ((x.hands && hands >= x.hands) || (x.bank && bank >= x.bank)));
    if (!fresh.length) return;
    await store.stat(pid, { ms: got.concat(fresh.map(x => x.k)) });
    const top = fresh[fresh.length - 1];
    io.to('p:' + pid).emit('live.milestone', { title: top.title, sub: top.sub, k: top.k });
  }

  // ---------- welcome back + anniversary (called from the daily bonus) ----------
  async function onDaily(pid, p, st, today) {
    const notes = [];
    if (st.lastDaily && today - st.lastDaily >= 14) {
      await store.add(pid, 1000); await grantFree(pid, 'freeSpins', 1);
      notes.push('Welcome back! Here’s a care package: +1,000 chips and a free Grand Wheel spin.');
    }
    const c = new Date(p.createdAt || 0), n = new Date(today * 86400e3), yrs = n.getUTCFullYear() - c.getUTCFullYear();
    if (p.createdAt && yrs >= 1 && c.getUTCMonth() === n.getUTCMonth() && c.getUTCDate() === n.getUTCDate() && st.anniv !== n.getUTCFullYear()) {
      await store.stat(pid, { anniv: n.getUTCFullYear() }); await grantFree(pid, 'boxes', 1);
      notes.push('Happy FELT anniversary! ' + yrs + ' year' + (yrs > 1 ? 's' : '') + ' with us. A Lucky Box is waiting for you.');
    }
    for (const note of notes) io.to('p:' + pid).emit('comp.bank', { note });
  }

  // ---------- Hot Seat ----------
  async function hotSeat() {
    await ready;
    const seated = new Set(); for (const m of seatsOf.values()) for (const pid of m.values()) seated.add(pid);
    const list = [...seated]; if (!list.length) return;
    const pid = list[require('crypto').randomInt(list.length)], name = await nameOf(pid); if (!name) return;
    await givePrize(pid, { box: 1 });
    hot = { name, at: Date.now() }; store.kvSet('hot', hot).catch(() => {});
    io.to('lobby').emit('live.hot', { name, you: false });
    io.to('p:' + pid).emit('live.hot', { name, you: true });
  }
  setInterval(() => hotSeat().catch(e => console.error('hot seat', e)), HOT_MS).unref();

  function attach(socket) {
    socket.on('live.state', async (m, cb) => {
      try { await ready; rollWeek(); cb && cb({ goal: goalPub(), records: { best: Object.keys(REC).map(k => Object.assign({ key: k, label: REC[k].label, low: !!REC[k].low }, records.best[k] || {})), firsts: Object.keys(FIRSTS).map(k => Object.assign({ key: k, label: FIRSTS[k] }, records.firsts[k] || {})) }, hot, hotEvery: HOT_MS, next: hotNext() }); }
      catch (e) { cb && cb({ error: 'Server problem, try again.' }); }
    });
  }
  const t0 = Date.now(); const hotNext = () => HOT_MS - ((Date.now() - t0) % HOT_MS);
  return { onHands, onPokerResult, record, milestone, onDaily, attach, hotSeat };
};
module.exports.MILES = MILES;
