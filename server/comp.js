const crypto = require("crypto");
// Competitive mode: chips belong to a saved player profile and follow them from table to table.
// The server is the only one that can bring chips onto a competitive table (buy-in / top-up), and it
// pays chips back to the player's bank whenever their seat leaves the table (or the table closes).
// Every client write to a competitive table is checked so nobody can give themselves chips.
const FE = require('../src/engine.js');
const SHOP = require('../src/shop.js');
const CRAPS = require('../src/craps.js');
const STIMULUS = 10000;   // one-time chips for players who started before the 3D casino
// Roulette (single zero). Bets: n (one number, 35 to 1), red/black/odd/even/low/high (1 to 1), d1-d3 dozens and c1-c3 columns (2 to 1).
const RL_RED = [1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36];
function rlWins(b, n) {
  if (b.k === 'n') return b.n === n ? 35 : -1;
  if (n === 0) return -1;
  const red = RL_RED.includes(n);
  switch (b.k) {
    case 'red': return red ? 1 : -1; case 'black': return red ? -1 : 1;
    case 'odd': return n % 2 ? 1 : -1; case 'even': return n % 2 ? -1 : 1;
    case 'low': return n <= 18 ? 1 : -1; case 'high': return n >= 19 ? 1 : -1;
    case 'd1': case 'd2': case 'd3': return Math.ceil(n / 12) === +b.k[1] ? 2 : -1;
    case 'c1': case 'c2': case 'c3': return ((n - 1) % 3) + 1 === +b.k[1] ? 2 : -1;
  }
  return -1;
}
// Lightning roulette: before the ball drops, 1 to 5 numbers are struck with a 50x-500x multiplier. Straight-up bets then
// pay 29 to 1 (a struck number pays its multiplier instead); every other bet pays as usual. House edge stays about 2.7%.
const LT_K = [[1, 30], [2, 30], [3, 20], [4, 12], [5, 8]], LT_M = [[50, 40], [100, 25], [150, 15], [200, 10], [300, 6], [500, 4]];
function wpick(t) { let x = crypto.randomInt(t.reduce((a, b) => a + b[1], 0)); for (const [v, w] of t) { if (x < w) return v; x -= w; } return t[0][0]; }
function lightning() { const k = wpick(LT_K), out = [], used = new Set(); while (out.length < k) { const n = crypto.randomInt(37); if (used.has(n)) continue; used.add(n); out.push({ n, x: wpick(LT_M) }); } return out; }
const RL_KINDS = ['n', 'red', 'black', 'odd', 'even', 'low', 'high', 'd1', 'd2', 'd3', 'c1', 'c2', 'c3'];
const RL_MIN = 10, RL_MAX = 1e9;   // no table maximum (Kason: no max bets); your bank is the limit

const POKER_STAKES = [[5, 10], [10, 20], [25, 50], [50, 100], [100, 200], [250, 500], [1000, 2000]];
const BJ_STAKES = [10, 25, 50, 100, 250, 500, 2000];
const WHEEL = [100, 150, 200, 250, 300, 400, 500, 750, 1000, 2500];
const WHEEL_W = [14, 14, 14, 12, 12, 10, 9, 7, 5, 3];
const SPIN_COOLDOWN = 4 * 3600e3;
const BROKE = 200;
// Slots (chips only). Reels show card suits, BAR and 7. Returns about 93% of chips bet over time.
const SLOT_SYM = ['S', 'H', 'D', 'C', 'B', '7'], SLOT_W = [4, 4, 4, 4, 2, 1], SLOT_BETS = [10, 25, 50, 100, 250, 500, 1000];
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
function slotReel(W) { W = W || SLOT_W; const t = W.reduce((a, b) => a + b, 0); let x = require('crypto').randomInt(t), i = 0; while (x >= W[i]) { x -= W[i]; i++; } return SLOT_SYM[i]; }
// Lucky 10: the first 10 minutes of every hour, 7s land more often on the slots (about 101% back over time instead of 93%).
const SLOT_W_LUCKY = [16, 16, 16, 16, 8, 5];
// leaderboard hides anyone under this many chips (Peter's request: keep broke and brand-new accounts off the board)
const LEAD_MIN = Math.max(0, +process.env.LEAD_MIN || 5000);
const LUCKY_EVERY = (+process.env.LUCKY_EVERY_MIN || 60) * 60e3, LUCKY_LEN = (+process.env.LUCKY_MIN || 10) * 60e3;
function luckyAt(t) { const into = t % LUCKY_EVERY, on = into < LUCKY_LEN; return { now: t, on, ends: on ? t - into + LUCKY_LEN : 0, next: on ? t - into + LUCKY_EVERY : t - into + LUCKY_EVERY }; }
// jackpot broadcasts: big wins are announced to everyone online
const JACKPOT_SLOT_X = 50, JACKPOT_RL = 10000, JACKPOT_GAP = 4000;
const DAILY = [100, 150, 200, 250, 300, 400, 500];   // day 1..7+ of a login streak
const NAME_RE = /^[A-Za-z0-9][A-Za-z0-9 _.-]{1,15}$/;

const IB_STAKES = [5, 10, 25, 50, 100, 250];
function stakesOf(game, k) {
  if (game === 'inbetween') {
    const a = IB_STAKES[k] || IB_STAKES[0];
    return { ante: a, minBuy: a * 20, maxBuy: a * 100, botStack: a * 100, label: a + ' min bet' };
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
  const looks = new Map();     // playerId -> character look (for the 3D casino)
  const onlineP = new Map();   // playerId -> number of open connections
  // which competitive table a player is sitting at right now (if any)
  function tableOf(pid) {
    for (const [code, m] of seatsOf) for (const [, p] of m) if (p === pid) {
      const d = docs.get(roomPath(code)); if (!d || !d.data) continue; const r = d.data;
      return { code, game: r.game, stakes: r.settings.stakes | 0, solo: !!r.settings.solo };
    }
    return null;
  }
  // tell your online friends when you sit down at a competitive table, so they can come and join (at most once per table every 10 minutes)
  const satSent = new Map();
  async function satAlert(pid, name, code, r) {
    const k = pid + '|' + code, t = Date.now(); if (!name || t - (satSent.get(k) || 0) < 600000) return; satSent.set(k, t);
    if (satSent.size > 5000) for (const [kk, tt] of satSent) if (t - tt > 600000) satSent.delete(kk);
    const p = await store.get(pid); const fr = ((p && p.stats) || {}).friends || [];
    for (const id of fr) if ((onlineP.get(id) || 0) > 0) io.to('p:' + id).emit('comp.friendsat', { name, code, game: r.game, stakes: r.settings.stakes | 0 });
  }
  const FRIEND_MAX = 100, REQ_MAX = 50;
  async function friendsOf(pid) {
    const p = await store.get(pid); if (!p) return { friends: [], requests: [] };
    const st = p.stats || {}, out = [], reqs = [];
    for (const id of (st.friends || [])) { const f = await store.get(id); if (!f) continue;
      out.push({ id, name: f.name, online: (onlineP.get(id) || 0) > 0, at: tableOf(id), look: looks.get(id) || SHOP.cleanLook((f.stats || {}).look, (f.stats || {}).owned, id) }); }
    for (const id of (st.freq || [])) { const f = await store.get(id); if (f) reqs.push({ id, name: f.name }); }
    out.sort((a, b) => (b.online - a.online) || (!!b.at - !!a.at) || a.name.localeCompare(b.name));
    return { friends: out, requests: reqs };
  }
  const ping = (pid, note) => io.to('p:' + pid).emit('comp.friends', { note });
  const lookOf = (code, uid) => { const m = seatsOf.get(code), pid = m && m.get(uid); return pid ? looks.get(pid) || SHOP.defaultLook(pid) : null; };
  // Refer a friend: both players get chips once the invited friend has really played (REF_HANDS hands on competitive tables).
  const REF_HANDS = 5, REF_BONUS = 2500, REF_WELCOME = 1500, REF_MAX = 50;
  const handNo = r => (r && (r.game === 'poker' ? r.handNumber : r.round)) || 0;
  async function countHands(pid, n) {
    if (!(n > 0)) return;
    const p = await store.get(pid); if (!p) return;
    const st = p.stats || {}, hands = (st.hands || 0) + n;
    await store.stat(pid, { hands }); LIVE.onHands(pid, n, hands).catch(e => console.error('live', e));
    if (!st.ref || st.refPaid || hands < REF_HANDS) return;
    await store.stat(pid, { refPaid: true });
    const ref = await store.get(st.ref);
    const b1 = await store.add(pid, REF_WELCOME);
    io.to('p:' + pid).emit('comp.bank', { bank: b1, note: 'Invite bonus: +' + REF_WELCOME + ' chips for playing ' + REF_HANDS + ' hands!' });
    if (ref) {
      const rs = ref.stats || {};
      if ((rs.refCount || 0) >= REF_MAX) return;
      const cnt = (rs.refCount || 0) + 1, mile = SHOP.REF_MILES.find(x => x.n === cnt), extra = (mile && mile.chips) || 0;
      const upd = { refCount: cnt, refEarned: (rs.refEarned || 0) + REF_BONUS + extra };
      if (mile && mile.item && !(rs.owned || []).includes(mile.item)) upd.owned = (rs.owned || []).concat(mile.item);
      await store.stat(ref.id, upd);
      const b2 = await store.add(ref.id, REF_BONUS + extra);
      io.to('p:' + ref.id).emit('comp.bank', { bank: b2, note: p.name + ' joined from your invite: +' + (REF_BONUS + extra).toLocaleString('en-US') + ' chips!' + (mile && mile.item ? ' You unlocked ' + SHOP.BY[mile.item].name + '!' : '') });
    }
  }
  // Monday grand update: one fresh start for everyone who joined before RESET_AT (runs once; players get a season stamp).
  const RESET_AT = +process.env.RESET_AT_MS || Date.parse('2026-12-14T06:00:00Z');
  const RESET_MODE = process.env.RESET_MODE || 'chips';   // chips | outfits | all
  const SEASON = 's' + new Date(RESET_AT).toISOString().slice(0, 10);
  // one-time chip gifts from the owner (Kason). Each runs once per player and is stamped in their stats.
  // { set } puts the bank at exactly that amount; { amount } adds to it. (The 10B gift to sully was taken back the same morning: Kason asked for sully at 10,000.)
  const GRANTS = [{ key: 'g20261214-sully-reset', name: 'sully', set: 10000 }];
  async function grants() {
    for (const g of GRANTS) {
      const p = await store.byName(g.name); if (!p) continue;
      const raw = await store.raw(p.id), st = (raw && raw.stats) || {}, done = st.grants || [];
      if (done.includes(g.key)) continue;
      await store.stat(p.id, { grants: done.concat(g.key) });
      const bank = await store.add(p.id, g.set != null ? g.set - ((raw && Number(raw.bank)) || 0) : g.amount);
      console.log('comp: grant', g.key, 'to', p.name, '->', bank);
      io.to('p:' + p.id).emit('comp.bank', g.set != null ? { bank } : { bank, note: 'A gift from the house: +' + g.amount.toLocaleString('en-US') + ' chips!' });
    }
  }
  setInterval(() => { grants().catch(e => console.error('grants', e)); }, 60000).unref();
  async function seasonReset() {
    if (Date.now() < RESET_AT) return;
    const n = await store.resetSeason(SEASON, RESET_AT, RESET_MODE);
    if (n) console.log('comp: season reset', SEASON, RESET_MODE, 'for', n, 'players');
  }
  if (Date.now() < RESET_AT && RESET_AT - Date.now() < 7 * 86400000) {
    // the live tables hold chips in memory, so the cleanest reset is a restart: Render brings the server straight back up
    setTimeout(() => { io.emit('comp.reset', { at: RESET_AT }); setTimeout(() => process.exit(0), 3000); }, RESET_AT - Date.now() + 1000);
  }
  const ready = (async () => {
    await store.init();
    // the server lost every table when it restarted: pay all chips that were on tables back to their owners
    const esc = await store.escrowAll();
    for (const e of esc) { await store.add(e.playerId, e.amount); await store.escrowDel(e.code, e.uid); }
    if (esc.length) console.log('comp: returned chips from', esc.length, 'seats after restart');
    await seasonReset(); await grants().catch(e => console.error('grants', e));
    console.log('comp: bank storage =', store.kind);
  })().catch(e => { console.error('comp init failed', e); });
  const LIVE = require('./live')({ io, store, givePrize, grantFree, seatsOf, onlineP, ready });
  const msT = new Map();   // last bank-milestone check per player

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
        else if (next.game === 'inbetween') { const an = prev.settings.ante || 10;
          // house-backed: a win pays at most 15 to 1 on at most your whole stack; a jackpot is the pot plus this round's antes and the house seed
          cap = (prev.pot || 0) + an * (prev.seats.length + 20) + 15 * (a.s.stack || 0); }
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
    if (prev && next) passHands(code, prev, next);
  }
  // XP for every hand you play at a competitive table; a big poker win also earns a free Grand Wheel spin
  function passHands(code, prev, next) {
    const m = seatsOf.get(code); if (!m) return;
    if (next.game === 'poker') {
      const r = next.result; if (!r || (prev.result && prev.result.id === r.id)) return;
      LIVE.onPokerResult(code, r, next);
      const bb = (next.settings && next.settings.bigBlind) || 10;
      next.seats.forEach((s, i) => { if (!s || s.bot) return; const pid = m.get(s.id); if (!pid) return; const w = (r.winners || []).find(x => x.seat === i);
        addXP(pid, PASS.xp.hand + (w ? PASS.xp.win : 0), true);
        if (w && w.amount >= bb * 25) { grantFree(pid, 'freeSpins', 1).then(() => io.to('p:' + pid).emit('comp.bank', { note: 'Big win! You earned a free Grand Wheel spin.' })).catch(() => {}); } });
      return;
    }
    if (handNo(next) > handNo(prev)) next.seats.forEach(s => { if (!s || s.bot) return; const pid = m.get(s.id); if (pid) addXP(pid, PASS.xp.round, true); });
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
    let i = (at != null && at >= 0 && at < r.seats.length && (!r.seats[at] || (r.seats[at].bot && !FE.seatBusy(r, at)))) ? at : FE.spreadEmpty(r);
    if (i < 0) i = freeBotSeat(r);
    if (i < 0) { if (!r.seats.some(s => s && s.bot)) return { error: 'The table is full.' }; return { error: 'All seats are mid-hand. Try again in a few seconds.' }; }
    const bank = await store.add(pid, -amount);
    if (bank == null) return { error: 'Not enough chips in your bank.' };
    const p = await store.get(pid);
    // re-read: the table may have moved on while we talked to the database
    const d2 = docs.get(roomPath(code)); if (!d2) { await store.add(pid, amount); return { error: 'That table is gone.' }; }
    const r2 = JSON.parse(JSON.stringify(d2.data));
    if (r2.seats[i] && !(r2.seats[i].bot && !FE.seatBusy(r2, i))) i = FE.spreadEmpty(r2);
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
    if (!r2.settings.solo) satAlert(pid, p && p.name, code, r2);
    return { ok: true, seat: i, bank };
  }

  const dailyBusy = new Set();
  async function daily(pid) {
    if (dailyBusy.has(pid)) return; dailyBusy.add(pid);
    try {
      const p = await store.get(pid); if (!p) return;
      const st = p.stats || {}, today = Math.floor(Date.now() / 86400e3);
      if (st.lastDaily === today) return;
      await LIVE.onDaily(pid, p, st, today).catch(e => console.error('welcome back', e));
      const streak = st.lastDaily === today - 1 ? (st.streak || 0) + 1 : 1, bonus = DAILY[Math.min(streak, DAILY.length) - 1];
      await store.stat(pid, { lastDaily: today, streak });
      const bank = await store.add(pid, bonus); addXP(pid, PASS.xp.daily, true);
      io.to('p:' + pid).emit('comp.bank', { bank, note: 'Daily bonus: +' + bonus + ' chips' + (streak > 1 ? ' (' + streak + '-day streak)' : '') + '. Come back tomorrow for more!' });
    } finally { dailyBusy.delete(pid); }
  }
  // ---------- FELT Pass: XP from playing fills tiers; tiers give chips, free wheel spins, lucky boxes and looks ----------
  const PASS = SHOP.PASS, passBusy = new Map();
  function passOf(st) { const p = (st && st.pass) || {}; return p.season === SEASON ? p : { season: SEASON, xp: 0, claimed: [] }; }
  async function addXP(pid, n, quiet) {
    if (!pid || !(n > 0)) return;
    // one at a time per player, so two quick wins don't overwrite each other
    const prev = passBusy.get(pid) || Promise.resolve();
    const job = prev.then(async () => {
      const p = await store.get(pid); if (!p) return;
      const ps = passOf(p.stats), l0 = SHOP.passLevel(ps.xp); ps.xp = (ps.xp || 0) + Math.round(n);
      await store.stat(pid, { pass: ps });
      const l1 = SHOP.passLevel(ps.xp);
      io.to('p:' + pid).emit('comp.xp', { xp: ps.xp, level: l1, gain: Math.round(n), up: l1 > l0, quiet: !!quiet });
    }).catch(e => console.error('xp', e));
    passBusy.set(pid, job); job.then(() => { if (passBusy.get(pid) === job) passBusy.delete(pid); });
    return job;
  }
  async function grantFree(pid, kind, n) { const p = await store.get(pid); if (!p) return; const st = p.stats || {}; await store.stat(pid, { [kind]: Math.max(0, (st[kind] || 0) + n) }); }
  function luckyPrize(owned, pity) {
    // every 5th box is guaranteed to be a look you don't have yet
    if (pity) { const pool = SHOP.ITEMS.filter(it => it.price > 0 && it.price <= 25000 && !it.gift && !it.pack && !it.drop && owned.indexOf(it.id) < 0); if (pool.length) return { item: pool[Math.floor(Math.random() * pool.length)].id }; }
    const r = Math.random();
    if (r < 0.2) return { spin: 1 };
    if (r < 0.45) { const pool = SHOP.ITEMS.filter(it => it.price > 0 && it.price <= 9000 && !it.gift && !it.pack && !it.drop && owned.indexOf(it.id) < 0); if (pool.length) return { item: pool[Math.floor(Math.random() * pool.length)].id }; }
    const c = [500, 750, 1000, 1500, 2000, 3000, 5000], w = [22, 20, 18, 14, 11, 9, 6]; let x = Math.random() * w.reduce((a, b) => a + b, 0), i = 0; while (x >= w[i]) { x -= w[i]; i++; }
    return { chips: c[i] };
  }
  async function givePrize(pid, prize) {
    const p = await store.get(pid); if (!p) return null; const st = p.stats || {}, upd = {};
    if (prize.chips) await store.add(pid, prize.chips);
    if (prize.spin) upd.freeSpins = (st.freeSpins || 0) + prize.spin;
    if (prize.box) upd.boxes = (st.boxes || 0) + prize.box;
    const items = [prize.item, prize.also].filter(Boolean).filter(id => SHOP.BY[id]);
    if (items.length) upd.owned = (st.owned || []).concat(items.filter(id => (st.owned || []).indexOf(id) < 0));
    if (Object.keys(upd).length) await store.stat(pid, upd);
    return prize;
  }
  // players who started before the casino opened get a one-time stimulus check
  const stimBusy = new Set();
  async function stimulus(pid) {
    if (stimBusy.has(pid)) return; stimBusy.add(pid);
    try {
      const p = await store.get(pid); if (!p || (p.stats || {}).stimulus) return;
      await store.stat(pid, { stimulus: true });
      const bank = await store.add(pid, STIMULUS);
      io.to('p:' + pid).emit('comp.bank', { bank, stimulus: STIMULUS, note: 'Stimulus check: +' + STIMULUS.toLocaleString('en-US') + ' chips to celebrate the new casino!' });
    } finally { stimBusy.delete(pid); }
  }
  // Holiday gifts: nine presents, the same for everyone, one opened per day (days roll over at midnight Central)
  const GIFT_START = +process.env.GIFT_START_MS || Date.parse('2026-12-14T06:00:00Z');
  function giftsOf(st, t) {
    const g = st.gifts || {}, opened = g.opened || [], day = Math.floor((t - GIFT_START) / 86400000);
    const today = day >= 0 && g.last === day;
    return { start: GIFT_START, day, opened, got: g.got || {}, today, canOpen: day >= 0 && !today && opened.length < SHOP.GIFTS.length,
      next: day < 0 ? GIFT_START - t : GIFT_START + (day + 1) * 86400000 - t };
  }
  // A signed backup of each account that the player's own device keeps. Render's free plan can wipe the server's
  // saved accounts on restart; the device sends this back and the account comes back exactly as it was.
  const SNAP_KEY = crypto.createHash('sha256').update('felt-snap|' + (process.env.SNAP_SECRET || process.env.RENDER_SERVICE_ID || process.env.DATABASE_URL || 'dev')).digest();
  const sign = body => crypto.createHmac('sha256', SNAP_KEY).update(body).digest('base64url');
  async function snapOf(pid, p, onTables) {
    const r = await store.raw(pid); if (!r) return null;
    const body = JSON.stringify({ v: 1, id: r.id, name: r.name, pin_hash: r.pin_hash, bank: Number(p.bank) + (onTables || 0), created_at: Number(r.created_at || 0), last_spin: Number(r.last_spin || 0), stats: Object.assign({}, r.stats || {}, { craps: undefined }), t: Date.now() });
    return body + '.' + sign(body);
  }
  function readSnap(snap) {
    const s = String(snap || ''), i = s.lastIndexOf('.'); if (i < 0 || s.length > 200000) return null;
    const body = s.slice(0, i), sig = s.slice(i + 1), want = sign(body);
    if (sig.length !== want.length || !crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(want))) return null;
    try { const x = JSON.parse(body); return x && x.v === 1 && x.id && NAME_RE.test(x.name) && x.pin_hash ? x : null; } catch (e) { return null; }
  }
  async function meOf(pid) {
    let p = await store.get(pid); if (!p) return null;
    const due = SHOP.achDue(p.stats); if (due.length) { await store.stat(pid, { owned: ((p.stats || {}).owned || []).concat(due), earned: due }); p = await store.get(pid); }
    const onTables = (await store.onTables(pid)) + CRAPS.onTable(CRAPS.clean(((p.stats) || {}).craps));
    const broke = p.bank + onTables < BROKE;
    const st = p.stats || {};
    let invitedBy = null; if (st.ref && !st.refPaid) { const r = await store.get(st.ref); invitedBy = r && r.name; }
    const refer = { count: st.refCount || 0, earned: st.refEarned || 0, bonus: REF_BONUS, welcome: REF_WELCOME, hands: REF_HANDS, max: REF_MAX,
      invitedBy, myHands: Math.min(st.hands || 0, REF_HANDS) };
    const streak = st.streak || 0, owned = st.owned || [], look = SHOP.cleanLook(st.look, owned, p.id);
    looks.set(p.id, look);
    const snap = await snapOf(pid, p, onTables).catch(() => null);
    if (!(Date.now() - (msT.get(pid) || 0) < 20000)) { msT.set(pid, Date.now()); LIVE.milestone(pid, { bank: p.bank + onTables }).catch(() => {}); }
    const ps = passOf(st), pass = { xp: ps.xp || 0, level: SHOP.passLevel(ps.xp), claimed: ps.claimed || [], spins: st.freeSpins || 0, boxes: st.boxes || 0, per: PASS.per, best: st.dartsBest || 0, bestAxe: st.axeBest || 0, bestArch: st.archBest || 0 };
    const titles = SHOP.titlesOf(st), title = titles.indexOf(st.title) >= 0 ? st.title : null;
    return { pass, ammo: SHOP.ammoOf(st), pranksOff: !!st.noPranks, titles, title, outfits: st.outfits || [], earned: st.earned || [], boxN: st.boxN || 0, stat: { hands: st.hands || 0, pranks: st.pranks || 0, spent: st.spent || 0, refCount: st.refCount || 0, streak: st.streak || 0 }, snap, gifts: giftsOf(st, Date.now()), player: p, onTables, nextSpin: broke ? 0 : Math.max(0, p.lastSpin + SPIN_COOLDOWN - Date.now()), broke, refer, streak, look, owned, freq: (st.freq || []).length, nfriends: (st.friends || []).length };
  }

  // ---------- the shared lobby: everyone signed in sees everyone else walking the casino floor ----------
  let lobbyWas = false;
  const LOBBY = new Map();   // playerId -> {id, name, look, x, y, z, yaw, sit, t, sid}
  const num = (v, lo, hi) => { v = +v; return Number.isFinite(v) ? Math.max(lo, Math.min(hi, v)) : 0; };
  // Positions go out 10 times a second, each stamped with when the server got it (t) and the server clock (n), so
  // clients can play everyone back smoothly a moment behind real time. Outfits are big and rarely change, so they ride
  // along only when new or changed, plus a full copy every few seconds and to anyone who just started watching.
  let lobbyFull = 0;
  const lobbyList = (t, full) => {
    const list = [];
    for (const [pid, e] of LOBBY) {
      if (t - e.t > 15000) { LOBBY.delete(pid); continue; }
      const look = looks.get(pid) || e.look, lk = JSON.stringify(look || null), o = { id: e.id, name: e.name, title: e.title || null, x: e.x, y: e.y, z: e.z, yaw: e.yaw, sit: e.sit, t: e.t, n: t };
      if (full || e.lk !== lk) { o.look = look; if (!full) e.lk = lk; }
      list.push(o);
    }
    return list;
  };
  setInterval(() => {
    const t = Date.now(), full = t - lobbyFull > 4000; if (full) { lobbyFull = t; for (const e of LOBBY.values()) e.lk = JSON.stringify(looks.get(e.id) || e.look || null); }
    const list = lobbyList(t, full);
    if (list.length || lobbyWas) io.to('lobby').volatile.emit('lobby.peers', list); lobbyWas = list.length > 0;
  }, 100).unref();
  // community notice shown to every player (env NOTICE overrides; NOTICE=off hides it). Change id when the text changes.
  const NOTICE = process.env.NOTICE === 'off' ? null : process.env.NOTICE ? { id: 'env' + process.env.NOTICE.length, text: process.env.NOTICE } : {
    id: 'n20261214big', big: true, img: '/img/update-teaser.jpg', kick: 'Live update', title: 'Big updates are underway',
    text: 'A whole team is rebuilding FELT today. The game may restart now and then while new parts go live. Your chips and account are safe.',
    fixed: ['Friends see each other walking the lobby', 'Wave, say hi and give chips to anyone nearby', 'Roulette reworked with fair, checked odds', 'Bots sit down and really play', 'Smoother on Chromebooks'],
    next: ['Sky Run parkour and jumping', 'A real-casino lobby with high-limit and chill rooms upstairs', 'New games, a bigger battle pass and lots more to buy', 'Jackpot moments the whole casino sees']
  };
  let lastJack = 0;
  function jackpot(socket, j) { const t = Date.now(); if (t - lastJack < JACKPOT_GAP) return; lastJack = t; io.emit('felt.jackpot', j); }
  // tell everyone when Lucky 10 starts and stops
  // the new casino games (baccarat, Sic Bo, video poker, keno, Hi-Lo, Plinko, money wheel, scratch-offs, crash, spin packs)
  const GAMES = require('./games.js')({ io, store, addXP, meOf, PASS, jackpot, luckyAt });
  let luckyWas = luckyAt(Date.now()).on;
  setInterval(() => { const lk = luckyAt(Date.now()); if (lk.on !== luckyWas) { luckyWas = lk.on; io.emit('felt.lucky', Object.assign({ change: true }, lk)); } }, 5000).unref();
  const bugBusy = new Map();
  function attach(socket, getUid) {
    if (NOTICE) socket.emit('felt.notice', NOTICE);
    LIVE.attach(socket);
    socket.on('felt.getnotice', (m, cb) => { if (typeof cb === 'function') cb(NOTICE || {}); });
    socket.emit('felt.lucky', luckyAt(Date.now()));
    GAMES.attach(socket);
    const fail = (cb, msg) => cb && cb({ error: msg });
    const wrap = fn => async (m, cb) => { try { await ready; await fn(m || {}, cb); } catch (e) { console.error('comp', e); fail(cb, 'Server problem, try again.'); } };
    async function auth(tok) {
      const p = tok ? await store.byToken(tok) : null;
      if (p && socket.pid !== p.id) { if (socket.pid) { const n = (onlineP.get(socket.pid) || 1) - 1; if (n > 0) onlineP.set(socket.pid, n); else onlineP.delete(socket.pid); } onlineP.set(p.id, (onlineP.get(p.id) || 0) + 1); }
      if (p) { socket.pid = p.id; socket.join('p:' + p.id); stimulus(p.id).then(() => daily(p.id)).catch(e => console.error('daily', e)); }
      return p;
    }
    let lastSlot = 0;
    socket.on('comp.slot', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const t = Date.now(); if (t - lastSlot < 650) return fail(cb, 'Easy there, the reels are still spinning.'); lastSlot = t;
      const bet = SLOT_BETS.includes(+m.bet) ? +m.bet : SLOT_BETS[0];
      const b0 = await store.add(socket.pid, -bet); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
      const lk = luckyAt(t), W = lk.on ? SLOT_W_LUCKY : SLOT_W;
      const reels = [slotReel(W), slotReel(W), slotReel(W)], [x, name] = slotPay(reels), win = bet * x;
      const bank = win ? await store.add(socket.pid, win) : b0;
      const p = await store.get(socket.pid), st = (p && p.stats) || {};
      await store.stat(socket.pid, { slots: (st.slots || 0) + 1, slotBest: Math.max(st.slotBest || 0, win) }); if (p) LIVE.record('slot', p.name, win); addXP(socket.pid, PASS.xp.slot, true);
      if (x >= JACKPOT_SLOT_X && p) jackpot(socket, { name: p.name, game: 'slots', what: name, win });
      cb && cb({ reels, win, mult: x, name, bank, lucky: lk });
    }));
    const shopBusy = new Set();
    socket.on('comp.gift', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const pid = socket.pid, i = m.i | 0; if (i < 0 || i >= SHOP.GIFTS.length) return fail(cb, 'Pick a gift.');
      if (shopBusy.has(pid)) return fail(cb, 'One thing at a time.'); shopBusy.add(pid);
      try {
        const p = await store.get(pid), st = (p && p.stats) || {}, G = giftsOf(st, Date.now());
        if (G.day < 0) return fail(cb, 'The gifts open on Monday.');
        if (G.opened.includes(i)) return fail(cb, 'You already opened that one.');
        if (!G.canOpen) return fail(cb, 'You opened today’s gift. Come back tomorrow!');
        const prize = SHOP.GIFTS[i], upd = { gifts: { opened: G.opened.concat(i), last: G.day, got: Object.assign({}, G.got, { [i]: prize }) } };
        if (prize.chips) await store.add(pid, prize.chips);
        if (prize.item && !(st.owned || []).includes(prize.item)) upd.owned = (st.owned || []).concat(prize.item);
        await store.stat(pid, upd); await addXP(pid, PASS.xp.gift, true);
        cb && cb(Object.assign({ prize, i }, await meOf(pid)));
      } finally { shopBusy.delete(pid); }
    }));
    socket.on('comp.buy', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const it = SHOP.BY[m.id]; if (!SHOP.forSale(it)) return fail(cb, it && it.drop ? 'That limited drop isn’t on the shelf this week.' : 'That item isn’t for sale.');
      const price = SHOP.priceOf(it);
      const pid = socket.pid; if (shopBusy.has(pid)) return fail(cb, 'One thing at a time.'); shopBusy.add(pid);
      try {
        const p = await store.get(pid), st = (p && p.stats) || {}, owned = st.owned || [];
        if (it.pack) {   // pranks come in packs and get used up, so you can always buy more
          const ammo = SHOP.ammoOf(st); if ((ammo[it.id] || 0) >= 99) return fail(cb, 'You have plenty of those.');
          const bank = await store.add(pid, -it.price); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
          ammo[it.id] = Math.min(99, (ammo[it.id] || 0) + it.pack);
          await store.stat(pid, { ammo, spent: (st.spent || 0) + it.price });
          return cb && cb(await meOf(pid));
        }
        if (owned.includes(it.id)) return fail(cb, 'You already own that.');
        const bank = await store.add(pid, -price); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
        const owned2 = owned.concat(it.id), look = Object.assign({}, SHOP.cleanLook(st.look, owned2, pid), { [it.slot]: it.id });
        await store.stat(pid, { owned: owned2, look, spent: (st.spent || 0) + price });
        cb && cb(await meOf(pid));
      } finally { shopBusy.delete(pid); }
    }));
    // saved outfits (3 slots), titles, and buying a look as a present for a friend
    socket.on('comp.style', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const pid = socket.pid, p = await store.get(pid), st = (p && p.stats) || {};
      if (m.act === 'save') {
        const i = Math.max(0, Math.min(2, m.slot | 0)), outfits = (st.outfits || []).slice(0, 3); while (outfits.length < 3) outfits.push(null);
        outfits[i] = { name: String(m.name || ['Outfit 1', 'Outfit 2', 'Outfit 3'][i]).replace(/[^\w '!-]/g, '').slice(0, 16) || 'Outfit', look: SHOP.cleanLook(m.look || st.look, st.owned || [], pid) };
        await store.stat(pid, { outfits }); return cb && cb(await meOf(pid));
      }
      if (m.act === 'wear') {
        const o = (st.outfits || [])[m.slot | 0]; if (!o) return fail(cb, 'Nothing saved there yet.');
        await store.stat(pid, { look: SHOP.cleanLook(o.look, st.owned || [], pid) }); return cb && cb(await meOf(pid));
      }
      if (m.act === 'title') {
        const id = m.title ? String(m.title) : null; if (id && SHOP.titlesOf(st).indexOf(id) < 0) return fail(cb, 'You haven’t earned that title yet.');
        await store.stat(pid, { title: id }); const e = LOBBY.get(pid); if (e) e.title = id ? (SHOP.TITLES.find(x => x.id === id) || {}).name : null;
        return cb && cb(await meOf(pid));
      }
      if (m.act === 'gift') {
        const it = SHOP.BY[String(m.id || '')]; if (!SHOP.forSale(it) || it.pack) return fail(cb, 'That can’t be gifted.');
        const to = String(m.to || ''); if ((st.friends || []).indexOf(to) < 0) return fail(cb, 'You can only gift to friends.');
        if (shopBusy.has(pid)) return fail(cb, 'One thing at a time.'); shopBusy.add(pid);
        try {
          const f = await store.get(to); if (!f) return fail(cb, 'Couldn’t find them.');
          const fo = (f.stats || {}).owned || []; if (fo.indexOf(it.id) >= 0) return fail(cb, f.name + ' already has that.');
          const price = SHOP.priceOf(it), bank = await store.add(pid, -price); if (bank == null) return fail(cb, 'Not enough chips in your bank.');
          await store.stat(to, { owned: fo.concat(it.id), gifted: ((f.stats || {}).gifted || []).concat({ id: it.id, from: p.name }).slice(-20) });
          await store.stat(pid, { spent: (st.spent || 0) + price, gave: (st.gave || 0) + 1 });
          io.to('p:' + to).emit('comp.bank', { bank: f.bank, note: p.name + ' sent you a present: ' + it.name + '! It’s in your Boutique.' });
          return cb && cb(await meOf(pid));
        } finally { shopBusy.delete(pid); }
      }
      fail(cb, 'Unknown.');
    }));
    socket.on('comp.equip', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const p = await store.get(socket.pid), st = (p && p.stats) || {};
      await store.stat(socket.pid, { look: SHOP.cleanLook(m.look, st.owned || [], socket.pid) });
      cb && cb(await meOf(socket.pid));
    }));
    let lastRl = 0;
    socket.on('comp.roulette', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const t = Date.now(); if (t - lastRl < 1500) return fail(cb, 'The ball is still rolling.'); lastRl = t;
      const bets = (Array.isArray(m.bets) ? m.bets : []).slice(0, 40).map(b => ({ k: String(b && b.k), n: b && +b.n, amt: Math.round(+(b && b.amt) || 0) }));
      if (!bets.length) return fail(cb, 'Place a bet first.');
      for (const b of bets) {
        if (!RL_KINDS.includes(b.k) || !(b.amt >= RL_MIN)) return fail(cb, 'Bets start at ' + RL_MIN + '.');
        if (b.k === 'n' && !(Number.isInteger(b.n) && b.n >= 0 && b.n <= 36)) return fail(cb, 'Pick a number from 0 to 36.');
      }
      const total = bets.reduce((a, b) => a + b.amt, 0);
      if (total > RL_MAX) return fail(cb, 'The table limit is ' + RL_MAX.toLocaleString('en-US') + ' a spin.');
      const b0 = await store.add(socket.pid, -total); if (b0 == null) return fail(cb, 'Not enough chips in your bank.');
      const lt = m.lightning ? lightning() : null;
      const n = require('crypto').randomInt(37);
      let back = 0; for (const b of bets) { let x = rlWins(b, n); if (lt && b.k === 'n' && x > 0) { const hit = lt.find(q => q.n === n); x = hit ? hit.x : 29; } if (x > 0) back += b.amt * (x + 1); }
      const bank = back ? await store.add(socket.pid, back) : b0;
      const p = await store.get(socket.pid), st = (p && p.stats) || {};
      await store.stat(socket.pid, { spins: (st.spins || 0) + 1, rlBest: Math.max(st.rlBest || 0, back - total) }); if (p) LIVE.record('roulette', p.name, back - total); addXP(socket.pid, PASS.xp.spin, true);
      if (back - total >= JACKPOT_RL && p) jackpot(socket, { name: p.name, game: 'roulette', what: 'Roulette on ' + n, win: back - total });
      cb && cb({ n, win: back, bet: total, bank, lightning: lt });
    }));
    let lastCr = 0;
    socket.on('comp.craps', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const p0 = await store.get(socket.pid), st0 = (p0 && p0.stats) || {}, cs = CRAPS.clean(st0.craps);
      if (m && m.peek) return cb && cb({ state: cs, bank: p0.bank });
      const t = Date.now(); if (t - lastCr < 1100) return fail(cb, 'The dice are still rolling.'); lastCr = t;
      const b = {}; let total = 0;
      for (const k of CRAPS.KINDS) {
        const a = Math.round(+((m && m.bets) || {})[k] || 0);
        if (a < 0 || (a > 0 && a < CRAPS.MIN)) return fail(cb, 'Bets start at ' + CRAPS.MIN + '.');
        b[k] = a; total += a;
      }
      if ((b.pass || b.dont) && cs.p) return fail(cb, 'Pass and Don’t Pass go down before the point is set.');
      if (!total && !CRAPS.onTable(cs)) return fail(cb, 'Place a bet first.');
      if (total + CRAPS.onTable(cs) > CRAPS.MAX) return fail(cb, 'The table limit is ' + CRAPS.MAX.toLocaleString('en-US') + ' in bets.');
      let bank = p0.bank;
      if (total) { bank = await store.add(socket.pid, -total); if (bank == null) return fail(cb, 'Not enough chips in your bank.'); }
      for (const k of CRAPS.LINE) cs[k] += b[k];
      const d = [crypto.randomInt(1, 7), crypto.randomInt(1, 7)];
      const one = {}; CRAPS.ONE.forEach(k => { one[k] = b[k]; }); const r = CRAPS.roll(cs, one, d);
      if (r.back) bank = await store.add(socket.pid, r.back);
      const p = await store.get(socket.pid), st = (p && p.stats) || {};
      await store.stat(socket.pid, { craps: r.st, rolls: (st.rolls || 0) + 1, crBest: Math.max(st.crBest || 0, r.back - total) }); if (p) LIVE.record('craps', p.name, r.back - total); addXP(socket.pid, PASS.xp.roll, true);
      cb && cb({ d, sum: r.sum, back: r.back, bet: total, bank, state: r.st, lines: r.lines });
    }));
    // everyone signed in right now (for the "Online now" list): name, where they are, and whether they're already a friend
    socket.on('comp.online', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const me = await store.get(socket.pid), ms = (me && me.stats) || {}, fr = new Set(ms.friends || []), sent = new Set(ms.fsent || []), out = [];
      for (const id of onlineP.keys()) { if (id === socket.pid || out.length >= 80) continue;
        const p = await store.get(id); if (!p) continue; const ps = p.stats || {};
        out.push({ id, name: p.name, at: tableOf(id), friend: fr.has(id), asked: (ps.freq || []).includes(socket.pid), wants: (ms.freq || []).includes(id), lobby: LOBBY.has(id) }); }
      out.sort((a, b) => (b.friend - a.friend) || (!!b.at - !!a.at) || a.name.localeCompare(b.name));
      cb && cb({ players: out, total: onlineP.size });
    }));
    // a public player card: what anyone can see when they click a name (no PIN, no tokens, nothing private)
    socket.on('comp.profile', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const p = m.id ? await store.get(String(m.id)) : (m.name && NAME_RE.test(String(m.name)) ? await store.byName(String(m.name)) : null);
      if (!p) return fail(cb, 'That player isn’t around anymore.');
      const st = p.stats || {}, me = await store.get(socket.pid), ms = (me && me.stats) || {};
      const onT = await store.onTables(p.id), ps = passOf(st);
      cb && cb({ id: p.id, name: p.name, total: p.bank + onT, since: p.createdAt, hands: st.hands || 0, slots: st.slots || 0, rolls: st.rolls || 0,
        level: SHOP.passLevel(ps.xp || 0) + 1, streak: st.streak || 0, invited: st.refCount || 0, darts: st.dartsBest || 0, axe: st.axeBest || 0, arch: st.archBest || 0,
        look: looks.get(p.id) || SHOP.cleanLook(st.look, st.owned, p.id), online: (onlineP.get(p.id) || 0) > 0, at: tableOf(p.id),
        me: p.id === socket.pid, friend: (ms.friends || []).includes(p.id), asked: (st.freq || []).includes(socket.pid), wants: (ms.freq || []).includes(p.id) });
    }));
    socket.on('comp.friends', wrap(async (m, cb) => { if (!socket.pid) return fail(cb, 'signed_out'); cb && cb(await friendsOf(socket.pid)); }));
    socket.on('comp.friend', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const me = await store.get(socket.pid), ms = me.stats || {}, act = String(m.act || '');
      let other = null;
      if (act === 'add') { const nm = String(m.name || '').trim(); if (!NAME_RE.test(nm)) return fail(cb, 'Type their player name.'); other = await store.byName(nm); if (!other) return fail(cb, 'No player called ' + nm + '.'); }
      else { other = m.id ? await store.get(String(m.id)) : null; if (!other) return fail(cb, 'That player is gone.'); }
      if (other.id === me.id) return fail(cb, 'That’s you!');
      const os = other.stats || {}, myF = ms.friends || [], myR = ms.freq || [], oF = os.friends || [], oR = os.freq || [];
      if (act === 'add') {
        if (myF.includes(other.id)) return fail(cb, 'You’re already friends.');
        if (myR.includes(other.id)) {
          await store.stat(me.id, { friends: myF.concat(other.id).slice(-FRIEND_MAX), freq: myR.filter(x => x !== other.id) });
          await store.stat(other.id, { friends: oF.filter(x => x !== me.id).concat(me.id).slice(-FRIEND_MAX) });
          ping(other.id, me.name + ' accepted your friend request.');
          return cb && cb(Object.assign({ note: 'You and ' + other.name + ' are friends now.' }, await friendsOf(me.id)));
        }
        if ((os.blocked || []).includes(me.id)) return fail(cb, 'You can’t send ' + other.name + ' a request.');
        if ((ms.blocked || []).includes(other.id)) return fail(cb, 'Unblock ' + other.name + ' first.');
        if (oR.includes(me.id)) return fail(cb, 'Request already sent. Waiting on ' + other.name + '.');
        if (oR.length >= REQ_MAX) return fail(cb, other.name + ' has too many requests right now.');
        await store.stat(other.id, { freq: oR.concat(me.id) });
        ping(other.id, me.name + ' sent you a friend request.');
        return cb && cb(Object.assign({ note: 'Friend request sent to ' + other.name + '.' }, await friendsOf(me.id)));
      }
      if (act === 'accept') {
        if (!myR.includes(other.id)) return fail(cb, 'That request is gone.');
        await store.stat(me.id, { friends: myF.filter(x => x !== other.id).concat(other.id).slice(-FRIEND_MAX), freq: myR.filter(x => x !== other.id) });
        await store.stat(other.id, { friends: oF.filter(x => x !== me.id).concat(me.id).slice(-FRIEND_MAX), freq: (os.freq || []).filter(x => x !== me.id) });
        ping(other.id, me.name + ' accepted your friend request.');
        return cb && cb(Object.assign({ note: 'You and ' + other.name + ' are friends now.' }, await friendsOf(me.id)));
      }
      if (act === 'decline') { await store.stat(me.id, { freq: myR.filter(x => x !== other.id) }); return cb && cb(await friendsOf(me.id)); }
      if (act === 'remove') {
        await store.stat(me.id, { friends: myF.filter(x => x !== other.id) }); await store.stat(other.id, { friends: oF.filter(x => x !== me.id) });
        return cb && cb(await friendsOf(me.id));
      }
      return fail(cb, 'Unknown action.');
    }));
    socket.on('lobby.pos', wrap(async (m) => {
      if (!socket.pid || !m) return;
      const t = Date.now(); if (t - (socket._lp || 0) < 90) return; socket._lp = t;
      let e = LOBBY.get(socket.pid);
      if (!e || e.id !== socket.pid) {
        const p = await store.get(socket.pid); if (!p) return;
        e = { id: p.id, name: p.name, look: looks.get(p.id) || SHOP.cleanLook((p.stats || {}).look, (p.stats || {}).owned, p.id), noPranks: !!(p.stats || {}).noPranks, title: ((SHOP.TITLES.find(x => x.id === (p.stats || {}).title && SHOP.titlesOf(p.stats).indexOf(x.id) >= 0)) || {}).name || null };
        socket.join('lobby');
      }
      Object.assign(e, { x: +num(m.x, -80, 80).toFixed(2), y: +num(m.y, 0, 12).toFixed(2), z: +num(m.z, -80, 80).toFixed(2), yaw: +num(m.yaw, -1e3, 1e3).toFixed(3), sit: m.sit ? String(m.sit).slice(0, 20) : null, t, sid: socket.id });
      LOBBY.set(socket.pid, e);
    }));
    // meeting people on the floor: wave, say something friendly, or hand over some chips
    const SAYS = { hi: 'Hi!', gg: 'Good game!', gl: 'Good luck!', nice: 'Nice!', ty: 'Thanks!', join: 'Want to play?' };
    socket.on('lobby.act', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const t = Date.now(); if (t - (socket._la || 0) < 700) return fail(cb, 'Slow down a little.'); socket._la = t;
      const me = LOBBY.get(socket.pid), kind = String(m.kind || '');
      if (!me) return fail(cb, 'Walk into the casino first.');
      if (kind === 'wave' || kind === 'say') {
        const text = kind === 'wave' ? null : SAYS[m.say]; if (kind === 'say' && !text) return fail(cb, 'Pick something to say.');
        io.to('lobby').emit('lobby.emote', { id: me.id, name: me.name, kind, text, to: m.to || null });
        return cb && cb({ ok: true });
      }
      if (kind === 'prop') {
        // using the prop in your hand: everyone nearby sees it. Coin flips and dice are rolled here so everyone sees the same result.
        const look = looks.get(me.id) || me.look || {}, id = String(m.id || '');
        if (!id || look.hand !== id || !SHOP.BY[id]) return fail(cb, 'Hold that prop first.');
        if (t - (socket._lpr || 0) < 1400) return fail(cb, 'One at a time.'); socket._lpr = t;
        const rnd = n => crypto.randomInt(n);
        const r = id === 'p_coin' ? [rnd(2)] : id === 'p_dice' ? [1 + rnd(6), 1 + rnd(6)] : [rnd(1e6)];
        io.to('lobby').emit('lobby.emote', { id: me.id, name: me.name, kind: 'prop', prop: id, r });
        return cb && cb({ ok: true, r });
      }
      if (kind === 'cele') {   // a celebration you own (V): everyone nearby sees it
        const look = looks.get(me.id) || me.look || {}, id = String(m.id || '');
        if (!id || look.cele !== id || !SHOP.BY[id]) return fail(cb, 'Pick a celebration in the Boutique first.');
        if (t - (socket._lce || 0) < 3500) return fail(cb, 'One at a time.'); socket._lce = t;
        io.to('lobby').emit('lobby.emote', { id: me.id, name: me.name, kind: 'cele', cele: id });
        return cb && cb({ ok: true });
      }
      if (kind === 'pranks') {   // let people prank me, or not
        const off = !!m.off; me.noPranks = off; await store.stat(me.id, { noPranks: off });
        return cb && cb(await meOf(me.id));
      }
      if (kind === 'prank') {
        const it = SHOP.BY[String(m.prank || '')]; if (!it || it.slot !== 'prank') return fail(cb, 'Pick a prank.');
        if (t - (socket._lpk || 0) < 1500) return fail(cb, 'Reloading…'); 
        const guest = m.guest ? String(m.guest).slice(0, 24) : null;   // floor guests are drawn on your screen only
        let to = null;
        if (!guest) {
          to = LOBBY.get(String(m.to || ''));
          if (!to || to.id === me.id) return fail(cb, 'They walked away.');
          if (to.sit) return fail(cb, 'They’re playing right now. Catch them on the floor.');
          if (Math.hypot(to.x - me.x, to.z - me.z) > 11 || Math.abs((to.y || 0) - (me.y || 0)) > 2.5) return fail(cb, 'Get closer first.');
          if (to.noPranks) return fail(cb, to.name + ' turned pranks off.');
          if (t - (to.prankedAt || 0) < 3000) return fail(cb, 'Give ' + to.name + ' a second!');
        }
        const p = await store.get(me.id), st = (p && p.stats) || {}, ammo = SHOP.ammoOf(st);
        if (!(ammo[it.id] > 0)) return fail(cb, 'You’re out of ' + it.name.toLowerCase() + '.');
        socket._lpk = t; ammo[it.id]--; await store.stat(me.id, { ammo, pranks: (st.pranks || 0) + 1 });
        if (to) to.prankedAt = t;
        // floor guests only live on the thrower's screen, so only real-player hits go out to everyone
        if (to) io.to('lobby').emit('lobby.emote', { id: me.id, name: me.name, kind: 'prank', prank: it.id, to: to.id, toName: to.name });
        return cb && cb({ ok: true, ammo });
      }
      if (kind === 'give') {
        const to = LOBBY.get(String(m.to || '')), amt = Math.round(+m.amount || 0);
        if (!to || to.id === me.id) return fail(cb, 'They walked away.');
        if (Math.hypot(to.x - me.x, to.z - me.z) > 6 || Math.abs((to.y || 0) - (me.y || 0)) > 2) return fail(cb, 'Walk up to them first.');
        if (!(amt >= 10 && amt <= 100000)) return fail(cb, 'Gifts are 10 to 100,000 chips.');
        { const tp = await store.get(to.id); if ((((tp && tp.stats) || {}).blocked || []).includes(me.id)) return fail(cb, 'They aren’t taking gifts right now.'); }
        const p = await store.get(me.id), st = (p && p.stats) || {}, day = Math.floor(t / 86400000), g = st.giftDay === day ? (st.giftOut || 0) : 0;
        if (g + amt > 250000) return fail(cb, 'You can give up to 250,000 chips a day.');
        const b = await store.add(me.id, -amt); if (b == null) return fail(cb, 'Not enough chips in your bank.');
        const b2 = await store.add(to.id, amt);
        await store.stat(me.id, { giftDay: day, giftOut: g + amt });
        io.to('p:' + to.id).emit('comp.bank', { bank: b2, note: me.name + ' gave you ' + amt.toLocaleString('en-US') + ' chips!' });
        io.to('lobby').emit('lobby.emote', { id: me.id, name: me.name, kind: 'give', text: '+' + amt.toLocaleString('en-US') + ' chips for ' + to.name, to: to.id });
        return cb && cb({ ok: true, bank: b });
      }
      fail(cb, 'Unknown action.');
    }));
    socket.on('lobby.leave', () => { if (socket.pid) { const e = LOBBY.get(socket.pid); if (e && e.sid === socket.id) LOBBY.delete(socket.pid); } });
    socket.on('lobby.watch', () => { socket.join('lobby'); const list = lobbyList(Date.now(), true); if (list.length) socket.emit('lobby.peers', list); });
    socket.on('disconnect', () => { if (socket.pid) { const e = LOBBY.get(socket.pid); if (e && e.sid === socket.id) LOBBY.delete(socket.pid); } });
    socket.on('disconnect', () => { if (socket.pid) { const n = (onlineP.get(socket.pid) || 1) - 1; if (n > 0) onlineP.set(socket.pid, n); else onlineP.delete(socket.pid); } });
    socket.on('comp.auth', wrap(async (m, cb) => {
      let p = await auth(m.token);
      if (p) return cb && cb(await meOf(p.id));
      // the server lost this account (wiped on restart): bring it back from the device's signed backup
      const x = readSnap(m.snap);
      if (x && Date.now() >= RESET_AT && Number(x.created_at || 0) < RESET_AT && (x.stats || {}).season !== SEASON) {
        if (RESET_MODE === 'all') return fail(cb, 'This account was from before the fresh start. Make a new one.');
        x.bank = require('./store').START_BANK; x.last_spin = 0; x.stats = require('./store').seasonStats(x.stats, SEASON, RESET_MODE);
      }
      if (x && !(await store.get(x.id))) {
        const r = await store.restore(x);
        if (!r.error) { console.log('restored account', x.name); p = await auth(r.token); if (p) return cb && cb(Object.assign({ token: r.token, restored: true }, await meOf(p.id))); }
      }
      return fail(cb, 'signed_out');
    }));
    // forgot your exact name? type the start of it and pick yours from the list
    let lastNames = 0;
    socket.on('comp.names', wrap(async (m, cb) => {
      const t = Date.now(); if (t - lastNames < 250) return cb && cb({ names: [] }); lastNames = t;
      const q = String(m.q || '').trim().slice(0, 16); if (!q) return cb && cb({ names: [] });
      cb && cb({ names: await store.names(q, 8) });
    }));
    socket.on('comp.signup', wrap(async (m, cb) => {
      const name = String(m.name || '').trim(), pin = String(m.pin || '');
      if (!NAME_RE.test(name)) return fail(cb, 'Pick a name with 2 to 16 letters or numbers.');
      if (!/^\d{4,6}$/.test(pin)) return fail(cb, 'Your PIN should be 4 to 6 digits.');
      const ref = m.ref && NAME_RE.test(String(m.ref).trim()) ? await store.byName(String(m.ref).trim()) : null;
      // a code typed by hand that matches nobody: say so instead of quietly dropping it
      if (m.refTyped && String(m.ref || '').trim() && !ref) return fail(cb, 'No player has the invite code “' + String(m.ref).trim().slice(0, 16) + '”. Check the spelling, or leave it empty.');
      const r = await store.create(name, pin);
      if (r.error) return fail(cb, 'That name is taken. If it’s you, sign in instead.');
      await store.stat(r.player.id, { stimulus: true });   // new players already start with the big stack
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
    socket.on('comp.logout', wrap(async (m, cb) => { if (socket.pid) { socket.leave('p:' + socket.pid); const n = (onlineP.get(socket.pid) || 1) - 1; if (n > 0) onlineP.set(socket.pid, n); else onlineP.delete(socket.pid); } socket.pid = null; cb && cb({ ok: true }); }));
    socket.on('comp.me', wrap(async (m, cb) => { if (!socket.pid) return fail(cb, 'signed_out'); cb && cb(await meOf(socket.pid)); }));
    socket.on('comp.spin', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      let x = Math.random() * WHEEL_W.reduce((a, b) => a + b, 0), w = 0;
      while (x >= WHEEL_W[w]) { x -= WHEEL_W[w]; w++; }
      if (m.free) {
        const p = await store.get(socket.pid), st = (p && p.stats) || {};
        if (!(st.freeSpins > 0)) return fail(cb, 'No free spins left.');
        await store.stat(socket.pid, { freeSpins: st.freeSpins - 1 }); await store.add(socket.pid, WHEEL[w]);
        return cb && cb(Object.assign({ wedge: w, prize: WHEEL[w], wheel: WHEEL, free: true }, await meOf(socket.pid)));
      }
      const bank = await store.spin(socket.pid, WHEEL[w], Date.now(), SPIN_COOLDOWN, BROKE);
      if (bank == null) return fail(cb, 'The wheel is still recharging.');
      cb && cb(Object.assign({ wedge: w, prize: WHEEL[w], wheel: WHEEL }, await meOf(socket.pid)));
    }));
    socket.on('comp.pass', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const pid = socket.pid, p = await store.get(pid); if (!p) return fail(cb, 'signed_out');
      const st = p.stats || {}, ps = passOf(st);
      if (m.act === 'claim') {
        const k = m.tier | 0, lv = SHOP.passLevel(ps.xp);
        if (k < 0 || k >= PASS.tiers.length) return fail(cb, 'No such tier.');
        if (k >= lv) return fail(cb, 'Reach tier ' + (k + 1) + ' first.');
        if ((ps.claimed || []).indexOf(k) >= 0) return fail(cb, 'Already claimed.');
        ps.claimed = (ps.claimed || []).concat(k); await store.stat(pid, { pass: ps });
        const prize = await givePrize(pid, PASS.tiers[k]);
        return cb && cb(Object.assign({ prize }, await meOf(pid)));
      }
      if (m.act === 'box') {
        if (!(st.boxes > 0)) return fail(cb, 'No lucky boxes left.');
        const boxN = (st.boxN || 0) + 1; await store.stat(pid, { boxes: st.boxes - 1, boxN });
        const prize = await givePrize(pid, luckyPrize(st.owned || [], boxN % 5 === 0));
        return cb && cb(Object.assign({ prize }, await meOf(pid)));
      }
      return fail(cb, 'Unknown.');
    }));
    // darts: a free skill game. Three darts a round; the score turns into XP (no chips are bet or won).
    let lastDarts = 0;
    socket.on('comp.darts', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const t = Date.now(); if (t - lastDarts < 4000) return fail(cb, 'Easy, grab your darts first.'); lastDarts = t;
      const game = m.game === 'axe' ? 'axe' : m.game === 'archery' ? 'archery' : 'darts', key = { darts: 'dartsBest', axe: 'axeBest', archery: 'archBest' }[game];
      const score = Math.max(0, Math.min(game === 'darts' ? 180 : 30, m.score | 0));
      const p = await store.get(socket.pid), st = (p && p.stats) || {}, best = Math.max(st[key] || 0, score);
      await store.stat(socket.pid, { [key]: best, darts: (st.darts || 0) + 1 }); if (game === 'darts' && p) LIVE.record('darts', p.name, score);
      const xp = game === 'darts' ? Math.min(30, Math.round(score / 6)) + 5 : Math.min(30, score) + 5;
      await addXP(socket.pid, xp);
      cb && cb(Object.assign({ score, best, xp, newBest: score > (st[key] || 0) }, await meOf(socket.pid)));
    }));
    // Sky Run (the parkour course): free, no chips. The server times the run too, so a finish can't claim
    // to be faster than the time that really passed since its start.
    let pkT0 = 0, lastPk = 0;
    socket.on('comp.parkour', wrap(async (m, cb) => {
      const top = async () => (await store.statTop('pkBest', 10)).map(x => ({ name: x.name, ms: x.v, me: x.id === socket.pid }));
      if (m.act === 'top') return cb && cb({ top: await top() });
      if (!socket.pid) return fail(cb, 'signed_out');
      if (m.act === 'start') { pkT0 = Date.now(); return cb && cb({ ok: true }); }
      if (m.act !== 'finish') return fail(cb, 'Unknown.');
      const t = Date.now(), srv = pkT0 ? t - pkT0 : 0; pkT0 = 0;
      if (!srv || t - lastPk < 5000) return fail(cb, 'Run not timed.'); lastPk = t;
      let ms = Math.round(+m.ms || 0); if (ms < srv - 2500) ms = srv - 1500;   // network delay is fine, a made-up time isn't
      if (ms < 8000 || ms > 30 * 60000) return fail(cb, 'Run not timed.');
      const p = await store.get(socket.pid), st = (p && p.stats) || {}, old = st.pkBest || 0, best = old ? Math.min(old, ms) : ms, runs = (st.pkRuns || 0) + 1;
      await store.stat(socket.pid, { pkBest: best, pkRuns: runs }); if (p) LIVE.record('skyrun', p.name, ms);
      const xp = runs <= 3 ? 40 : 15; await addXP(socket.pid, xp);
      cb && cb(Object.assign({ ms, best, newBest: !old || ms < old, xp, top: await top() }, await meOf(socket.pid)));
    }));
    // Report a bug: anyone can send one (signed in or not); saved for the owner to read at /bugs?key=ADMIN_KEY
    socket.on('comp.bug', wrap(async (m, cb) => {
      const text = String(m.text || '').replace(/\s+$/, '').slice(0, 1500);
      if (text.trim().length < 5) return fail(cb, 'Tell us a little more about what went wrong.');
      const k = socket.pid || socket.handshake.address || socket.id, t = Date.now(), last = bugBusy.get(k) || [];
      const recent = last.filter(x => t - x < 3600e3); if (recent.length >= 5) return fail(cb, 'Thanks! That is plenty of reports for this hour.');
      recent.push(t); bugBusy.set(k, recent); if (bugBusy.size > 2000) bugBusy.clear();
      const p = socket.pid ? await store.get(socket.pid) : null;
      const rec = { at: t, pid: socket.pid || null, name: (p && p.name) || String(m.name || '').slice(0, 24) || null, text, where: String(m.where || '').slice(0, 200), ua: String(socket.handshake.headers['user-agent'] || '').slice(0, 200) };
      console.log('BUG REPORT', JSON.stringify(rec));
      if (store.bug) await store.bug(rec);
      cb && cb({ ok: true });
    }));
    socket.on('comp.leaders', wrap(async (m, cb) => { cb && cb({ leaders: (await store.leaderboard(60)).filter(x => x.total >= LEAD_MIN).slice(0, 25) }); }));
    socket.on('comp.create', wrap(async (m, cb) => {
      if (!socket.pid) return fail(cb, 'signed_out');
      const uid = getUid(); if (!uid) return fail(cb, 'Not connected.');
      const game = m.game === 'blackjack' ? 'blackjack' : m.game === 'inbetween' ? 'inbetween' : 'poker';
      const k = Math.max(0, Math.min((game === 'poker' ? POKER_STAKES : game === 'inbetween' ? IB_STAKES : BJ_STAKES).length - 1, m.stakes | 0));
      const S = stakesOf(game, k), solo = !!m.solo;
      const settings = Object.assign({ comp: true, solo, stakes: k, startingStack: S.botStack, turnSeconds: 30, autoDeal: true, srvDrive: true,
        botLevel: 'pros', botRebuy: true, rebuys: false, listed: !solo && !!m.listed }, S);
      if (game === 'blackjack') settings.decks = 6;
      delete settings.botStack; delete settings.label;
      const code = genCode(), now = Date.now();
      const r = FE.freshRoom(game, code, uid, null, settings, now);
      r.seats[0] = null;
      // the table starts nearly empty (poker and In-Between need one opponent); more players wander over from the floor (server/driver.js)
      const nb = game === 'blackjack' ? 0 : 1;
      // spread the bots around the table (you sit at the front seat), like strangers at a real table
      for (let k = 1; k <= nb; k++) { const i = Math.max(1, Math.min(r.seats.length - 1, Math.round(k * r.seats.length / (nb + 1)))); r.seats[r.seats[i] ? FE.spreadEmpty(r) : i] = (game === 'poker' && FE.rotateBot(r, now)) || FE.makeBot(r, now); }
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

  return { lightning, LT_K, LT_M, check, after, closing, attach, lookOf, onlineCount: () => onlineP.size, rlWins, RL_RED, REF_HANDS, IB_STAKES, slotPay, SLOT_SYM, SLOT_W, SLOT_W_LUCKY, luckyAt, bugs: n => store.bugs ? store.bugs(n) : Promise.resolve([]), stakesOf, POKER_STAKES, BJ_STAKES, WHEEL, isComp };
};
