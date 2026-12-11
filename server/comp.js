// Competitive mode: chips belong to a saved player profile and follow them from table to table.
// The server is the only one that can bring chips onto a competitive table (buy-in / top-up), and it
// pays chips back to the player's bank whenever their seat leaves the table (or the table closes).
// Every client write to a competitive table is checked so nobody can give themselves chips.
const FE = require('../src/engine.js');

const POKER_STAKES = [[5, 10], [10, 20], [25, 50], [50, 100], [100, 200], [250, 500], [1000, 2000]];
const BJ_STAKES = [10, 25, 50, 100, 250, 500, 2000];
const WHEEL = [100, 150, 200, 250, 300, 400, 500, 750, 1000, 2500];
const WHEEL_W = [14, 14, 14, 12, 12, 10, 9, 7, 5, 3];
const SPIN_COOLDOWN = 4 * 3600e3;
const BROKE = 200;
// Slots (chips only). Reels show card suits, BAR and 7. Returns about 93% of chips bet over time.
const SLOT_SYM = ['S', 'H', 'D', 'C', 'B', '7'], SLOT_W = [4, 4, 4, 4, 2, 1], SLOT_BETS = [10, 25, 50, 100, 250, 500];
function slotPay(a) {
  const n7 = a.filter(x => x === '7').length, nB = a.filter(x => x === 'B').length;
  if (n7 === 3) return [200, 'Triple 7s'];
  if (nB === 3) return [50, 'Triple BAR'];
  if (n7 === 2) return [12, 'Two 7s'];
  if (a[0] === a[1] && a[1] === a[2]) return [8, 'Three of a suit'];
  if (a.every(x => x === 'H' || x === 'D')) return [2, 'All red'];
  if (a.every(x => x === 'S' || x === 'C')) return [2, 'All black'];
  if (nB === 2) return [3, 'Two BARs'];
  if (n7 === 1) return [1, 'Lucky 7'];
  return [0, ''];
}
function slotReel() { const t = SLOT_W.reduce((a, b) => a + b, 0); let x = require('crypto').randomInt(t), i = 0; while (x >= SLOT_W[i]) { x -= SLOT_W[i]; i++; } return SLOT_SYM[i]; }
const DAILY = [100, 150, 200, 250, 300, 400, 500];   // day 1..7+ of a login streak
const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9 _.-]{1,15}$/;

const IB_STAKES = [5, 10, 25, 50, 100, 250];
function stakesOf(game, k) {
  if (game === 'inbetween') {
    const a = IB_STAKES[k] || IB_STAKES[0];
    return { ante: a, minBuy: a * 20, maxBuy: a * 100, botStack: a * 100, label: 'ante ' + a };
  }
  if (game === 'blackjack') {
    const mn = BJ_STAKES[k] || BJ_STAKES[0];
    return { minBet: mn, maxBet: mn * 50, minBuy: mn * 10, maxBuy: mn * 100, botStack: mn * 100, label: mn + ' min bet' };
  }
  const s = POKER_STAKES[k] || POKER_STAKES[0];
  return { smallBlind: s[0], bigBlind: s[1], minBuy: s[1] * 20, maxBuy: s[1] * 100, botStack: s[1] * 100, label: s[0] + '/' + s[1] };
}
const LOCKED = ['comp', 'ante', 'solo', 'smallBlind', 'bigBlind', 'minBet', 'maxBet', 'minBuy', 'maxBuy', 'stakes'];
const humansOf = r => { const m = new Map(); (r && r.seats || []).forEach((s, i) => { if (s && !s.bot) m.set(s.id, { i, s }); }); return m; };
const isComp = r => !!(r && r.settings && r.settings.comp);
// chips a seat owns right now, counting what it has in the middle of a hand
function owned(r, s) {
  let n = s.stack || 0;
  if (r.game === 'poker' && r.phase === 'hand' && s.inHand) n += s.contributed || 0;
  if (r.game === 'blackjack' && (r.phase === 'playing' || r.phase === 'dealer')) n += (s.hands || []).reduce((t, h) => t + (h.bet || 0), 0);
  return n;
}

module.exports = function comp({ io, docs, pushDoc, store, profiles }) {
  const seatsOf = new Map();   // code -> Map(uid -> playerId)  (who owns each competitive seat)
  const escT = new Map();      // code -> debounce timer for saving chips on the table
  const tries = new Map();     // name -> {n, t}  (PIN guessing limit)
  const joinedAt = new Map();  // code|uid -> hand/round number when the seat was bought
  // Refer a friend: both players get chips once the invited friend has really played (REF_HANDS hands on competitive tables).
  const REF_HANDS = 10, REF_BONUS = 1000, REF_WELCOME = 500, REF_MAX = 25;
  const handNo = r => (r && (r.game === 'poker' ? r.handNumber : r.round)) || 0;
  async function countHands(pid, n) {
    if (!(n > 0)) return;
    const p = await store.get(pid); if (!p) return;
    const st = p.stats || {}, hands = (st.hands || 0) + n;
    await store.stat(pid, { hands });
    if (!st.ref || st.refPaid || hands < REF_HANDS) return;
    await store.stat(pid, { refPaid: true });
    const ref = await store.get(st.ref);
    const b1 = await store.add(pid, REF_WELCOME);
    io.to('p:' + pid).emit('comp.bank', { bank: b1, note: 'Invite bonus: +' + REF_WELCOME + ' chips for playing ' + REF_HANDS + ' hands!' });
    if (ref) {
      const rs = ref.stats || {};
      if ((rs.refCount || 0) >= REF_MAX) return;
      await store.stat(ref.id, { refCount: (rs.refCount || 0) + 1, refEarned: (rs.refEarned || 0) + REF_BONUS });
      const b2 = await store.add(ref.id, REF_BONUS);
      io.to('p:' + ref.id).emit('comp.bank', { bank: b2, note: p.name + ' joined from your invite: +' + REF_BONUS + ' chips!' });
    }
  }
  const ready = (async () => {
    await store.init();
    // the server lost every table when it restarted: pay all chips that were on tables back to their owners
    const esc = await store.escrowAll();
    for (const e of esc) { await store.add(e.playerId, e.amount); await store.escrowDel(e.code, e.uid); }
    if (esc.length) console.log('comp: returned chips from', esc.length, 'seats after restart');
    console.log('comp: bank storage =', store.kind);
  })().catch(e => { console.error('comp init failed', e); });

  const roomPath = c => 'rooms/' + c;
  const own = code => { if (!seatsOf.has(code)) seatsOf.set(code, new Map()); return seatsOf.get(code); };

  async function credit(code, uid, amount, why, room) {
    const m = seatsOf.get(code), pid = m && m.get(uid);
    if (!pid) return;
    m.delete(uid);
    const j = joinedAt.get(code + '|' + uid); joinedAt.delete(code + '|' + uid);
    if (j != null && room) await countHands(pid, handNo(room) - j);
    if (amount > 0) await store.add(pid, amount);
    await store.escrowDel(code, uid);
    const p = await store.get(pid);
    if (p) { const st = p.stats || {}; await store.stat(pid, { out: (st.out || 0) + Math.max(0, amount), tables: (st.tables || 0) + 1 }); }
    io.to('p:' + pid).emit('comp.bank', { bank: p && p.bank, note: amount > 0 ? '+' + amount + ' chips back to your bank' + (why ? ' (' + why + ')' : '') : null });
  }
  function saveEscrowSoon(code) {
    clearTimeout(escT.get(code));
    escT.set(code, setTimeout(async () => {
      escT.delete(code);
      const d = docs.get(roomPath(code)), m = seatsOf.get(code); if (!d || !m) return;
      for (const [uid, x] of humansOf(d.data)) { const pid = m.get(uid); if (pid) await store.escrowSet(code, uid, pid, owned(d.data, x.s)); }
    }, 2500));
  }

  // Called for every client write to a room. Returns an error string to refuse it.
  function check(path, prev, next) {
    if (!/^rooms\/[A-Z0-9]+$/.test(path)) return null;
    if (!isComp(prev) && !isComp(next)) return null;
    if (!prev) return 'Competitive tables can only be opened from the Competitive menu.';
    if (!next) return null;
    if (!isComp(next)) return 'Can’t change a competitive table into a casual one.';
    for (const k of LOCKED) if (JSON.stringify(prev.settings[k]) !== JSON.stringify(next.settings[k])) return 'Competitive table stakes can’t be changed.';
    for (const b of next.seats) if (b && b.bot && (b.skill !== 'expert' || b.pro === 'arthur')) return 'Competitive tables only use Expert bots.';
    const A = humansOf(prev), B = humansOf(next);
    for (const [uid, x] of B) {
      const a = A.get(uid);
      if (!a) return 'Take a seat with a buy-in from your bank.';
      const gain = (x.s.stack || 0) - (a.s.stack || 0);
      if (gain > 0) {
        let cap;
        if (next.game === 'blackjack') cap = Math.ceil(2.5 * (a.s.hands || []).reduce((t, h) => t + (h.bet || 0), 0));
        else cap = prev.pot || 0;
        if (gain > cap) { console.log('comp gain', next.game, prev.phase, '->', next.phase, 'gain', gain, 'cap', cap, 'pot', prev.pot, JSON.stringify((a.s.hands||[]).map(h=>h.bet)), 'bjBet', a.s.bjBet); return 'That chip count doesn’t add up.'; }
      }
    }
    for (const [uid, a] of A) {
      if (B.has(uid)) continue;
      const ns = next.seats[a.i];
      if (ns && ns.bot && !(prev.seats[a.i] && prev.seats[a.i].bot)) return 'On competitive tables your seat can’t be handed to a bot.';
    }
    return null;
  }
  // After a write is stored: pay back anyone whose seat left, and keep the on-table record fresh.
  function after(path, prev, next) {
    if (!/^rooms\/[A-Z0-9]+$/.test(path) || !isComp(prev || next)) return;
    const code = path.slice(6), A = humansOf(prev), B = humansOf(next);
    for (const [uid, a] of A) if (!B.has(uid)) credit(code, uid, a.s.stack || 0, 'left ' + code, prev).catch(e => console.error(e));
    if (next) saveEscrowSoon(code);
  }
  // A whole table is going away (idle cleanup or delete): everyone gets their chips back.
  function closing(code, data) {
    if (!isComp(data)) return;
    for (const [uid, a] of humansOf(data)) credit(code, uid, owned(data, a.s), 'table ' + code + ' closed', data).catch(e => console.error(e));
    seatsOf.delete(code);
  }

  function serverWrite(code, data) {
    data.updatedAt = Date.now(); data.rev = (data.rev || 0) + 1;
    docs.set(roomPath(code), { data, at: Date.now() });
    pushDoc(roomPath(code));
  }
  function genCode() { const ch = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s; do { s = ''; for (let i = 0; i < 4; i++) s += ch[Math.floor(Math.random() * ch.length)]; } while (docs.has(roomPath(s))); return s; }

  // a bot seat a real player can take right now (not in the middle of a hand)
  function freeBotSeat(r) { for (let i = 0; i < r.seats.length; i++) { const s = r.seats[i]; if (s && s.bot && !FE.seatBusy(r, i)) return i; } return -1; }
  async function seatPlayer(code, uid, pid, amount, at) {
    const d = docs.get(roomPath(code)); if (!d) return { error: 'That table is gone.' };
    const r = JSON.parse(JSON.stringify(d.data));
    if (!isComp(r)) return { error: 'Not a competitive table.' };
    if (FE.findSeatOf(r, uid) >= 0) return { error: 'You already have a seat here.' };
    for (const [u, p] of own(code)) if (p === pid && u !== uid) return { error: 'You’re already sitting at this table on another device.' };
    amount = Math.round(+amount || 0);
    if (amount < r.settings.minBuy || amount > r.settings.maxBuy) return { error: 'Buy-in must be between ' + r.settings.minBuy + ' and ' + r.settings.maxBuy + '.' };
    let i = (at != null && at >= 0 && at < r.seats.length && (!r.seats[at] || (r.seats[at].bot && !FE.seatBusy(r, at)))) ? at : FE.firstEmpty(r);
    if (i < 0) i = freeBotSeat(r);
    if (i < 0) { if (!r.seats.some(s => s && s.bot)) return { error: 'The table is full.' }; return { error: 'All seats are mid-hand. Try again in a few seconds.' }; }
    const bank = await store.add(pid, -amount);
    if (bank == null) return { error: 'Not enough chips in your bank.' };
    const p = await store.get(pid);
    // re-read: the table may have moved on while we talked to the database
    const d2 = docs.get(roomPath(code)); if (!d2) { await store.add(pid, amount); return { error: 'That table is gone.' }; }
    const r2 = JSON.parse(JSON.stringify(d2.data));
    if (r2.seats[i] && !(r2.seats[i].bot && !FE.seatBusy(r2, i))) i = FE.firstEmpty(r2);
    if (i < 0) i = freeBotSeat(r2);
    if (i < 0) { await store.add(pid, amount); return { error: 'All seats are mid-hand. Try again in a few seconds.' }; }
    if (r2.seats[i] && r2.seats[i].bot) FE.logMsg(r2, r2.seats[i].botName + ' gets up to make room.');
    r2.seats[i] = FE.newSeat({ id: uid, stack: amount, now: Date.now() }); r2.seats[i].orig = amount;
    if (r2.game === 'poker' && r2.phase === 'hand') r2.seats[i].sittingOut = false;
    if (!r2.seats.some(s => s && !s.bot && s.id === r2.hostId)) r2.hostId = uid;
    FE.logMsg(r2, '⁣' + uid + '⁣ bought in for ' + FE.fmt(amount) + '.');
    own(code).set(uid, pid);
    // a hand already running doesn't count for you; start counting from the next one
    joinedAt.set(code + '|' + uid, handNo(r2) + ((r2.game === 'poker' ? r2.phase === 'hand' : r2.game === 'inbetween' ? r2.phase !== 'lobby' : r2.phase !== 'betting' && r2.phase !== 'lobby') ? 1 : 0));
    serverWrite(code, r2);
    await store.escrowSet(code, uid, pid, amount);
    const st = (p && p.stats) || {}; await store.stat(pid, { in: (st.in || 0) + amount });
    return { ok: true, seat: i, bank };
  }

  const dailyBusy = new Set();
  async function daily(pid) {
    if (dailyBusy.has(pid)) return; dailyBusy.add(pid);
    try {
      const p = await store.get(pid); if (!p) return;
      const st = p.stats || {}, today = Math.floor(Date.now() / 86400e3);
      if (st.lastDaily === today) return;
      const streak = st.lastDaily === today - 1 ? (st.streak || 0) + 1 : 1, bonus = DAILY[Math.min(streak, DAILY.length) - 1];
      await store.stat(pid, { lastDaily: today, streak });
      const bank = await store.add(pid, bonus);
      io.to('p:' + pid).emit('comp.bank', { bank, note: 'Daily bonus: +' + bonus + ' chips' + (streak > 1 ? ' (' + streak + '-day streak)' : '') + '. Come back tomorrow for more!' });
    } finally { dailyBusy.delete(pid); }
  }
  async function meOf(pid) {
    const p = await store.get(pid); if (!p) return null;
    const onTables = await store.onTables(pid);
    const broke = p.bank + onTables < BROKE;
    const st = p.stats || {};
    let invitedBy = null; if (st.ref && !st.refPaid) { const r = await store.get(st.ref); invitedBy = r && r.name; }
    const refer = { count: st.refCount || 0, earned: st.refEarned || 0, bonus: REF_BONUS, welcome: REF_WELCOME, hands: REF_HANDS, max: REF_MAX,
      invitedBy, myHands: Math.min(st.hands || 0, REF_HANDS) };
    const streak = st.streak || 0;
    return { player: p, onTables, nextSpin: broke ? 0 : Math.max(0, p.lastSpin + SPIN_COOLDOWN - Date.now()), broke, refer, streak };
  }

  function attach(socket, getUid) {
    const fail = (cb, msg) => cb && cb({ error: msg });
    const wrap = fn => async (m, cb) => { try { await ready; await fn(m || {}, cb); } catch (e) { console.error('comp', e); fail(cb, 'Server problem, try again.'); } };
    async function auth(tok) {
      const p = tok ? await store.byToken(tok) : null;
      if (p) { socket.pid = p.id; socket.join('p:' + p.id); daily(p.id).catch(e => console.error('daily', e)); }
      return p;
    }
    let lastSlot = 0;
    socket.on('comp.slot', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const t = Date.now(); if (t - lastSlot < 650) return fail(cb, 'Easy there, the reels are still spinning.'); lastSlot = t;
      const bet = SLOT_BETS.includes(+m.bet) ? +m.bet : SLOT_BETS[0];
      const b0 = await store.add(socket.pid, -bet); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
      const reels = [slotReel(), slotReel(), slotReel()], [x, name] = slotPay(reels), win = bet * x;
      const bank = win ? await store.add(socket.pid, win) : b0;
      const p = await store.get(socket.pid), st = (p && p.stats) || {};
      await store.stat(socket.pid, { slots: (st.slots || 0) + 1, slotBest: Math.max(st.slotBest || 0, win) });
      cb && cb({ reels, win, mult: x, name, bank });
    }));
    socket.on('comp.auth', wrap(async (m, cb) => { const p = await auth(m.token); if (!p) return fail(cb, 'signed_out'); cb && cb(await meOf(p.id)); }));
    socket.on('comp.signup', wrap(async (m, cb) => {
      const name = String(m.name || '').trim(), pin = String(m.pin || '');
      if (!NAME_RE.test(name)) return fail(cb, 'Pick a name with 2 to 16 letters or numbers.');
      if (!/^\d{4,6}$/.test(pin)) return fail(cb, 'Your PIN should be 4 to 6 digits.');
      const ref = m.ref && NAME_RE.test(String(m.ref)) ? await store.byName(String(m.ref)) : null;
      const r = await store.create(name, pin);
      if (r.error) return fail(cb, 'That name is taken. If it’s you, sign in instead.');
      if (ref && ref.id !== r.player.id) await store.stat(r.player.id, { ref: ref.id });
      await auth(r.token); cb && cb(Object.assign({ token: r.token }, await meOf(r.player.id)));
    }));
    socket.on('comp.login', wrap(async (m, cb) => {
      const name = String(m.name || '').trim(), pin = String(m.pin || ''), k = name.toLowerCase(), t = Date.now();
      const tr = tries.get(k) || { n: 0, t };
      if (t - tr.t > 15 * 60e3) { tr.n = 0; tr.t = t; }
      if (tr.n >= 6) return fail(cb, 'Too many wrong PINs. Try again in 15 minutes.');
      const r = await store.login(name, pin);
      if (r.error) { tr.n++; tries.set(k, tr); return fail(cb, 'Wrong name or PIN.'); }
      tries.delete(k);
      await auth(r.token); cb && cb(Object.assign({ token: r.token }, await meOf(r.player.id)));
    }));
    socket.on('comp.logout', wrap(async (m, cb) => { if (socket.pid) socket.leave('p:' + socket.pid); socket.pid = null; cb && cb({ ok: true }); }));
    socket.on('comp.me', wrap(async (m, cb) => { if (!socket.pid) return fail(cb, 'signed_out'); cb && cb(await meOf(socket.pid)); }));
    socket.on('comp.spin', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      let x = Math.random() * WHEEL_W.reduce((a, b) => a + b, 0), w = 0;
      while (x >= WHEEL_W[w]) { x -= WHEEL_W[w]; w++; }
      const bank = await store.spin(socket.pid, WHEEL[w], Date.now(), SPIN_COOLDOWN, BROKE);
      if (bank == null) return fail(cb, 'The wheel is still recharging.');
      cb && cb(Object.assign({ wedge: w, prize: WHEEL[w], wheel: WHEEL }, await meOf(socket.pid)));
    }));
    socket.on('comp.leaders', wrap(async (m, cb) => { cb && cb({ leaders: await store.leaderboard(25) }); }));
    socket.on('comp.create', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const uid = getUid(); if (!uid) return fail(cb, 'Not connected.');
      const game = m.game === 'blackjack' ? 'blackjack' : m.game === 'inbetween' ? 'inbetween' : 'poker';
      const k = Math.max(0, Math.min((game === 'poker' ? POKER_STAKES : game === 'inbetween' ? IB_STAKES : BJ_STAKES).length - 1, m.stakes | 0));
      const S = stakesOf(game, k), solo = !!m.solo;
      const settings = Object.assign({ comp: true, solo, stakes: k, startingStack: S.botStack, turnSeconds: 30, autoDeal: true,
        botLevel: 'pros', botRebuy: true, rebuys: false, listed: !solo && !!m.listed }, S);
      if (game === 'blackjack') settings.decks = 6;
      delete settings.botStack; delete settings.label;
      const code = genCode(), now = Date.now();
      const r = FE.freshRoom(game, code, uid, null, settings, now);
      r.seats[0] = null;
      const nb = game === 'poker' ? 3 : 2;   // a few Expert bots to start; real players take empty seats first, then a bot's seat
      for (let i = 1; i <= nb; i++) r.seats[i] = (game === 'poker' && FE.rotateBot(r, now)) || FE.makeBot(r, now);
      r.log.push('🏆 Competitive table (' + S.label + ').');
      docs.set(roomPath(code), { data: r, at: now });
      const res = await seatPlayer(code, uid, socket.pid, m.buyin, 0);
      if (res.error) { docs.delete(roomPath(code)); return fail(cb, res.error); }
      cb && cb({ ok: true, code });
    }));
    // Play now: sit at an open competitive table with the same game and stakes, or open a new public one
    socket.on('comp.quick', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const uid = getUid(); if (!uid) return fail(cb, 'Not connected.');
      const game = m.game === 'blackjack' ? 'blackjack' : m.game === 'inbetween' ? 'inbetween' : 'poker';
      const k = m.stakes | 0;
      const cands = [];
      for (const [path, d] of docs) {
        if (!/^rooms\/[A-Z0-9]+$/.test(path)) continue;
        const r = d.data;
        if (!r || !isComp(r) || r.settings.solo || !r.settings.listed || r.game !== game || (r.settings.stakes | 0) !== k) continue;
        const humans = r.seats.filter(x => x && !x.bot).length;
        if (FE.findSeatOf(r, uid) >= 0) return cb && cb({ ok: true, code: r.code, already: true });
        if (r.seats.some(x => !x) || r.seats.some(x => x && x.bot)) cands.push({ code: r.code, humans });
      }
      cands.sort((a, b) => b.humans - a.humans);
      for (const c of cands) {
        const res = await seatPlayer(c.code, uid, socket.pid, m.buyin, null);
        if (!res.error) return cb && cb({ ok: true, code: c.code, joined: true });
        if (/bank|Buy-in/.test(res.error)) return fail(cb, res.error);
      }
      return cb && cb({ create: true });
    }));
    socket.on('comp.buyin', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const code = String(m.code || '').toUpperCase(), uid = getUid();
      const res = await seatPlayer(code, uid, socket.pid, m.amount, m.seat);
      if (res.error) return fail(cb, res.error); cb && cb(res);
    }));
    socket.on('comp.topup', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const code = String(m.code || '').toUpperCase(), uid = getUid();
      const d = docs.get(roomPath(code)); if (!d || !isComp(d.data)) return fail(cb, 'Not a competitive table.');
      if (own(code).get(uid) !== socket.pid) return fail(cb, 'That isn’t your seat.');
      const r = JSON.parse(JSON.stringify(d.data)), i = FE.findSeatOf(r, uid); if (i < 0) return fail(cb, 'You’re not seated.');
      if (FE.seatBusy(r, i) || (r.game === 'blackjack' && r.seats[i].bjBet > 0)) return fail(cb, 'Add chips between hands.');
      const room = r.settings.maxBuy - r.seats[i].stack, amt = Math.min(Math.round(+m.amount || 0), room);
      if (amt <= 0) return fail(cb, 'You already have the most chips allowed at this table.');
      const bank = await store.add(socket.pid, -amt); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
      const d2 = docs.get(roomPath(code)); const r2 = d2 && JSON.parse(JSON.stringify(d2.data)); const j = r2 ? FE.findSeatOf(r2, uid) : -1;
      if (j < 0) { await store.add(socket.pid, amt); return fail(cb, 'You’re not seated.'); }
      r2.seats[j].stack += amt; r2.seats[j].buyIn += amt; r2.seats[j].sittingOut = false;
      FE.logMsg(r2, '⁣' + uid + '⁣ added ' + FE.fmt(amt) + ' chips.');
      serverWrite(code, r2); saveEscrowSoon(code);
      cb && cb({ ok: true, bank });
    }));
  }

  return { check, after, closing, attach, REF_HANDS, IB_STAKES, slotPay, SLOT_SYM, SLOT_W, stakesOf, POKER_STAKES, BJ_STAKES, WHEEL, isComp };
};
