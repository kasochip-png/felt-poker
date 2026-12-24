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
const GOAL_TARGET = +process.env.GOAL_TARGET || 2500, GOAL_MIN = 5, GOAL_REL = 'grand-1';      // hands everyone plays together / hands you need to share the reward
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

module.exports = function live({ io, store, givePrize, grantFree, seatsOf, onlineP, ready: base }) {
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
    // GOAL_REL: a big release starts a fresh goal instead of finishing the old one
    if (!goal || goal.week !== w || goal.rel !== GOAL_REL) { goal = { week: w, n: 0, target: GOAL_TARGET, done: false, who: {}, rel: GOAL_REL }; dirty = true; }
    else if (goal.done) { goal.stage = (goal.stage || 1) + 1; goal.from = goal.n; goal.target = goal.n + GOAL_TARGET * goal.stage; goal.done = false; goal.who = {}; dirty = true; }   // a goal finished before stages existed
  }
  setInterval(() => { if (!dirty) return; dirty = false; store.kvSet('goal', goal).catch(e => console.error('goal save', e.message)); store.kvSet('records', records).catch(() => {}); }, 15000).unref();
  const goalPub = () => goal && { n: Math.min(goal.n, goal.target) - (goal.from || 0), target: goal.target - (goal.from || 0), stage: goal.stage || 1, done: goal.done, ends: WEEK0 + (goal.week + 1) * WEEK, players: Object.keys(goal.who).length };

  // ---------- community goal ----------
  async function onHands(pid, n, total) {
    await ready; rollWeek();
    goal.n += n; goal.who[pid] = (goal.who[pid] || 0) + n; dirty = true;
    milestone(pid, { hands: total });
    if (!goal.done && goal.n >= goal.target) {
      const lucky = Object.keys(goal.who).filter(id => goal.who[id] >= GOAL_MIN);
      io.to('lobby').emit('live.goal', Object.assign({ hit: true }, goalPub(), { n: goal.target - (goal.from || 0), done: true }));
      // the next goal starts right away (Kason, Dec 17: the goal was hit and then sat there done): each stage is bigger,
      // and you need to play GOAL_MIN hands toward the new stage to share its reward. Advance before paying (awaits) so
      // nothing in between sees a finished goal.
      goal.stage = (goal.stage || 1) + 1; goal.from = goal.n; goal.target = goal.n + GOAL_TARGET * goal.stage; goal.done = false; goal.who = {}; goal.last = Date.now(); dirty = true;
      for (const id of lucky) {
        await givePrize(id, { spin: 1, box: 1 }).catch(() => {});
        io.to('p:' + id).emit('comp.bank', { note: (process.env.FELT_DEMO ? 'Weekly goal reached! You get' : 'Community goal reached! You helped, so you get') + ' a free Grand Wheel spin and a Lucky Box.' });
      }
      io.to('lobby').emit('live.goal', goalPub());
    } else if (GOAL_TARGET < 500 || goal.n % 25 < n) io.to('lobby').volatile.emit('live.goal', goalPub());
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
    h2hHand(m, r, room).catch(e => console.error('h2h', e));
  }
  // head-to-head: for every pair of real players in a hand, count the hand and who won the pot
  async function h2hHand(m, r, room) {
    const ps = []; room.seats.forEach((s, i) => { if (!s || s.bot || s.sittingOut) return; const pid = m.get(s.id); if (pid && !ps.some(x => x.pid === pid)) ps.push({ pid, i }); });
    if (ps.length < 2) return;
    const won = new Set((r.winners || []).map(w => w.seat)), t = Date.now();
    for (const a of ps) {
      const p = await store.get(a.pid); if (!p) continue;
      const h = Object.assign({}, (p.stats || {}).h2h || {});
      for (const b of ps) { if (b === a) continue; const e = h[b.pid] || [0, 0, 0, 0, '']; e[0]++; if (won.has(a.i) && !won.has(b.i)) e[1]++; if (won.has(b.i) && !won.has(a.i)) e[2]++; e[3] = t; e[4] = (await nameOf(b.pid)) || e[4]; h[b.pid] = e; }
      const keep = Object.keys(h).sort((x, y) => h[y][3] - h[x][3]).slice(0, 40), out = {}; for (const k of keep) out[k] = h[k];
      await store.stat(a.pid, { h2h: out });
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

  // ---------- social: profile cards, recently played with, block list ----------
  async function profileOf(meId, p) {
    const st = p.stats || {}, me = meId ? await store.get(meId) : null, ms = (me && me.stats) || {}, h = (ms.h2h || {})[p.id];
    const held = records ? Object.keys(records.best).filter(k => records.best[k].name === p.name).map(k => REC[k].label).concat(Object.keys(records.firsts).filter(k => records.firsts[k].name === p.name).map(k => FIRSTS[k])) : [];
    return { id: p.id, name: p.name, look: st.look || null, joined: p.createdAt, hands: st.hands || 0, streak: st.streak || 0, online: !!(onlineP && onlineP.get(p.id)),
      best: { darts: st.dartsBest || 0, skyrun: st.pkBest || 0, slot: st.slotBest || 0, roulette: st.rlBest || 0 }, records: held,
      milestones: (st.ms || []).map(k => (MILES.find(x => x.k === k) || {}).title).filter(Boolean),
      me: meId === p.id, friend: (ms.friends || []).includes(p.id), sent: ((st.freq || []).includes(meId)), blocked: (ms.blocked || []).includes(p.id),
      h2h: h ? { hands: h[0], mine: h[1], theirs: h[2], at: h[3] } : null };
  }
  function attach(socket) {
    const fail = (cb, msg) => cb && cb({ error: msg });
    const wrap = fn => async (m, cb) => { try { await ready; await fn(m || {}, cb); } catch (e) { console.error('social', e); fail(cb, 'Server problem, try again.'); } };
    socket.on('social.profile', wrap(async (m, cb) => {
      const p = m.id ? await store.get(String(m.id)) : await store.byName(String(m.name || '').trim());
      if (!p) return fail(cb, 'No player by that name.');
      cb && cb(await profileOf(socket.pid, p));
    }));
    socket.on('social.recent', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const p = await store.get(socket.pid), st = (p && p.stats) || {}, h = st.h2h || {}, fr = st.friends || [];
      const list = Object.keys(h).sort((a, b) => h[b][3] - h[a][3]).slice(0, 15).map(id => ({ id, name: h[id][4], hands: h[id][0], mine: h[id][1], theirs: h[id][2], at: h[id][3], friend: fr.includes(id), online: !!(onlineP && onlineP.get(id)) }));
      const blocked = []; for (const id of (st.blocked || [])) { const b = await store.get(id); if (b) blocked.push({ id, name: b.name }); }
      cb && cb({ recent: list, blocked });
    }));
    socket.on('social.block', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const id = String(m.id || ''), p = await store.get(socket.pid), o = await store.get(id); if (!p || !o || o.id === p.id) return fail(cb, 'That player is gone.');
      const st = p.stats || {}; let bl = (st.blocked || []).filter(x => x !== id); const upd = {};
      if (m.on) { bl = bl.concat(id).slice(-200); upd.friends = (st.friends || []).filter(x => x !== id); upd.freq = (st.freq || []).filter(x => x !== id);
        const os = o.stats || {}; if ((os.friends || []).includes(p.id)) await store.stat(o.id, { friends: os.friends.filter(x => x !== p.id) }); }
      upd.blocked = bl; await store.stat(p.id, upd);
      cb && cb({ ok: true, blocked: bl, note: m.on ? o.name + ' is blocked. You won’t see their messages, requests or gifts.' : o.name + ' is unblocked.' });
    }));

    socket.on('live.state', async (m, cb) => {
      try { await ready; rollWeek(); cb && cb({ goal: goalPub(), records: { best: Object.keys(REC).map(k => Object.assign({ key: k, label: REC[k].label, low: !!REC[k].low }, records.best[k] || {})), firsts: Object.keys(FIRSTS).map(k => Object.assign({ key: k, label: FIRSTS[k] }, records.firsts[k] || {})) }, hot, hotEvery: HOT_MS, next: hotNext() }); }
      catch (e) { cb && cb({ error: 'Server problem, try again.' }); }
    });
  }
  const t0 = Date.now(); const hotNext = () => HOT_MS - ((Date.now() - t0) % HOT_MS);
  return { onHands, onPokerResult, record, milestone, onDaily, attach, hotSeat, forgetName: pid => names.delete(pid) };
};
module.exports.MILES = MILES;
