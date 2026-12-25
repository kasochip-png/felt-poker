// FELT Speedway: go-kart races on the real bank. Track, kart and bot rules live in src/karts.js (shared with the browser).
// The browser drives; the server keeps the race clock, checks every checkpoint and lap time, decides the bots' finish
// times before the lights go green, pays out and keeps the lap records.
//
// Chips are never minted or lost by accident:
//  - a wagered race (two or more real players) takes every stake together when the lights start; if one take fails the
//    others are put back. Each escrowed chip is journaled in felt_kv 'kart.escrow', so a restart or deploy refunds it;
//  - the pot goes to the best-placed real player who finishes; if none of them finish, every stake comes back;
//  - bot-race prizes are small, capped per day, and need a full field of bots.
const crypto = require('crypto');
const K = require('../src/karts.js');
const RACE = K.RACE;
const DAY = 86400000;
const dayNo = t => Math.floor((t - 5 * 3600e3) / DAY);   // days roll over at midnight Central (standard time)
const fmt = n => Math.round(n || 0).toLocaleString('en-US');
const rnd = n => crypto.randomInt(n);
const rf = () => crypto.randomInt(1e9) / 1e9;

module.exports = function karts({ io, store, withP, sameDevice, addXP, onlineP, lookOf, jackpot, ready, firstTick }) {
  const SC = +process.env.KART_TIME_SCALE || 1;   // tests only: shrink every race time
  const log = (...a) => { if (!process.env.QUIET_KART) console.log('[kart]', ...a); };
  const races = new Map();     // id -> race
  const inRace = new Map();    // pid -> race id
  let nextId = 1 + rnd(900);
  let top = [];                // lap records: [{ pid, name, ms, at }] best per player, fastest first
  let ghost = null;            // the record lap as driven: { name, ms, pts: [x, z, h, ...] every 100 ms }
  const toPid = (pid, ev, d) => { if (pid) io.to('p:' + pid).emit(ev, d); };

  /* ---------------- escrow journal ---------------- */
  let journalT = null;
  function journalData() { const J = {}; for (const r of races.values()) { const e = []; for (const m of r.members) if (m.staked > 0) e.push([m.pid, m.staked]); if (e.length) J[r.id] = e; } return J; }
  function journal() { clearTimeout(journalT); journalT = setTimeout(() => store.kvSet('kart.escrow', journalData()).catch(e => console.error('kart journal', e)), 50); }
  async function journalNow() { clearTimeout(journalT); await store.kvSet('kart.escrow', journalData()); }
  const booted = (async () => {
    await ready;
    const J = (store.kvGet && await store.kvGet('kart.escrow')) || {};
    let n = 0, chips = 0;
    for (const id of Object.keys(J)) for (const [pid, amt] of J[id]) if (amt > 0 && await withP(pid, () => store.add(pid, amt)) != null) { n++; chips += amt; }
    if (store.kvSet) await store.kvSet('kart.escrow', {});
    const t = store.kvGet && await store.kvGet('kart.top'); if (Array.isArray(t)) top = t.slice(0, 10);
    const gh = store.kvGet && await store.kvGet('kart.ghost'); if (gh && Array.isArray(gh.pts)) ghost = gh;
    if (n) log('restart recovery: refunded ' + n + ' kart stakes (' + fmt(chips) + ' chips)');
  })().catch(e => console.error('kart boot', e));
  // a deploy: give every open stake back before the server stops
  let closing = false;
  (global.feltStop = global.feltStop || []).push(async () => {
    closing = true; const jobs = [];
    for (const r of races.values()) for (const m of r.members) if (m.staked > 0) { const amt = m.staked; m.staked = 0; jobs.push(withP(m.pid, () => store.add(m.pid, amt)).catch(() => {})); }
    await Promise.all(jobs); await journalNow().catch(() => {}); if (jobs.length) log('refunded ' + jobs.length + ' kart stakes before shutdown');
  });

  /* ---------------- public views ---------------- */
  const humans = r => r.members.length;
  function pub(r) {
    const now = Date.now();
    return { id: r.id, mode: r.mode, host: r.host, hostName: (r.members.find(m => m.pid === r.host) || {}).name || '', laps: r.laps, wager: r.wager, bots: r.nbots, level: r.level, priv: !!r.priv,
      state: r.state, t0: r.t0, now, pot: r.pot,
      members: r.members.map(m => ({ pid: m.pid, name: m.name, color: m.color, slot: m.slot, look: m.look, lap: m.lap, next: m.next, fin: m.fin, dnf: !!m.dnf, best: m.best || 0, staked: m.staked || 0, laps: m.lapTimes.slice(-60) })),
      botList: r.bots.map(b => ({ name: b.name, color: b.color, slot: b.slot, fac: b.fac, react: b.react, lane: b.lane, fin: r.state === 'done' || (r.t0 && now >= r.t0 + b.fin) ? b.fin : null })),
      results: r.results || null };
  }
  function liveView() { const out = []; for (const r of races.values()) if (r.mode === 'race' && !r.priv && (r.state === 'count' || r.state === 'run')) out.push({ id: r.id, hostName: (r.members.find(m => m.pid === r.host) || {}).name || '', n: humans(r), laps: r.laps, wager: r.wager, bots: r.bots.length, t0: r.t0 }); return out; }
  function listView() { const out = []; for (const r of races.values()) if (r.mode === 'race' && !r.priv && r.state === 'lobby') out.push({ id: r.id, hostName: (r.members.find(m => m.pid === r.host) || {}).name || '', n: humans(r), laps: r.laps, wager: r.wager, bots: r.nbots, level: r.level }); return out; }
  const send = r => { io.to('kr:' + r.id).emit('kart.state', pub(r)); };
  let listT = null;
  const sendList = () => { clearTimeout(listT); listT = setTimeout(() => io.to('speedway').emit('kart.list', { races: listView(), live: liveView() }), 120); };

  function clean(m) {
    const laps = RACE.LAPS.includes(+m.laps) ? +m.laps : RACE.LAPS_DEF;
    const wager = Math.max(0, Math.floor(+m.wager || 0)); const w = wager && wager < RACE.MIN_WAGER ? RACE.MIN_WAGER : Math.min(wager, 1e12);
    const level = RACE.LEVELS[m.level] ? m.level : 'normal';
    const bots = Math.max(0, Math.min(RACE.MAX_KARTS - 1, Math.floor(+m.bots || 0)));
    return { laps, wager: w, level, bots, priv: !!m.priv };
  }
  async function member(pid, color) {
    const p = await store.get(pid); if (!p) return null;
    return { pid, name: p.name, color, slot: 0, look: lookOf ? lookOf(pid) : null, staked: 0, next: 0, lap: 0, started: false, lastCp: 0, lastCpAt: 0, lapStart: 0, lapTimes: [], fin: null, dnf: false, strikes: 0, best: 0 };
  }
  function freeColor(r) { const used = new Set(r.members.map(m => m.color)); return RACE.COLORS.find(c => !used.has(c)) || RACE.COLORS[0]; }

  /* ---------------- start: take every stake together, place the bots ---------------- */
  async function start(r) {
    if (r.state !== 'lobby') return 'The race already started.';
    const hs = r.members, paid = r.wager > 0 && hs.length >= 2;
    if (paid) {
      // two accounts on the same browser can't race each other for chips
      for (let i = 0; i < hs.length; i++) for (let j = i + 1; j < hs.length; j++) {
        const sd = sameDevice ? await sameDevice(hs[i].pid, hs[j].pid) : null;
        if (sd && (sd.strong || (sd.fp && sd.ip))) return hs[i].name + ' and ' + hs[j].name + ' are on the same device. Race them for free (set the wager to 0).';
      }
      const taken = [];
      for (const m of hs) {
        const b = await withP(m.pid, () => store.add(m.pid, -r.wager));
        if (b == null) {   // put back what we took
          for (const t of taken) { const back = await withP(t.pid, () => store.add(t.pid, r.wager)); t.staked = 0; toPid(t.pid, 'comp.bank', { bank: back }); }
          journal(); return m.name + ' doesn’t have ' + fmt(r.wager) + ' chips in the bank.';
        }
        m.staked = r.wager; taken.push(m); toPid(m.pid, 'comp.bank', { bank: b });
      }
      r.pot = r.wager * hs.length; await journalNow();
    }
    // grid: real players first (in join order), then the bots
    hs.forEach((m, k) => { m.slot = k; });
    const nb = r.mode === 'tt' ? 0 : Math.min(r.nbots, RACE.MAX_KARTS - hs.length), L = RACE.LEVELS[r.level];
    const names = RACE.BOT_NAMES.slice(); r.bots = [];
    const used = new Set(hs.map(m => m.color));
    for (let i = 0; i < nb; i++) {
      const name = names.splice(rnd(names.length), 1)[0], color = RACE.COLORS.find(c => !used.has(c)) || RACE.COLORS[i % RACE.COLORS.length]; used.add(color);
      const fac = +(L.lo + (L.hi - L.lo) * rf()).toFixed(3), react = 120 + rnd(380), slot = hs.length + i, g = K.gridSlot(slot);
      const fin = Math.round(K.simDrive(fac, r.laps, g.s, react).t * SC);
      r.bots.push({ name, color, fac, react, slot, lane: +((rf() - 0.5) * 5).toFixed(2), fin });
    }
    r.state = 'count'; r.t0 = Date.now() + Math.round(RACE.COUNT_MS * SC); r.firstFin = 0;
    r.maxMs = r.mode === 'tt' ? 0 : Math.round(r.laps * K.LAP_REF * 3 + 90000);
    send(r); sendList();
    return null;
  }

  /* ---------------- laps and records ---------------- */
  async function lapDone(r, m, ms) {
    m.lapTimes.push(ms); const pb = !m.best || ms < m.best; if (pb) m.best = ms;
    const pid = m.pid;
    await withP(pid, async () => {
      const p = await store.get(pid); if (!p) return; const st = p.stats || {}, k = Object.assign({}, st.kart || {});
      let note = null;
      if (!k.best || ms < k.best) { k.best = ms; note = 'pb'; }
      k.laps = (k.laps || 0) + 1;
      const was = top[0] ? top[0].ms : Infinity;
      if (ms < was) {   // a new all-time lap record
        const day = dayNo(Date.now());
        if (k.recDay !== day) { k.recDay = day; const bank = await store.add(pid, RACE.RECORD_BONUS); toPid(pid, 'comp.bank', { bank, note: 'New track record! +' + fmt(RACE.RECORD_BONUS) + ' chips.' }); }
        note = 'record';
      }
      await store.stat(pid, { kart: k });
      if (note === 'pb' || note === 'record') {
        const i = top.findIndex(x => x.pid === pid);
        if (i < 0 || ms < top[i].ms) { if (i >= 0) top.splice(i, 1); top.push({ pid, name: p.name, ms, at: Date.now() }); top.sort((a, b) => a.ms - b.ms); top = top.slice(0, 10); store.kvSet && store.kvSet('kart.top', top).catch(() => {}); io.to('speedway').emit('kart.top', top); }
        if (addXP) addXP(pid, RACE.PB_XP, true);
      }
      if (note === 'record') {
        io.emit('kart.record', { name: p.name, ms });
        if (jackpot) try { jackpot(null, { name: p.name, game: 'speedway', what: 'new lap record ' + K.fmtTime(ms), win: RACE.RECORD_BONUS }); } catch (e) {}
      }
      io.to('kr:' + r.id).emit('kart.lap', { pid, ms, pb, rec: note === 'record' });
    });
  }

  /* ---------------- the finish: places, pot, prizes ---------------- */
  async function finish(r) {
    if (r.state === 'done' || r.settled) return; r.settled = true; r.state = 'done';
    const rows = [];
    for (const m of r.members) rows.push({ pid: m.pid, name: m.name, color: m.color, fin: m.fin, dnf: m.fin == null, best: m.best || 0, human: true });
    for (const b of r.bots) rows.push({ name: b.name, color: b.color, fin: b.fin, dnf: false, best: 0, human: false });
    rows.sort((a, b) => (a.dnf - b.dnf) || ((a.fin || 0) - (b.fin || 0)));
    rows.forEach((x, i) => { x.place = x.dnf ? null : i + 1; });
    // the pot
    const staked = r.members.filter(m => m.staked > 0);
    if (staked.length) {
      const win = rows.find(x => x.human && !x.dnf && staked.some(m => m.pid === x.pid));
      const pot = staked.reduce((a, m) => a + m.staked, 0);
      if (win) { const bank = await withP(win.pid, () => store.add(win.pid, pot)); win.won = pot; toPid(win.pid, 'comp.bank', { bank, note: 'You won the race pot: +' + fmt(pot) + ' chips!' }); if (pot >= 10000 && jackpot) try { jackpot(null, { name: win.name, game: 'speedway', what: 'won a ' + r.members.length + '-kart race', win: pot }); } catch (e) {} }
      else for (const m of staked) { const bank = await withP(m.pid, () => store.add(m.pid, m.staked)); toPid(m.pid, 'comp.bank', { bank, note: 'Nobody finished, so your ' + fmt(m.staked) + ' chip stake came back.' }); }
      for (const m of staked) m.staked = 0; await journalNow();
    }
    // bot-race prizes (house money, small and capped)
    const L = RACE.LEVELS[r.level];
    for (const x of rows) {
      if (!x.human) continue;
      await withP(x.pid, async () => {
        const p = await store.get(x.pid); if (!p) return; const st = p.stats || {}, k = Object.assign({}, st.kart || {}), day = dayNo(Date.now());
        if (!k.day || k.day.d !== day) k.day = { d: day, n: 0 };
        k.races = (k.races || 0) + 1; if (x.place === 1) k.wins = (k.wins || 0) + 1; if (x.place && x.place <= 3) k.pods = (k.pods || 0) + 1;
        const prize = !x.dnf && r.mode === 'race' && r.bots.length >= RACE.PRIZE_MIN_BOTS && x.place <= 3 ? L.prize[x.place - 1] : 0;
        if (prize && k.day.n < RACE.PRIZE_RACES_DAY) { k.day.n++; x.prize = prize; const bank = await store.add(x.pid, prize); toPid(x.pid, 'comp.bank', { bank, note: 'Speedway prize: +' + fmt(prize) + ' chips (P' + x.place + ').' }); }
        else if (prize) x.capped = true;
        await store.stat(x.pid, { kart: k });
        if (addXP) addXP(x.pid, x.dnf ? 5 : 20 + (x.place === 1 ? 20 : 0), true);
      });
      if (firstTick && !x.dnf) firstTick(x.pid, 'kart');
    }
    r.results = rows.map(x => ({ name: x.name, pid: x.pid || null, color: x.color, fin: x.fin, place: x.place, dnf: x.dnf, best: x.best, won: x.won || 0, prize: x.prize || 0, capped: !!x.capped, human: x.human }));
    r.doneAt = Date.now();
    send(r); sendList();
    log('race ' + r.id + ' done: ' + r.results.map(x => (x.place || 'DNF') + ' ' + x.name + ' ' + K.fmtTime(x.fin)).join(', '));
  }
  function drop(r, pid) {
    const i = r.members.findIndex(m => m.pid === pid); if (i < 0) return;
    r.members.splice(i, 1); if (inRace.get(pid) === r.id) inRace.delete(pid);
    if (r.host === pid && r.members.length) r.host = r.members[0].pid;
    if (!r.members.length) races.delete(r.id);
  }

  // race clock: green light, the winner's 30 seconds, the time limit
  setInterval(() => {
    const now = Date.now();
    for (const r of [...races.values()]) {
      if (r.state === 'lobby' && now - r.touched > RACE.LOBBY_MS) { for (const m of [...r.members]) { drop(r, m.pid); toPid(m.pid, 'kart.closed', { id: r.id, why: 'The race lobby timed out.' }); } races.delete(r.id); sendList(); continue; }
      if (r.state === 'count' && now >= r.t0) { r.state = 'run'; send(r); sendList(); }
      if (r.state === 'run') {
        if (r.mode === 'tt') { if (now - (r.touched || now) > 180000) { for (const m of [...r.members]) drop(r, m.pid); races.delete(r.id); } continue; }
        const botFirst = r.bots.length ? r.t0 + Math.min(...r.bots.map(b => b.fin)) : Infinity;
        const first = Math.min(r.firstFin || Infinity, botFirst);
        const humansDone = r.members.every(m => m.fin != null || m.dnf), botsDone = r.bots.every(b => now >= r.t0 + b.fin);
        if ((humansDone && (botsDone || r.members.some(m => m.fin != null) || !r.members.length)) || (first < Infinity && now >= first + RACE.AFTER_FIRST_MS * SC) || now >= r.t0 + r.maxMs) {
          // humans who are still on track and done with the race clock: DNF
          finish(r).catch(e => console.error('kart finish', e));
        }
      }
      if (r.state === 'done' && now - r.doneAt > 120000 * Math.min(1, SC * 2)) { for (const m of [...r.members]) if (inRace.get(m.pid) === r.id) inRace.delete(m.pid); races.delete(r.id); }
    }
  }, 250).unref();

  /* ---------------- sockets ---------------- */
  function attach(socket) {
    const fail = (cb, msg) => { if (typeof cb === 'function') cb({ error: msg }); };
    const wrap = fn => async (m, cb) => { try { await booted; await fn(m && typeof m === 'object' ? m : {}, typeof cb === 'function' ? cb : () => {}); } catch (e) { console.error('kart', e); fail(cb, 'Server problem, try again.'); } };
    const signed = fn => wrap(async (m, cb) => { if (!socket.pid) return cb({ error: 'Sign in first.' }); return fn(m, cb, socket.pid); });
    const mine = pid => { const id = inRace.get(pid), r = id && races.get(id); return r || null; };
    const join = r => { for (const room of socket.rooms) if (room.startsWith('kr:') && room !== 'kr:' + r.id) socket.leave(room); socket.join('kr:' + r.id); };

    socket.on('kart.hello', wrap(async (m, cb) => {
      socket.join('speedway');
      let me = null; if (socket.pid) { const p = await store.get(socket.pid), k = ((p && p.stats) || {}).kart || {}, day = dayNo(Date.now()); me = { best: k.best || 0, races: k.races || 0, wins: k.wins || 0, pods: k.pods || 0, prizeLeft: RACE.PRIZE_RACES_DAY - (k.day && k.day.d === day ? k.day.n : 0) }; }
      const r = socket.pid ? mine(socket.pid) : null; if (r) join(r);
      cb({ races: listView(), live: liveView(), top, me, race: r ? pub(r) : null, ref: K.LAP_REF, ghost });
    }));
    socket.on('kart.bye', wrap(async (m, cb) => { socket.leave('speedway'); cb({ ok: true }); }));

    socket.on('kart.create', signed(async (m, cb, pid) => {
      if (closing) return cb({ error: 'The server is restarting. Try again in a minute.' });
      const old = mine(pid); if (old && old.state !== 'done') return cb({ error: 'You’re already in a race.' }); if (old) drop(old, pid);
      const c = clean(m), tt = m.mode === 'tt';
      const r = { id: nextId++, mode: tt ? 'tt' : 'race', host: pid, laps: tt ? RACE.TT_LAPS : c.laps, wager: tt ? 0 : c.wager, nbots: tt ? 0 : c.bots, level: c.level, priv: tt || c.priv,
        state: 'lobby', t0: 0, members: [], bots: [], pot: 0, touched: Date.now(), results: null };
      const me = await member(pid, RACE.COLORS[0]); if (!me) return cb({ error: 'Sign in first.' });
      if (m.color && RACE.COLORS.includes(m.color)) me.color = m.color;
      r.members.push(me); races.set(r.id, r); inRace.set(pid, r.id); join(r);
      if (tt) { const e = await start(r); if (e) { drop(r, pid); return cb({ error: e }); } }
      else sendList();
      cb({ race: pub(r) }); if (!tt) send(r);
    }));
    socket.on('kart.join', signed(async (m, cb, pid) => {
      const r = races.get(+m.id); if (!r || r.mode !== 'race') return cb({ error: 'That race is gone.' });
      const old = mine(pid); if (old && old !== r && old.state !== 'done') return cb({ error: 'You’re already in another race.' }); if (old && old !== r) drop(old, pid);
      if (r.members.some(x => x.pid === pid)) { join(r); return cb({ race: pub(r) }); }
      if (r.state !== 'lobby') return cb({ error: 'That race already started. Watch, or wait for the next one.' });
      if (humans(r) >= RACE.MAX_KARTS) return cb({ error: 'That grid is full (8 karts).' });
      if (r.wager > 0) { const p = await store.get(pid); if (!p || p.bank < r.wager) return cb({ error: 'This race costs ' + fmt(r.wager) + ' chips to enter. You don’t have enough in the bank.' }); }
      const me = await member(pid, freeColor(r)); if (!me) return cb({ error: 'Sign in first.' });
      if (m.color && RACE.COLORS.includes(m.color) && !r.members.some(x => x.color === m.color)) me.color = m.color;
      r.members.push(me); inRace.set(pid, r.id); r.touched = Date.now(); join(r);
      send(r); sendList(); cb({ race: pub(r) });
    }));
    socket.on('kart.set', signed(async (m, cb, pid) => {
      const r = mine(pid); if (!r || r.host !== pid || r.state !== 'lobby' || r.mode !== 'race') return cb({ error: 'Only the host can change the race before it starts.' });
      const c = clean(Object.assign({ laps: r.laps, wager: r.wager, bots: r.nbots, level: r.level, priv: r.priv }, m));
      if (c.wager > 0) { const poor = []; for (const x of r.members) { const p = await store.get(x.pid); if (!p || p.bank < c.wager) poor.push(x.name); } if (poor.length) return cb({ error: poor.join(', ') + (poor.length > 1 ? ' don’t' : ' doesn’t') + ' have ' + fmt(c.wager) + ' chips.' }); }
      Object.assign(r, { laps: c.laps, wager: c.wager, nbots: c.bots, level: c.level, priv: c.priv, touched: Date.now() });
      send(r); sendList(); cb({ race: pub(r) });
    }));
    socket.on('kart.start', signed(async (m, cb, pid) => {
      const r = mine(pid); if (!r || r.host !== pid) return cb({ error: 'Only the host can start the race.' });
      if (closing) return cb({ error: 'The server is restarting. Try again in a minute.' });
      const e = await start(r); if (e) return cb({ error: e });
      cb({ race: pub(r) });
    }));
    socket.on('kart.leave', signed(async (m, cb, pid) => {
      const r = mine(pid); if (!r) return cb({ ok: true });
      const me = r.members.find(x => x.pid === pid);
      if ((r.state === 'count' || r.state === 'run') && r.mode === 'race' && me && me.fin == null) { me.dnf = true; send(r); inRace.delete(pid); socket.leave('kr:' + r.id); return cb({ ok: true, dnf: true }); }
      if (r.state === 'lobby' || r.mode === 'tt' || r.state === 'done') { drop(r, pid); socket.leave('kr:' + r.id); if (races.has(r.id)) send(r); sendList(); }
      else { inRace.delete(pid); socket.leave('kr:' + r.id); }
      cb({ ok: true });
    }));
    socket.on('kart.invite', signed(async (m, cb, pid) => {
      const r = mine(pid); if (!r || r.state !== 'lobby') return cb({ error: 'Make a race first.' });
      const p = await store.get(pid), fr = ((p && p.stats) || {}).friends || [], to = String(m.pid || '');
      if (!fr.includes(to)) return cb({ error: 'You can only invite friends.' });
      if (!((onlineP && onlineP.get(to)) > 0)) return cb({ error: 'They’re offline.' });
      toPid(to, 'kart.invited', { id: r.id, from: p.name, laps: r.laps, wager: r.wager });
      cb({ ok: true });
    }));
    // a checkpoint: must be the next one, not too soon after the last, and only after the green light
    socket.on('kart.cp', signed(async (m, cb, pid) => {
      const r = mine(pid), now = Date.now(); if (!r || (r.state !== 'run' && r.state !== 'count')) return cb({ error: 'No race.' });
      const me = r.members.find(x => x.pid === pid); if (!me || me.fin != null || me.dnf) return cb({ ok: false });
      const cp = +m.cp | 0; if (now < r.t0 - 150) return cb({ ok: false, why: 'jump' });
      if (cp !== me.next) return cb({ ok: false, next: me.next });
      if (me.started) {
        const min = K.minSegMs(me.lastCp, cp) * SC;
        if (now - me.lastCpAt < min) { me.strikes++; if (me.strikes >= 3 && r.mode === 'race') { me.dnf = true; send(r); } return cb({ ok: false, why: 'fast', next: me.next }); }
      }
      r.touched = now; me.lastCp = cp; me.lastCpAt = now; me.next = (cp + 1) % K.CP_N;
      if (cp === 0) {
        if (!me.started) { me.started = true; me.lapStart = now; }
        else {
          const ms = now - me.lapStart; me.lapStart = now; me.lap++;
          if (ms >= K.LAP_MIN * SC) await lapDone(r, me, ms);
          else { me.lapTimes.push(-ms); if (r.mode === 'race') { me.dnf = true; send(r); return cb({ ok: false, why: 'fast' }); } }
          if (r.mode === 'race' && me.lap >= r.laps) { me.fin = now - r.t0; if (!r.firstFin) r.firstFin = now; }
          if (r.mode === 'tt' && me.lap >= r.laps) { me.lap = 0; }
          send(r);
        }
      }
      cb({ ok: true, next: me.next, lap: me.lap, fin: me.fin });
    }));
    // where my kart is: relayed to everyone in the race (and spectators in the race room), at most ~20 a second
    let lastPos = 0;
    socket.on('kart.pos', m => {
      if (!socket.pid || !m) return; const now = Date.now(); if (now - lastPos < 45) return; lastPos = now;
      const r = mine(socket.pid); if (!r || r.state === 'lobby') return;
      const n = v => Number.isFinite(+v) ? Math.round(+v * 100) / 100 : 0;
      socket.to('kr:' + r.id).volatile.emit('kart.pos', { pid: socket.pid, x: n(m.x), z: n(m.z), h: n(m.h), v: n(m.v), st: n(m.st), dr: m.dr ? 1 : 0, sl: n(m.sl), t: now });
    });
    socket.on('kart.spec', wrap(async (m, cb) => { const r = races.get(+m.id); if (!r || r.priv) return cb({ error: 'That race is gone.' }); join(r); cb({ race: pub(r) }); }));
    socket.on('kart.unspec', wrap(async (m, cb) => { const r = socket.pid ? mine(socket.pid) : null; for (const room of [...socket.rooms]) if (room.startsWith('kr:') && (!r || room !== 'kr:' + r.id)) socket.leave(room); cb({ ok: true }); }));
    // the record holder's browser uploads the lap as driven, so everyone can chase its ghost in time trial
    socket.on('kart.ghost', signed(async (m, cb, pid) => {
      const rec = top[0], ms = +m.ms, pts = Array.isArray(m.pts) ? m.pts : null;
      if (!rec || rec.pid !== pid || !(Math.abs(rec.ms - ms) <= 600) || !pts) return cb({ ok: false });
      const n = pts.length / 3; if (n !== Math.floor(n) || n < ms / 100 * 0.6 || n > ms / 100 * 1.4 + 5 || n > 2000) return cb({ ok: false });
      for (let i = 0; i < pts.length; i++) if (!Number.isFinite(+pts[i])) return cb({ ok: false });
      for (let i = 0; i < n; i += 5) if (K.nearest(+pts[i * 3], +pts[i * 3 + 1]).d > K.W / 2 + K.RUNOFF + 2) return cb({ ok: false });
      ghost = { name: rec.name, ms: rec.ms, pts: pts.map(v => Math.round(+v * 100) / 100) };
      if (store.kvSet) store.kvSet('kart.ghost', ghost).catch(() => {});
      io.to('speedway').emit('kart.ghost', ghost); cb({ ok: true });
    }));
    socket.on('disconnect', () => setTimeout(() => {
      const pid = socket.pid; if (!pid || (onlineP && (onlineP.get(pid) || 0) > 0)) return;
      const r = mine(pid); if (!r) return;
      if (r.state === 'lobby' || r.mode === 'tt') { drop(r, pid); if (races.has(r.id)) send(r); sendList(); }
    }, 0));
  }
  const debug = { races, inRace, top: () => top, finish, escrow: () => journalData() };
  return { attach, booted, debug, wagerOf: id => { const r = races.get(+id); return r ? r.wager : 0; }, wagerOfPid: pid => { const r = mine0(pid); return r && r.state === 'lobby' && r.members.length >= 2 ? r.wager : 0; }, where: pid => { const r = mine0(pid); return r ? { id: r.id, state: r.state } : null; } };
  function mine0(pid) { const id = inRace.get(pid); return id ? races.get(id) : null; }
};
